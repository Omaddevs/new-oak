import { useState } from 'react';
import { t } from '../i18n';

/**
 * Tashqi sayt oynasi: ochilishi bilan tashrifchi IP manzili begona serverga ketmasin, bosgandagina yuklanadi.
 * Saytning o'z manzili darhol ochiladi. `frame` — tayyor iframe xususiyatlari.
 */
export default function ConsentFrame({ src, label, host, ...frame }) {
  const external = /^https?:\/\//i.test(src ?? '');
  const [allowed, setAllowed] = useState(!external);
  if (allowed) return <iframe src={src} title={label} {...frame} />;
  return (
    <div className="ext-frame">
      <p>{t('frame.notice', { label, host: host ?? new URL(src).hostname })}</p>
      <button type="button" onClick={() => setAllowed(true)}>{t('frame.show')}</button>
    </div>
  );
}
