import React, { DependencyList, useEffect } from 'react';

export type BinaryChoice = 'YES' | 'NO' | '';
export const positiveStatusClass = 'text-green-700';
export const negativeStatusClass = 'text-red-700';

export const selectionInputClass = 'h-4 w-4 border border-black accent-black shrink-0';
export const getVacantFieldClass = (value: string, extra = '') =>
  `outline-none ${value.trim() ? 'border-b border-black bg-transparent text-black' : 'border-b-2 border-dashed border-[#efb08f] bg-[#fff7f3]/90 text-black rounded-sm px-1'} ${extra}`;

export const getVacantSelectionClass = (value: string, extra = '') =>
  `rounded-md px-2 py-1 ${value ? 'border border-black bg-transparent' : 'border border-dashed border-[#efb08f] bg-[#fff7f3]/90'} ${extra}`;

function SelectionMark({
  checked,
  shape = 'square',
}: {
  checked: boolean;
  shape?: 'square' | 'circle';
}) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex h-5 w-5 items-center justify-center border border-black text-[11px] font-bold leading-none ${
        shape === 'circle' ? 'rounded-full' : ''
      } ${checked ? 'bg-black text-white' : 'bg-white text-transparent'}`}
    >
      ✓
    </span>
  );
}

type InlineOptionCheckGroupProps = {
  legend: string;
  options: string[];
  value: string | string[];
  onChange: (nextValue: string | string[]) => void;
  multiple?: boolean;
  className?: string;
};

export function InlineOptionCheckGroup({
  legend,
  options,
  value,
  onChange,
  multiple = false,
  className = '',
}: InlineOptionCheckGroupProps) {
  const selectedValues = Array.isArray(value) ? value : [value].filter(Boolean);
  const selectedText = selectedValues.join(', ');

  return (
    <div className={`flex flex-wrap items-center gap-x-3 gap-y-1 ${className}`}>
      <span>{legend}</span>
      {options.map((option) => {
        const checked = selectedValues.includes(option);
        return (
          <button
            key={`${legend}-${option}`}
            type="button"
            aria-label={`${legend} ${option}`}
            onClick={() => {
              if (multiple) {
                const next = checked
                  ? selectedValues.filter((selected) => selected !== option)
                  : [...selectedValues, option];
                onChange(next);
                return;
              }
              onChange(option);
            }}
            className="inline-flex items-center gap-1 text-left"
          >
            <span
              className={`inline-flex h-4 w-4 items-center justify-center border border-black text-[10px] font-bold leading-none ${
                checked ? 'bg-black text-white' : 'bg-white text-transparent'
              }`}
            >
              ✓
            </span>
            <span className={checked ? 'font-semibold' : ''}>{option}</span>
          </button>
        );
      })}
      {selectedText ? (
        <span className="text-xs font-semibold whitespace-nowrap text-blue-900">- Selected: {selectedText}</span>
      ) : null}
    </div>
  );
}

export function useVacantFieldStyling<T extends HTMLElement>(
  ref: React.RefObject<T | null>,
  deps: DependencyList = [],
) {
  useEffect(() => {
    const root = ref.current;
    if (!root) {
      return;
    }

    const fieldSelector = 'input[type="text"], input[type="date"], input[type="email"], input[type="number"], textarea, select';

    const updateFieldState = (element: Element | null) => {
      if (
        !element ||
        !(element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement || element instanceof HTMLSelectElement)
      ) {
        return;
      }

      if (
        element.dataset.vacantIgnore === 'true' ||
        element.disabled ||
        ('readOnly' in element && element.readOnly) ||
        ('type' in element && (element.type === 'checkbox' || element.type === 'radio'))
      ) {
        element.classList.remove('vacant-field-empty', 'vacant-choice-empty');
        return;
      }

      const value = element.value.trim();
      const isEmpty = value.length === 0;
      element.classList.toggle('vacant-field-empty', isEmpty);
      if (element instanceof HTMLSelectElement) {
        element.classList.toggle('vacant-choice-empty', isEmpty);
      } else {
        element.classList.remove('vacant-choice-empty');
      }
    };

    const refreshFields = () => {
      root.querySelectorAll(fieldSelector).forEach((element) => updateFieldState(element));
    };

    const handleEvent = (event: Event) => {
      updateFieldState(event.target as Element | null);
    };

    refreshFields();
    root.addEventListener('input', handleEvent, true);
    root.addEventListener('change', handleEvent, true);

    const observer = new MutationObserver(() => {
      refreshFields();
    });
    observer.observe(root, {
      childList: true,
      subtree: true,
    });

    return () => {
      root.removeEventListener('input', handleEvent, true);
      root.removeEventListener('change', handleEvent, true);
      observer.disconnect();
    };
  }, [ref, ...deps]);
}

type ScreeningCriteriaTableProps = {
  criteria: string[];
  namePrefix: string;
  prompt: string;
  selections: Record<number, BinaryChoice>;
  onSelectionChange: (index: number, value: BinaryChoice) => void;
};

export function ScreeningCriteriaTable({
  criteria,
  namePrefix,
  prompt,
  selections,
  onSelectionChange,
}: ScreeningCriteriaTableProps) {
  return (
    <table className="w-full border-collapse border border-black">
      <thead>
        <tr>
          <th className="border border-black p-2 w-12">S. No.</th>
          <th className="border border-black p-2 text-left">{prompt}</th>
          <th className={`border border-black p-2 ${positiveStatusClass}`}>Yes</th>
          <th className={`border border-black p-2 ${negativeStatusClass}`}>No</th>
        </tr>
      </thead>
      <tbody>
        {criteria.map((criterion, index) => (
          <tr key={criterion}>
            <td className="border border-black p-2 text-center">{index + 1}</td>
            <td className="border border-black p-2">{criterion}</td>
            <td className={`border border-black p-2 text-center ${selections[index] === 'YES' ? 'bg-green-50' : ''}`}>
              <button
                type="button"
                aria-label={`${namePrefix}-${index}-yes`}
                aria-pressed={selections[index] === 'YES'}
                className="mx-auto inline-flex items-center justify-center"
                onClick={() => onSelectionChange(index, 'YES')}
              >
                <SelectionMark checked={selections[index] === 'YES'} shape="circle" />
              </button>
            </td>
            <td className={`border border-black p-2 text-center ${selections[index] === 'NO' ? 'bg-red-50' : ''}`}>
              <button
                type="button"
                aria-label={`${namePrefix}-${index}-no`}
                aria-pressed={selections[index] === 'NO'}
                className="mx-auto inline-flex items-center justify-center"
                onClick={() => onSelectionChange(index, 'NO')}
              >
                <SelectionMark checked={selections[index] === 'NO'} shape="circle" />
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

type BinaryChoiceLineProps = {
  label: string;
  name: string;
  value: BinaryChoice;
  onChange: (value: BinaryChoice) => void;
};

export function BinaryChoiceLine({
  label,
  name,
  value,
  onChange,
}: BinaryChoiceLineProps) {
  const selectedClass = value ? 'text-blue-900' : '';
  return (
    <div className="flex items-center gap-4 flex-wrap">
      <span className="font-bold">{label}</span>
      <button type="button" className="flex items-center gap-2 cursor-pointer" onClick={() => onChange('YES')}>
        <span className="sr-only">{name} yes</span>
        <SelectionMark checked={value === 'YES'} shape="circle" />
        <span className={positiveStatusClass}>YES</span>
      </button>
      <button type="button" className="flex items-center gap-2 cursor-pointer" onClick={() => onChange('NO')}>
        <span className="sr-only">{name} no</span>
        <SelectionMark checked={value === 'NO'} shape="circle" />
        <span className={negativeStatusClass}>NO</span>
      </button>
      <span className={`font-bold ${selectedClass}`}>Selected: {value || '____'}</span>
    </div>
  );
}

type StatementCheckboxLineProps = {
  checked: boolean;
  onChange: () => void;
  text: string;
  checkedText?: string;
};

export function StatementCheckboxLine({
  checked,
  onChange,
  text,
  checkedText = 'YES',
}: StatementCheckboxLineProps) {
  return (
    <button type="button" className="flex items-start gap-3 cursor-pointer text-left" onClick={onChange}>
      <span className="mt-1">
        <SelectionMark checked={checked} />
      </span>
      <span>
        {text}
        {checked ? (
          <>
            {' '}
            <span className={positiveStatusClass}>{checkedText}</span>
          </>
        ) : null}
      </span>
    </button>
  );
}
