import { useEffect, useRef, useState } from 'react';
import Icon from '../Icon';
import { t } from '../../i18n';
import { STATUS_HREF } from './meta';

/** Xabar qabul qilingach: raqam va bir martalik maxfiy kod. Kod saqlanmaguncha sahifadan chiqishda ogohlantiriladi */
export default function Receipt({ result, onNew, onCheck }) {
  const [copied, setCopied] = useState('');
  const [saved, setSaved] = useState(false);
  const headRef = useRef(null);

  useEffect(() => {
    headRef.current?.focus({ preventScroll: true });
    headRef.current?.closest('.kp-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  useEffect(() => {
    if (saved) return undefined;
    const warn = (e) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [saved]);

  const copy = async (key, value) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(key);
      setSaved(true);
      setTimeout(() => setCopied(''), 2000);
    } catch { /* clipboard yopiq: foydalanuvchi qo'lda ko'chiradi */ }
  };

  const download = () => {
    const text = t('kp.file.text', {
      ref: result.ref,
      code: result.code,
      date: result.at.toLocaleString('ru-RU', { timeZone: 'Asia/Tashkent' }),
      url: `${window.location.origin}${STATUS_HREF}`,
    });
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `${result.ref}.txt`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setSaved(true);
  };

  const leave = (fn) => () => {
    if (!saved && !window.confirm(t('kp.ok.leave'))) return;
    setSaved(true);
    fn();
  };

  return (
    <div className="kp-card kp-ok">
      <div className="kp-ok__seal" aria-hidden="true"><span><Icon name="check" /></span></div>
      <h2 className="kp-ok__title" ref={headRef} tabIndex={-1}>{t('kp.ok.title')}</h2>
      <p className="kp-ok__text">{t('kp.ok.text')}</p>

      <div className="kp-ticket">
        <div className="kp-ticket__row">
          <span className="kp-ticket__label">{t('kp.ok.ref')}</span>
          <code className="kp-ticket__value">{result.ref}</code>
          <button type="button" className="kp-ticket__copy" onClick={() => copy('ref', result.ref)}>
            <Icon name={copied === 'ref' ? 'check' : 'copy'} size="sm" />{copied === 'ref' ? t('kp.copied') : t('kp.copy')}
          </button>
        </div>
        <div className="kp-ticket__cut" aria-hidden="true" />
        <div className="kp-ticket__row">
          <span className="kp-ticket__label">{t('kp.ok.code')}</span>
          <code className="kp-ticket__value kp-ticket__value--code">{result.code}</code>
          <button type="button" className="kp-ticket__copy" onClick={() => copy('code', result.code)}>
            <Icon name={copied === 'code' ? 'check' : 'copy'} size="sm" />{copied === 'code' ? t('kp.copied') : t('kp.copy')}
          </button>
        </div>
        <div className="kp-ticket__actions">
          <button type="button" className="kp-btn kp-btn--glass" onClick={download}><Icon name="download" size="sm" />{t('kp.save')}</button>
          <button type="button" className="kp-btn kp-btn--light" onClick={leave(onCheck)}><Icon name="key" size="sm" />{t('kp.tab.check')}</button>
        </div>
      </div>

      {!saved && (
        <label className="kp-confirm kp-confirm--center">
          <input type="checkbox" onChange={(e) => setSaved(e.target.checked)} />
          <span className="kp-confirm__box" aria-hidden="true"><Icon name="check" size="sm" /></span>
          <span>{t('kp.ok.saved')}</span>
        </label>
      )}

      <div className="kp-ok__next">
        <h3>{t('kp.ok.next')}</h3>
        <ol>
          {t('kp.flow').slice(1).map((s, i) => <li key={s}><span>{i + 1}</span>{s}</li>)}
        </ol>
      </div>
      <button type="button" className="kp-link" onClick={leave(onNew)}><Icon name="reset" size="sm" />{t('kp.ok.new')}</button>
    </div>
  );
}
