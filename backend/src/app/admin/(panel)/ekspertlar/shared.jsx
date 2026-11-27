'use client';

import { Icon } from '@/components/ui';
import { STATUS } from '@/lib/expert-meta';

/** Holat belgisi: rang + ikonka + matn */
export function ExpertStatus({ status }) {
  const s = STATUS[status] ?? { label: status, icon: 'dot', tone: 'muted' };
  return <span className={`a-badge a-badge--${s.tone}`}><Icon name={s.icon} />{s.label}</span>;
}
