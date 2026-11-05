import Link from 'next/link';
import { Icon, PageHead } from '@/components/ui';
import { SETTINGS } from '@/lib/settings-meta';

export const metadata = { title: 'Sayt sozlamalari' };

const GROUP_ICON = { Tashkilot: 'map', Menyu: 'list', 'Bosh sahifa': 'home' };

export default function SettingsListPage() {
  const groups = [...new Set(SETTINGS.map((s) => s.group))];
  return (
    <>
      <PageHead title="Sayt sozlamalari" desc="Tashkilot ma’lumotlari, menyu va bosh sahifa bloklari" />
      {groups.map((g) => (
        <section className="a-setgroup" key={g}>
          <h2>{g}</h2>
          <div className="a-setlist">
            {SETTINGS.filter((s) => s.group === g).map((s) => (
              <Link key={s.key} href={`/admin/sozlamalar/${s.key}`} className="a-setcard">
                <Icon name={GROUP_ICON[g]} />
                <span><b>{s.label}</b><small>{s.desc}</small></span>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
