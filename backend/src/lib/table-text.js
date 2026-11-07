// Excel'dan nusxalangan matn yoki CSV → qatorlar. Brauzerda ishlaydi, hech narsaga bog'liq emas.

/** Qo'shtirnoqli kataklar (ichida ajratgich, yangi qator yoki "" bo'lishi mumkin) RFC 4180 bo'yicha */
function splitRows(text, separator) {
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i += 1; } else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"' && cell === '') quoted = true;
    else if (c === separator) { row.push(cell); cell = ''; } else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; } else if (c !== '\r') cell += c;
  }
  row.push(cell);
  rows.push(row);
  return rows;
}

/** Ajratgich birinchi qatordan aniqlanadi: Excel nusxasi tab, CSV esa o'zbek/rus Windows'da ko'pincha ";" */
function detectSeparator(text) {
  const first = text.split('\n', 1)[0];
  if (first.includes('\t')) return '\t';
  return (first.match(/;/g)?.length ?? 0) >= (first.match(/,/g)?.length ?? 0) && first.includes(';') ? ';' : ',';
}

const same = (a, b) => a.toLowerCase().replace(/\s+/g, ' ').trim() === b.toLowerCase().replace(/\s+/g, ' ').trim();

/** { rows, skippedHeader, bad }: bad — ustunlar soni mos kelmagan qator raqamlari (matndagi tartib bo'yicha) */
export function parseTable(rawText, columns) {
  const text = String(rawText ?? '').replace(/^﻿/, '').trim();
  if (!text) return { rows: [], skippedHeader: false, bad: [] };
  const all = splitRows(text, detectSeparator(text))
    .map((cells, i) => ({ line: i + 1, cells: cells.map((c) => c.trim()) }))
    .filter((r) => r.cells.some(Boolean));
  const headerHits = all[0] ? columns.filter((c, i) => c && same(c, all[0].cells[i] ?? '')).length : 0;
  const skippedHeader = headerHits > 0 && headerHits >= columns.filter(Boolean).length / 2;
  const body = skippedHeader ? all.slice(1) : all;
  return {
    rows: body.filter((r) => r.cells.length === columns.length).map((r) => r.cells),
    skippedHeader,
    bad: body.filter((r) => r.cells.length !== columns.length).map((r) => r.line),
  };
}

/** Fayl matni: Excel'ning oddiy CSV'si UTF-8 emas, Windows-1251 bo'ladi */
export function decodeTableFile(buffer) {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(buffer);
  } catch {
    return new TextDecoder('windows-1251').decode(buffer);
  }
}
