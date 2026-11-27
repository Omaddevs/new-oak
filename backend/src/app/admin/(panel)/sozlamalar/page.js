import { redirect } from 'next/navigation';
import { PageHead } from '@/components/ui';
import { getCurrentUser } from '@/lib/auth';
import { can } from '@/lib/roles';
import SettingsBoard from '@/components/SettingsBoard';
import { getDb } from '@/lib/db';
import { SETTINGS } from '@/lib/settings-meta';
import './settings.css';

export const metadata = { title: 'Sayt sozlamalari' };
export const dynamic = 'force-dynamic';

/** Qiymatdagi elementlar soni: ro'yxat bo'lsa elementlar, obyekt bo'lsa to'ldirilgan maydonlar */
function measure(raw) {
  try {
    const v = JSON.parse(raw);
    if (Array.isArray(v)) return { count: v.length, unit: 'element' };
    if (v && typeof v === 'object') {
      const keys = Object.keys(v);
      const filled = keys.filter((k) => v[k] !== '' && v[k] != null && !(Array.isArray(v[k]) && !v[k].length)).length;
      return { count: filled, total: keys.length, unit: 'maydon' };
    }
  } catch { /* buzilgan qiymat: soni ko'rsatilmaydi */ }
  return null;
}

/** Telegram bot kartasi: sozlamalar jadvalida emas, alohida sahifada boshqariladi */
function telegramItem() {
  const db = getDb();
  const bots = db.prepare('SELECT COUNT(*) c, SUM(active) a, MAX(updated_at) u, SUM(last_error IS NOT NULL AND active = 1) e FROM telegram_bots').get();
  const admins = db.prepare('SELECT COUNT(DISTINCT chat_id) c FROM telegram_admins').get().c;
  let size;
  if (!bots.c) size = { text: 'Ulanmagan', tone: 'empty' };
  else if (bots.e) size = { text: `${bots.c} ta bot · xatolik bor`, tone: 'warn' };
  else size = { text: `${bots.a ?? 0}/${bots.c} bot faol · ${admins} admin`, tone: bots.a ? 'live' : 'empty' };
  return {
    key: 'telegram', group: 'Integratsiya', label: 'Telegram bot',
    desc: 'Bot tokeni, adminlar va funksiyalar: murojaat bildirişnomalari, statistika, qidiruvlar',
    size, updatedAt: bots.u ?? null, updatedBy: null, missing: false,
  };
}

/** E-pochta va obuna kartasi: SMTP sozlamalari alohida sahifada (parol ochiq sozlamalarga tushmasin) */
function mailItem() {
  const db = getDb();
  const cfg = db.prepare('SELECT host, enabled, last_error, updated_at, updated_by FROM mail_config WHERE id = 1').get();
  const active = db.prepare("SELECT COUNT(*) c FROM subscribers WHERE status = 'active'").get().c;
  let size;
  if (!cfg?.host) size = { text: 'Sozlanmagan', tone: 'empty' };
  else if (cfg.last_error) size = { text: 'Xatolik bor', tone: 'warn' };
  else if (!cfg.enabled) size = { text: `Öçirilgan · ${active} obunaçi`, tone: 'empty' };
  else size = { text: `Işlamoqda · ${active} obunaçi`, tone: 'live' };
  return {
    key: 'pochta', group: 'Integratsiya', label: 'E-poçta va obuna',
    desc: 'SMTP server, yangiliklarga obuna formasi, obunaçilar va yuborişlar',
    size, updatedAt: cfg?.updated_at ?? null, updatedBy: cfg?.updated_by ?? null, missing: false,
  };
}

export default async function SettingsListPage() {
  if (!can(await getCurrentUser(), 'settings')) redirect('/admin');
  const rows = getDb().prepare('SELECT key, value, updated_by, updated_at FROM settings').all();
  const byKey = Object.fromEntries(rows.map((r) => [r.key, r]));

  const items = SETTINGS.map((s) => {
    const row = byKey[s.key];
    return {
      key: s.key, group: s.group, label: s.label, desc: s.desc,
      size: row ? measure(row.value) : null,
      updatedAt: row?.updated_at ?? null,
      updatedBy: row?.updated_by ?? null,
      missing: !row,
    };
  });

  items.push(telegramItem(), mailItem());

  return (
    <>
      <PageHead title="Sayt sozlamalari" desc="Taşkilot ma’lumotlari, menyu va boş sahifa bloklari — barçasi bir joyda" />
      <SettingsBoard items={items} />
    </>
  );
}
