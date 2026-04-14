import React from 'react';

export const AssessmentOfTemperament = () => {
  return (
    <div className="a4-page bg-white p-8 shadow-sm border border-gray-200 text-sm font-serif text-black space-y-6">
      <div className="text-right font-bold text-base">Annexure -IV</div>
      <h1 className="text-center font-bold text-lg mb-6">ASSESSMENT OF TEMPERAMENT</h1>

      <table className="w-full border-collapse border border-black mb-2 text-center">
        <thead>
          <tr>
            <th className="border border-black p-2 font-bold uppercase">Parameters</th>
            <th className="border border-black p-2 font-bold uppercase">Sanguine</th>
            <th className="border border-black p-2 font-bold uppercase">Phlegmatic</th>
            <th className="border border-black p-2 font-bold uppercase">Bilious</th>
            <th className="border border-black p-2 font-bold uppercase">Melancholic</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="border border-black p-2 font-bold uppercase">Touch</td>
            <td className="border border-black p-2">Hot & Soft</td>
            <td className="border border-black p-2">Cold & Soft</td>
            <td className="border border-black p-2">Hot &<br/>Dry</td>
            <td className="border border-black p-2">Cold & Dry</td>
          </tr>
          <tr>
            <td className="border border-black p-2 font-bold uppercase">Built</td>
            <td className="border border-black p-2">Muscular & Broad</td>
            <td className="border border-black p-2">Fatty & Broad</td>
            <td className="border border-black p-2">Muscular<br/>& Thin</td>
            <td className="border border-black p-2">Skeleton</td>
          </tr>
          <tr>
            <td className="border border-black p-2 font-bold uppercase">Hair</td>
            <td className="border border-black p-2">Black & Lustry<br/>Thick, Rapid Growth</td>
            <td className="border border-black p-2">Black & Thin<br/>Slow Growth</td>
            <td className="border border-black p-2">Brown &<br/>Thin<br/>Rapid<br/>Growth</td>
            <td className="border border-black p-2">Brown & Thin<br/>Slow Growth</td>
          </tr>
          <tr>
            <td className="border border-black p-2 font-bold uppercase">Complexion</td>
            <td className="border border-black p-2">Ruddy (Reddish/Wheatish Brown)</td>
            <td className="border border-black p-2">Chalky<br/>(Whitish)</td>
            <td className="border border-black p-2">Pale<br/>(Yellowish)</td>
            <td className="border border-black p-2">Purple<br/>(Blackish)</td>
          </tr>
          <tr>
            <td className="border border-black p-2 font-bold uppercase">Movement</td>
            <td className="border border-black p-2">Active</td>
            <td className="border border-black p-2">Dull</td>
            <td className="border border-black p-2">Hyperactive</td>
            <td className="border border-black p-2">Less Active</td>
          </tr>
          <tr>
            <td className="border border-black p-2 font-bold uppercase">Diet<br/>(Most Liked)</td>
            <td className="border border-black p-2">Cold & Dry</td>
            <td className="border border-black p-2">Hot & Dry</td>
            <td className="border border-black p-2">Cold &<br/>Moist</td>
            <td className="border border-black p-2">Hot & Moist</td>
          </tr>
          <tr>
            <td className="border border-black p-2 font-bold uppercase">Weather<br/>(Most Suitable)</td>
            <td className="border border-black p-2">Spring</td>
            <td className="border border-black p-2">Summer</td>
            <td className="border border-black p-2">Winter</td>
            <td className="border border-black p-2">Autumn</td>
          </tr>
          <tr>
            <td className="border border-black p-2 font-bold uppercase">Sleep</td>
            <td className="border border-black p-2">Normal (6-8 hours)</td>
            <td className="border border-black p-2">In excess</td>
            <td className="border border-black p-2">Inadequate</td>
            <td className="border border-black p-2">Insomnia</td>
          </tr>
          <tr>
            <td className="border border-black p-2 font-bold uppercase">Pulse</td>
            <td className="border border-black p-2">Normal in Rate (70-<br/>80/min) Large in Volume</td>
            <td className="border border-black p-2">Slow in<br/>Rate (60-<br/>70/min)<br/>Normal in<br/>Volume</td>
            <td className="border border-black p-2">Rapid in<br/>Rate (80-<br/>100/min)<br/>Normal in<br/>Volume</td>
            <td className="border border-black p-2">Slow in Rate<br/>(60-70/min)<br/>Less in<br/>Volume</td>
          </tr>
          <tr>
            <td className="border border-black p-2 font-bold uppercase">Emotions</td>
            <td className="border border-black p-2">Normal</td>
            <td className="border border-black p-2">Calm & Quiet</td>
            <td className="border border-black p-2">Angry</td>
            <td className="border border-black p-2">Nervous</td>
          </tr>
        </tbody>
      </table>
      <div className="text-center italic mt-2">
        (Maximum no. of ticks in a particular column denote the dominant temperament)
      </div>
    </div>
  );
};
