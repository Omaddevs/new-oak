'use client';

import { use, useEffect, useState } from 'react';
import { IconDatalist, JsonValue } from '@/components/JsonForm';
import { Icon, LoadState, PageHead, SaveButton, api, useDirtyGuard, useFeedback } from '@/components/ui';
import { fmtDateTime } from '@/lib/format';
import { settingMeta } from '@/lib/settings-meta';

export default function SettingEditPage({ params }) {
  const { key } = use(params);
  const meta = settingMeta(key);
  const { toast } = useFeedback();
  const [value, setValue] = useState(undefined);
  const [info, setInfo] = useState(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  useDirtyGuard(dirty);

  useEffect(() => {
    api(`/settings/${key}`).then((s) => { setValue(s.value); setInfo(s); }).catch((e) => setError(e.message));
  }, [key]);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api(`/settings/${key}`, { method: 'PUT', body: { value } });
      setDirty(false);
      setInfo(await api(`/settings/${key}`));
      toast('Saqlandi. Saytda keyingi ochilishda ko‘rinadi.');
    } catch (err) {
      toast(err.message, 'err');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={save} noValidate>
      <IconDatalist />
      <PageHead title={meta?.label ?? 'Sozlama'} desc={meta?.desc} back={{ href: '/admin/sozlamalar', label: 'Sayt sozlamalari' }}>
        {value !== undefined && <SaveButton saving={saving} />}
      </PageHead>
      {value === undefined ? (
        <div className="a-card"><LoadState error={error || (!meta ? 'Sozlama topilmadi' : '')} loading={!error} empty /></div>
      ) : (
        <section className="a-card a-section">
          <JsonValue value={value} onChange={(v) => { setValue(v); setDirty(true); }} />
          <p className="a-meta" style={{ marginTop: 14 }}>
            {dirty ? <span style={{ color: 'var(--warn)', fontWeight: 700 }}><Icon name="alert" /> Saqlanmagan o‘zgarishlar bor</span>
              : info?.updated_by ? `Oxirgi o‘zgarish: ${fmtDateTime(info.updated_at)} · ${info.updated_by}` : 'Hali o‘zgartirilmagan'}
          </p>
        </section>
      )}
    </form>
  );
}
