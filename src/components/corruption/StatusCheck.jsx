import { useEffect, useId, useRef, useState } from 'react';
import Icon from '../Icon';
import { t } from '../../i18n';
import { MSG_MAX, STATUS_ICON, STATUS_TONE, fmtWhen } from './meta';

const PATH = ['new', 'review', 'investigation', 'done'];
const stageOf = (s) => (['referred', 'closed', 'rejected'].includes(s) ? 3 : PATH.indexOf(s));

async function post(body) {
  const res = await fetch('/api/corruption/status', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    cache: 'no-store',
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || String(res.status)), { status: res.status });
  return data.report;
}

function Progress({ status }) {
  const stage = stageOf(status);
  const last = ['referred', 'closed', 'rejected'].includes(status) ? status : 'closed';
  const labels = ['new', 'review', 'investigation', last];
  return (
    <ol className="kp-track" aria-label={t('kp.check.history')}>
      {labels.map((s, i) => (
        <li key={s} className={`${i < stage ? 'is-done' : ''}${i === stage ? ` is-current kp-tone--${STATUS_TONE[status]}` : ''}`}>
          <span className="kp-track__dot">{i < stage ? <Icon name="check" size="sm" /> : <Icon name={STATUS_ICON[s]} size="sm" />}</span>
          <small>{t(`st.${s}`)}</small>
        </li>
      ))}
    </ol>
  );
}

/** Xabar beruvchi: raqam + maxfiy kod bilan holat, OAK javoblari va qo'shimcha ma'lumot yuborish */
export default function StatusCheck({ initial }) {
  const uid = useId();
  const [ref, setRef] = useState(initial?.ref ?? '');
  const [code, setCode] = useState(initial?.code ?? '');
  const [report, setReport] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');
  const [sent, setSent] = useState(false);
  const resultRef = useRef(null);
  const auto = useRef(Boolean(initial));

  const fail = (err) => setError(err.status === 404 ? t('kp.check.notFound') : err.status === 429 ? t('kp.err.rate') : t('kp.err.failed'));

  const lookup = async (e) => {
    e?.preventDefault();
    if (busy || !ref.trim() || !code.trim()) return;
    setBusy(true);
    setError('');
    try {
      setReport(await post({ ref, code }));
      requestAnimationFrame(() => resultRef.current?.focus());
    } catch (err) { fail(err); }
    setBusy(false);
  };

  // Kvitansiyadan "Holatni tekshirish" bilan kelganda darhol ochiladi
  useEffect(() => {
    if (auto.current) { auto.current = false; lookup(); }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const sendMore = async (e) => {
    e.preventDefault();
    if (busy || msg.trim().length < 5) return;
    setBusy(true);
    setError('');
    try {
      setReport(await post({ ref, code, message: msg.trim() }));
      setMsg('');
      setSent(true);
      setTimeout(() => setSent(false), 4000);
    } catch (err) { fail(err); }
    setBusy(false);
  };

  const exit = () => { setReport(null); setRef(''); setCode(''); setMsg(''); setError(''); };

  if (report) {
    const tone = STATUS_TONE[report.status];
    return (
      <div className="kp-card kp-status" ref={resultRef} tabIndex={-1}>
        <header className="kp-status__head">
          <div>
            <p className="kp-eyebrow">{t('kp.ok.ref')}</p>
            <code className="kp-status__ref">{report.ref}</code>
          </div>
          <button type="button" className="kp-btn kp-btn--ghost kp-btn--sm" onClick={exit}><Icon name="close" size="sm" />{t('kp.check.exit')}</button>
        </header>

        <div className={`kp-status__now kp-tone--${tone}`}>
          <span className="kp-status__ic"><Icon name={STATUS_ICON[report.status]} /></span>
          <div>
            <small>{t('kp.check.status')}</small>
            <b>{t(`st.${report.status}`)}</b>
            <p>{t(`st.${report.status}.hint`)}</p>
          </div>
        </div>
        <Progress status={report.status} />

        <dl className="kp-status__meta">
          <div><dt>{t('kp.check.created')}</dt><dd>{fmtWhen(report.createdAt)}</dd></div>
          <div><dt>{t('kp.check.updated')}</dt><dd>{fmtWhen(report.updatedAt)}</dd></div>
          <div><dt>{t('kp.what')}</dt><dd>{t(`cat.${report.category}`)}</dd></div>
          <div><dt>{t('kp.review.files')}</dt><dd>{report.files}</dd></div>
        </dl>

        <h3 className="kp-h3">{t('kp.check.history')}</h3>
        <ol className="kp-timeline">
          {[...report.timeline].reverse().map((e, i) => (
            <li key={`${e.at}-${i}`} className={`kp-timeline__item is-${e.kind}`}>
              <span className="kp-timeline__dot" aria-hidden="true" />
              <div>
                <b>
                  {e.kind === 'created' && t('kp.ev.created')}
                  {e.kind === 'status' && <>{t('kp.ev.status')}: {t(`st.${e.status}`)}</>}
                  {e.kind === 'reply' && t('kp.ev.reply')}
                  {e.kind === 'message' && t('kp.ev.message')}
                </b>
                {e.text && <p>{e.text}</p>}
                <time>{fmtWhen(e.at)}</time>
              </div>
            </li>
          ))}
        </ol>

        <form className="kp-more" onSubmit={sendMore}>
          <label htmlFor={`${uid}-msg`}>{t('kp.check.add')}</label>
          <textarea id={`${uid}-msg`} rows={4} value={msg} onChange={(e) => setMsg(e.target.value)} placeholder={t('kp.check.addPh')} maxLength={MSG_MAX} />
          <div className="kp-more__foot">
            <small><Icon name="file" size="sm" />{t('kp.check.filesNote')}</small>
            <button type="submit" className="kp-btn" disabled={busy || msg.trim().length < 5}><Icon name="send" size="sm" />{t('kp.check.send')}</button>
          </div>
          <div role="status">{sent && <p className="kp-okline"><Icon name="check" size="sm" />{t('kp.check.sent')}</p>}</div>
          {error && <p className="kp-err" role="alert"><Icon name="alert" size="sm" />{error}</p>}
        </form>
      </div>
    );
  }

  return (
    <form className="kp-card kp-lookup" onSubmit={lookup}>
      <span className="kp-lookup__ic" aria-hidden="true"><Icon name="key" /></span>
      <h2 className="kp-h2">{t('kp.check.title')}</h2>
      <p className="kp-lookup__text">{t('kp.check.text')}</p>
      <div className="kp-grid kp-grid--2">
        <div className="kp-field">
          <label htmlFor={`${uid}-ref`}>{t('kp.ok.ref')}</label>
          <input id={`${uid}-ref`} className="kp-mono" value={ref} onChange={(e) => setRef(e.target.value.toUpperCase())} placeholder="K-2026-XXXXXX" autoComplete="off" spellCheck={false} maxLength={20} required />
        </div>
        <div className="kp-field">
          <label htmlFor={`${uid}-code`}>{t('kp.ok.code')}</label>
          <input id={`${uid}-code`} className="kp-mono" type="password" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="XXXX-XXXX-XXXX-XXXX" autoComplete="off" spellCheck={false} maxLength={40} required />
        </div>
      </div>
      {error && <p className="kp-err" role="alert"><Icon name="alert" size="sm" />{error}</p>}
      <button type="submit" className="kp-btn kp-btn--block" disabled={busy || !ref.trim() || !code.trim()}>
        {busy ? <span className="kp-spin" aria-hidden="true" /> : <Icon name="search" size="sm" />}{t('kp.check.btn')}
      </button>
    </form>
  );
}
