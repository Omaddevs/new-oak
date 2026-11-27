// Birinchi Super administratorni tayinlash: `npm run superadmin -- +998901234567`.
// Korrupsiya xabarlarini faqat Super administrator ko'radi; uni panelda faqat boshqa Super administrator tayinlay oladi.
// Shuning uchun birinchisi serverga kira oladigan odam tomonidan shu buyruq bilan tayinlanadi. Amal jurnalga yoziladi.
import './load-env.mjs';
import { getDb } from '../src/lib/db.js';
import { normalizePhone } from '../src/lib/password.js';

const phone = normalizePhone(process.argv[2]);
const db = getDb();
const user = phone && db.prepare('SELECT id, name, role, active FROM users WHERE phone = ?').get(phone);
if (!user) {
  console.error('Foydalanuvchi topilmadi. Avval panelda yarating, keyin: npm run superadmin -- +998901234567');
  process.exit(1);
}
if (!user.active) {
  console.error(`${user.name} bloklangan. Avval faollashtiring.`);
  process.exit(1);
}
if (user.role === 'superadmin') {
  console.log(`${user.name} allaqachon Super administrator.`);
  process.exit(0);
}
// Super administrator saytni boshqarmaydi: oxirgi administratorni o'zgartirish tizimni boshqaruvsiz qoldiradi
const otherAdmins = db.prepare("SELECT COUNT(*) c FROM users WHERE role = 'admin' AND active = 1 AND id != ?").get(user.id).c;
if (user.role === 'admin' && !otherAdmins && !process.argv.includes('--force')) {
  console.error(`${user.name} — yagona faol administrator. Avval boshqa Administrator yarating yoki: npm run superadmin -- ${process.argv[2]} --force`);
  process.exit(1);
}
db.transaction(() => {
  db.prepare("UPDATE users SET role = 'superadmin', updated_at = datetime('now') WHERE id = ?").run(user.id);
  // Rol o'zgardi: eski sessiyalar yopiladi, keyingi kirishda yangi huquqlar bilan
  db.prepare('DELETE FROM sessions WHERE user_id = ?').run(user.id);
  db.prepare("INSERT INTO audit (user_name, action, entity, entity_id, summary) VALUES ('Server buyruği', 'update', 'user', ?, ?)")
    .run(String(user.id), `${user.name}: Super administrator etib tayinlandi`);
})();
console.log(`${user.name} Super administrator etib tayinlandi. Panelga qaytadan kiring: faqat Antikorrupsiya bölimi körinadi (boşqa bölimlar uçun alohida Administrator akkaunti kerak).`);
process.exit(0);
