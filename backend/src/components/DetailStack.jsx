'use client';

import { useState } from 'react';
import { Legend, StackedBars } from './DashCharts';

/** Batafsil sahifa uchun keng ustunli grafik: ustunni bosish yoki ustiga olib borish bilan aniq son ko'rinadi */
export default function DetailStack({ columns, series }) {
  // Oxirgi ustun — joriy davr, hali to'lmagan; standart holatda undan oldingisi
  const initial = Math.max(0, columns.length - 2);
  const [selected, setSelected] = useState(initial);
  const [hover, setHover] = useState(null);
  const index = Math.min(selected, columns.length - 1);
  return (
    <>
      <div className="s-chartscroll">
        <StackedBars
          columns={columns}
          series={series}
          highlight={hover ?? index}
          selected={index}
          onSelect={(i) => { setSelected(i); setHover(null); }}
          onPreview={setHover}
          w={1100}
          h={300}
          labelEvery={columns.length > 16 ? 2 : 1}
        />
      </div>
      <Legend items={series} />
    </>
  );
}
