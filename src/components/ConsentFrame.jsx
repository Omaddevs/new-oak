import { useState } from 'react';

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
      <p>{label}. Bu oyna tashqi manbadan ({host ?? new URL(src).hostname}) yuklanadi.</p>
      <button type="button" onClick={() => setAllowed(true)}>Ko‘rsatish</button>
    </div>
  );
}
