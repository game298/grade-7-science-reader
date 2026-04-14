import type { IncomingMessage, ServerResponse } from 'node:http';
import { Buffer } from 'node:buffer';
import type { Plugin } from 'vite';

function decodeURIComponentSafe(value: string) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function extractUrlFromQrText(qrText: string) {
  const raw = String(qrText || '').trim();
  if (!raw) {
    return '';
  }

  const normalized = raw
    .replace(/\\\//g, '/')
    .replace(/\\u003a/g, ':')
    .replace(/\\u002f/g, '/')
    .replace(/\\u0026/g, '&');

  const candidates = [normalized, decodeURIComponentSafe(normalized)];
  const prefixPattern = /^(?:url|qr|report|link)\s*[:=-]\s*/i;
  const patterns = [
    /https?:\/\/[^\s"'<>]+/i,
    /(?:www\.)[^\s"'<>]+/i,
    /(?:[a-z0-9-]+\.)+[a-z]{2,}(?:\/[^\s"'<>]*)?/i,
  ];

  for (const candidate of candidates) {
    const cleaned = candidate.replace(prefixPattern, '');
    for (const pattern of patterns) {
      const match = cleaned.match(pattern);
      if (!match) continue;
      const value = match[0].replace(/[),.;]+$/, '');
      if (/^https?:\/\//i.test(value)) return value;
      if (/^www\./i.test(value)) return `https://${value}`;
      return `https://${value}`;
    }
  }

  return '';
}

function bytesLookLikePdf(buffer: Buffer) {
  return Buffer.isBuffer(buffer) && buffer.slice(0, 4).toString('utf8') === '%PDF';
}

function responseFilename(url: string, headers: Headers) {
  const contentDisposition = headers.get('content-disposition') || '';
  const match = contentDisposition.match(/filename\*?=(?:UTF-8''|\"?)([^\";]+)/i);
  if (match?.[1]) {
    return decodeURIComponentSafe(match[1]).replace(/^"+|"+$/g, '');
  }

  try {
    const parsed = new URL(url);
    return parsed.pathname.split('/').filter(Boolean).pop() || 'qr-report.pdf';
  } catch {
    return 'qr-report.pdf';
  }
}

function extractPdfLinkFromHtml(htmlText: string, baseUrl: string) {
  const patterns = [
    /(?:href|src)\s*=\s*["']([^"']+\.pdf(?:\?[^"']*)?)["']/gi,
    /(?:href|src)\s*=\s*["']([^"']*(?:download|report|pdf|print)[^"']*)["']/gi,
    /https?:\/\/[^\s"'<>]+\.pdf(?:\?[^\s"'<>]*)?/gi,
    /https?:\/\/[^\s"'<>]*(?:download|report|pdf|print)[^\s"'<>]*/gi,
  ];

  for (const pattern of patterns) {
    let match: RegExpExecArray | null;
    while ((match = pattern.exec(htmlText))) {
      const value = match[1] || match[0];
      try {
        return new URL(value, baseUrl).toString();
      } catch {
        continue;
      }
    }
  }

  return '';
}

async function fetchUrlBuffer(url: string) {
  const response = await fetch(url, {
    redirect: 'follow',
    headers: {
      'User-Agent': 'Digital Protocol Filling System/1.0',
      Accept: 'application/pdf,text/html,application/octet-stream,*/*',
    },
  });

  const buffer = Buffer.from(await response.arrayBuffer());
  return {
    ok: response.ok,
    status: response.status,
    statusText: response.statusText,
    url: response.url,
    headers: response.headers,
    contentType: (response.headers.get('content-type') || '').toLowerCase(),
    data: buffer,
  };
}

async function readJsonBody(req: IncomingMessage) {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }

  const raw = Buffer.concat(chunks).toString('utf8');
  if (!raw.trim()) {
    return {};
  }

  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

function sendJson(res: ServerResponse, statusCode: number, payload: unknown) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(payload));
}

export function fetchReportPlugin(): Plugin {
  return {
    name: 'fetch-report-plugin',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (req.url !== '/api/fetch-report') {
          next();
          return;
        }

        if (req.method !== 'POST') {
          sendJson(res, 405, { error: 'Method not allowed.' });
          return;
        }

        const body = await readJsonBody(req);
        const qrText = String((body as { qrText?: string; reportUrl?: string }).qrText || (body as { reportUrl?: string }).reportUrl || '');
        const qrUrl = extractUrlFromQrText(qrText);

        if (!qrUrl) {
          sendJson(res, 400, {
            stage: 'qr_content_invalid',
            error: 'QR content was decoded, but it did not contain a valid report URL.',
          });
          return;
        }

        try {
          let fetched = await fetchUrlBuffer(qrUrl);
          if (!fetched.ok) {
            sendJson(res, 502, {
              stage: 'report_fetch_failed',
              error: `Report fetch failed: server returned ${fetched.status} ${fetched.statusText}.`,
              resolvedUrl: qrUrl,
            });
            return;
          }

          if (fetched.contentType.includes('html') && !bytesLookLikePdf(fetched.data)) {
            const htmlText = fetched.data.toString('utf8');
            const pdfUrl = extractPdfLinkFromHtml(htmlText, fetched.url);
            if (!pdfUrl) {
              sendJson(res, 400, {
                stage: 'report_link_resolved_but_pdf_missing',
                error: 'QR link opened a webpage, but no downloadable PDF report link was found.',
                resolvedUrl: fetched.url,
              });
              return;
            }

            fetched = await fetchUrlBuffer(pdfUrl);
            if (!fetched.ok) {
              sendJson(res, 502, {
                stage: 'report_fetch_failed',
                error: `Report fetch failed: server returned ${fetched.status} ${fetched.statusText}.`,
                resolvedUrl: pdfUrl,
              });
              return;
            }
          }

          if (!(fetched.contentType.includes('pdf') || bytesLookLikePdf(fetched.data))) {
            sendJson(res, 400, {
              stage: 'report_link_invalid',
              error: 'QR decoded successfully, but the linked content was not a report PDF.',
              resolvedUrl: fetched.url,
            });
            return;
          }

          let fileName = responseFilename(fetched.url, fetched.headers);
          if (!/\.pdf$/i.test(fileName)) {
            fileName = `${fileName.replace(/\.[^.]+$/, '') || 'qr-report'}.pdf`;
          }

          sendJson(res, 200, {
            ok: true,
            fileName,
            sourceUrl: qrUrl,
            resolvedUrl: fetched.url,
            size: fetched.data.length,
            base64Data: fetched.data.toString('base64'),
          });
        } catch (error) {
          sendJson(res, 500, {
            stage: 'report_fetch_failed',
            error: String((error as Error)?.message || error || 'Report fetch failed.'),
            resolvedUrl: qrUrl,
          });
        }
      });
    },
  };
}
