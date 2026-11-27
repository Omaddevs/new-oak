import { useEffect, useState } from 'react';
import Icon from '../Icon';
import { L } from './ui';

const TONE = { new: 'info', review: 'warn', revision: 'warn', approved: 'good', rejected: 'bad' };
const ERRORS = {
  not_found: 'Ariza topilmadi: raqam yoki kod notöğri.',
  rate: 'Juda köp uriniş. 15 daqiqadan keyin qayta urinib köring.',
};
const fmt = (v) => {
  const d = new Date(`${String(v).replace(' ', 'T')}Z`);
  return Number.isNaN(d.getTime()) ? v : d.toLocaleString('ru-RU', { timeZone: 'Asia/Tashkent', dateStyle: 'short', timeStyle: 'short' });
};

async function check(ref, code) {
  const res = await fetch('/api/experts/status', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ref, code }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.ok) throw new Error(ERRORS[data.error] ?? 'Server bilan boğlanib bölmadi. Qayta urinib köring.');
  return data.application;
}

/** "Ariza holati": raqam + maxfiy kod bilan */
export default function StatusCheck({ initial }) {
  const [ref, setRef] = useState(initial?.ref ?? '');
  const [code, setCode] = useState(initial?.code ?? '');
  const [state, setState] = useState({ loading: false, error: '', app: null });

  const run = async (r, c) => {
    setState({ loading: true, error: '', app: null });
    try {
      setState({ loading: false, error: '', app: await check(r, c) });
    } catch (e) {
      setState({ loading: false, error: L(e.message), app: null });
    }
  };
  useEffect(() => { if (initial?.ref && initial?.code) run(initial.ref, initial.code); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const app = state.app;
  return (
    <div className="xp-card xp-status">
      <header className="xp-card__head">
        <span className="xp-card__n" aria-hidden="true"><Icon name="key" size="sm" /></span>
        <div>
          <h2>{L('Ariza holati')}</h2>
          <p>{L('Ariza yuborilganda berilgan raqam va maxfiy kodni kiriting')}</p>
        </div>
      </header>
      <form className="xp-grid xp-grid--status" onSubmit={(e) => { e.preventDefault(); run(ref, code); }}>
        <div className="xp-field">
          <label htmlFor="xp-ref">{L('Ariza raqami')}</label>
          <input id="xp-ref" value={ref} onChange={(e) => setRef(e.target.value.toUpperCase())} placeholder="E-2026-XXXXXX" autoComplete="off" required />
        </div>
        <div className="xp-field">
          <label htmlFor="xp-code">{L('Maxfiy kod')}</label>
          <input id="xp-code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="XXXX-XXXX-XXXX-XXXX" autoComplete="off" required />
        </div>
        <button type="submit" className="xp-send" disabled={state.loading}>
          <Icon name="search" />{L(state.loading ? 'Tekşirilmoqda…' : 'Tekşiriş')}
        </button>
      </form>

      {state.error && <p className="xp-alert" role="alert"><Icon name="alert" />{state.error}</p>}

      {app && (
        <div className="xp-result" aria-live="polite">
          <div className={`xp-result__head xp-tone--${TONE[app.status] ?? 'info'}`}>
            <Icon name={app.status === 'approved' ? 'fileCheck' : app.status === 'rejected' ? 'alert' : 'hourglass'} />
            <div>
              <b>{L(app.statusLabel)}</b>
              <span>{L(app.statusHint)}</span>
            </div>
          </div>
          <dl className="xp-result__meta">
            <div><dt>{L('Ariza raqami')}</dt><dd>{app.ref}</dd></div>
            <div><dt>{L('Ariza beruvçi')}</dt><dd>{app.name}</dd></div>
            <div><dt>{L('Yuborilgan')}</dt><dd>{fmt(app.createdAt)}</dd></div>
          </dl>
          {app.note && <p className="xp-note xp-note--msg"><Icon name="chat" size="sm" /><span><b>{L('OAK izohi:')}</b> {app.note}</span></p>}
          <ol className="xp-timeline">
            {app.history.map((h, i) => (
              // eslint-disable-next-line react/no-array-index-key
              <li key={i}><b>{L(h.label)}</b><small>{fmt(h.at)}</small></li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
