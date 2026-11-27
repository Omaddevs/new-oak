import { useState } from 'react';
import Icon from '../Icon';
import { L } from './ui';

function Copy({ value }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(value); setDone(true); setTimeout(() => setDone(false), 1800); } catch { /* ruxsat yo'q */ }
  };
  return (
    <button type="button" className="xp-iconbtn" onClick={copy} aria-label={L('Nusxa oliş')}>
      <Icon name={done ? 'check' : 'copy'} size="sm" />
    </button>
  );
}

/** Ariza qabul qilingach: raqam va maxfiy kod (kod faqat shu yerda bir marta ko'rsatiladi) */
export default function Receipt({ result, onCheck, onNew }) {
  return (
    <div className="xp-card xp-receipt" role="status">
      <span className="xp-receipt__ic" aria-hidden="true"><Icon name="fileCheck" /></span>
      <h2>{L('Arizangiz qabul qilindi')}</h2>
      <p>{L('Ariza Ilmiy ekspertlar milliy reyestri uçun körib çiqiladi. Natija arizada körsatilgan e-mail manzilga yuboriladi.')}</p>
      <dl className="xp-receipt__codes">
        <div><dt>{L('Ariza raqami')}</dt><dd><code>{result.ref}</code><Copy value={result.ref} /></dd></div>
        <div><dt>{L('Maxfiy kod')}</dt><dd><code>{result.code}</code><Copy value={result.code} /></dd></div>
      </dl>
      <p className="xp-note"><Icon name="key" size="sm" />{L('Raqam va kodni saqlab qöying: ular bilan “Ariza holati” bölimida arizangiz holatini kuzatasiz. Kod qayta körsatilmaydi.')}</p>
      <div className="xp-receipt__actions">
        <button type="button" className="xp-send" onClick={onCheck}><Icon name="key" />{L('Holatni tekşiriş')}</button>
        <button type="button" className="xp-add" onClick={onNew}>{L('Yangi ariza')}</button>
      </div>
    </div>
  );
}
