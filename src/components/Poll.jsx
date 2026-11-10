import { useEffect, useId, useState } from 'react';
import Icon from './Icon';
import { t } from '../i18n';

// Eski oak.uz bosh sahifasidagi "So'rovnoma" bloki: saytga baho berish.
// Ovoz anonim cookie'ga bog'lanadi (backend /api/poll), keyin o'zgartirish mumkin.
const CHOICES = ['alo', 'yaxshi', 'qoniqarli', 'qoniqarsiz'];

const asJson = async (res) => {
  if (!res.ok || !res.headers.get('content-type')?.includes('json')) throw new Error(`HTTP ${res.status}`);
  return res.json();
};

const pct = (n, total) => (total ? Math.round((n / total) * 100) : 0);

export default function Poll() {
  const uid = useId();
  // status: loading | ready | off (backend javob bermadi — blok ko'rsatilmaydi)
  const [state, setState] = useState({ status: 'loading' });
  const [picked, setPicked] = useState('');
  const [editing, setEditing] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    fetch('/api/poll', { credentials: 'same-origin' })
      .then(asJson)
      .then((r) => { if (alive) setState({ status: 'ready', ...r }); })
      .catch(() => { if (alive) setState({ status: 'off' }); });
    return () => { alive = false; };
  }, []);

  if (state.status === 'off') return null;

  const showResults = state.status === 'ready' && state.mine && !editing;

  const submit = async (e) => {
    e.preventDefault();
    if (!picked || sending) return;
    setSending(true);
    setError('');
    try {
      const r = await fetch('/api/poll', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ choice: picked }),
      }).then(asJson);
      setState({ status: 'ready', ...r });
      setEditing(false);
    } catch {
      setError(t('poll.failed'));
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="poll" aria-labelledby={`${uid}-q`}>
      <div className="poll__head">
        <span className="poll__badge"><Icon name="chart" /></span>
        <div>
          <span className="poll__kicker">{t('poll.title')}</span>
          <h3 id={`${uid}-q`} className="poll__q">{t('poll.question')}</h3>
        </div>
      </div>

      {showResults ? (
        <div className="poll__results">
          <ul>
            {CHOICES.map((c) => {
              const p = pct(state.counts[c], state.total);
              return (
                <li key={c} className={c === state.mine ? 'is-mine' : undefined}>
                  <div className="poll__row">
                    <span>
                      {t(`poll.${c}`)}
                      {c === state.mine && <><Icon name="check" size="sm" /><span className="a11y-sr">{t('poll.yours')}</span></>}
                    </span>
                    <b>{p}%</b>
                  </div>
                  <span className="poll__bar" aria-hidden="true"><span style={{ width: `${p}%` }} /></span>
                </li>
              );
            })}
          </ul>
          <div className="poll__foot">
            <span>{t('poll.total', { n: state.total })}</span>
            <button type="button" className="poll__link" onClick={() => { setPicked(state.mine); setEditing(true); }}>
              {t('poll.change')}
            </button>
          </div>
        </div>
      ) : (
        <form className="poll__form" onSubmit={submit}>
          <fieldset disabled={state.status !== 'ready' || sending}>
            <legend className="a11y-sr">{t('poll.question')}</legend>
            {CHOICES.map((c) => (
              <label key={c} className={`poll__opt ${picked === c ? 'is-picked' : ''}`}>
                <input type="radio" name={`${uid}-choice`} value={c} checked={picked === c} onChange={() => setPicked(c)} />
                <span className="poll__dot" aria-hidden="true" />
                <span>{t(`poll.${c}`)}</span>
              </label>
            ))}
          </fieldset>
          <div className="poll__foot">
            <button type="submit" className="btn poll__btn" disabled={!picked || sending || state.status !== 'ready'}>
              {sending ? t('poll.sending') : t('poll.vote')}
            </button>
            {editing && (
              <button type="button" className="poll__link" onClick={() => setEditing(false)}>{t('poll.cancel')}</button>
            )}
          </div>
          {error && <p className="poll__err" role="alert">{error}</p>}
        </form>
      )}
    </section>
  );
}
