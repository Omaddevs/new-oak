'use client';

import TwoFactorSetup from './TwoFactorSetup';
import { PageHead } from './ui';

/** Ikki bosqichli tasdiq yoqilmaguncha panel o'rniga ko'rsatiladi */
export default function TwoFactorRequired() {
  return (
    <div style={{ maxWidth: 620 }}>
      <PageHead title="Ikki bosqichli tasdiqni yoqing" desc="Panelga kirish uchun paroldan tashqari telefondagi ilova kodi ham talab qilinadi." />
      <section className="a-card a-section">
        <TwoFactorSetup onDone={() => { window.location.href = '/admin'; }} />
      </section>
    </div>
  );
}
