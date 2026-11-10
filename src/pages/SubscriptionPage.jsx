import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Icon from '../components/Icon';
import PageBanner from '../components/PageBanner';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { t } from '../i18n';

const post = (url, body) => fetch(url, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
}).then(async (r) => ({ ok: r.ok, status: r.status, data: await r.json().catch(() => ({})) }));

/**
 * /obuna?amal=tasdiq&t=… — xatdagi tasdiqlash havolasi (sahifa ochilishi bilan tasdiqlanadi)
 * /obuna?amal=bekor&t=…  — obunadan chiqish. Tugma bosilgandagina: pochta skanerlari havolani ochib, obunani bekor qilib yubormasin
 */
export default function SubscriptionPage() {
  const [sp] = useSearchParams();
  const action = sp.get('amal') === 'bekor' ? 'bekor' : 'tasdiq';
  const token = sp.get('t') ?? '';
  const [state, setState] = useState({ status: action === 'tasdiq' ? 'loading' : 'ask' });
  const started = useRef(false);
  useDocumentTitle(t('subPage.title'));

  useEffect(() => {
    if (action !== 'tasdiq' || started.current) return;
    started.current = true;
    if (!token) { setState({ status: 'error', text: t('subPage.badLink') }); return; }
    post('/api/obuna/tasdiq', { t: token })
      .then((r) => setState(r.ok
        ? { status: 'done', text: t('subPage.confirmed', { email: r.data.email }) }
        : { status: 'error', text: r.status === 410 ? t('subPage.wasUnsub') : t('subPage.badLink') }))
      .catch(() => setState({ status: 'error', text: t('sub.failed') }));
  }, [action, token]);

  const leave = async () => {
    setState({ status: 'loading' });
    try {
      const r = await post('/api/obuna/bekor', { t: token });
      setState(r.ok ? { status: 'done', text: t('subPage.unsubDone', { email: r.data.email }) } : { status: 'error', text: t('subPage.badLink') });
    } catch {
      setState({ status: 'error', text: t('sub.failed') });
    }
  };

  return (
    <>
      <PageBanner title={t('subPage.title')} crumbs={[{ title: t('subPage.title') }]} />
      <section className="npage">
        <div className="container container--narrow">
          <div className={`nempty subpage subpage--${state.status}`} aria-live="polite">
            <span className="subpage__ic" aria-hidden="true">
              <Icon name={state.status === 'done' ? 'check' : state.status === 'error' ? 'alert' : 'mail'} />
            </span>
            {state.status === 'loading' && <p>{t('loading')}</p>}
            {state.status === 'ask' && (
              <>
                <p>{t('subPage.unsubQ')}</p>
                <button type="button" className="btn" onClick={leave} disabled={!token}>{t('subPage.unsubBtn')}</button>
              </>
            )}
            {(state.status === 'done' || state.status === 'error') && <p>{state.text}</p>}
            <Link to="/" className="nside__btn nf__btn"><Icon name="chevronR" className="flip" />{t('nf.back')}</Link>
          </div>
        </div>
      </section>
    </>
  );
}
