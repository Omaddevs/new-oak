'use client';

import { useState } from 'react';
import { Icon } from '@/components/ui';

const num = (n) => (n ?? 0).toLocaleString('ru-RU').replace(/ /g, ' ');

/** Katta ro'yxatlar uchun sahifalash: 1 … 4 5 6 … 1627 va istalgan sahifaga o'tish */
export default function PageJump({ page, pages, onChange }) {
  const [jump, setJump] = useState('');
  if (pages <= 1) return null;
  const nums = [...new Set([1, page - 1, page, page + 1, pages].filter((n) => n >= 1 && n <= pages))].sort((a, b) => a - b);
  const items = nums.flatMap((n, k) => (k && n - nums[k - 1] > 1 ? ['…', n] : [n]));
  const go = (e) => {
    e.preventDefault();
    const n = Math.min(pages, Math.max(1, Number.parseInt(jump, 10) || 0));
    if (n) { onChange(n); setJump(''); }
  };
  return (
    <nav className="a-pj" aria-label="Sahifalar">
      <button type="button" className="a-pj__btn" disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label="Oldingi"><Icon name="left" /></button>
      {items.map((n, k) => (n === '…'
        ? <span key={`d${k}`} className="a-pj__gap">…</span>
        : <button key={n} type="button" className={`a-pj__btn${n === page ? ' is-active' : ''}`} aria-current={n === page ? 'page' : undefined} onClick={() => onChange(n)}>{num(n)}</button>))}
      <button type="button" className="a-pj__btn" disabled={page >= pages} onClick={() => onChange(page + 1)} aria-label="Keyingi"><Icon name="right" /></button>
      {pages > 7 && (
        <form className="a-pj__jump" onSubmit={go}>
          <label>Sahifa<input inputMode="numeric" value={jump} onChange={(e) => setJump(e.target.value.replace(/\D/g, ''))} placeholder={String(page)} aria-label="Sahifaga ötiş" /></label>
          <button type="submit" className="a-pj__btn" aria-label="Ötiş"><Icon name="arrowRight" /></button>
        </form>
      )}
    </nav>
  );
}
