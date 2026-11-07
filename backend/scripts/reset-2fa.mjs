// Oxirgi chora: `npm run reset-2fa -- +998901234567`. Yagona administrator telefon va zaxira kodlarini yo'qotganda.
// Serverga kira oladigan odam ishlatadi. Amal jurnalga yoziladi, foydalanuvchi keyingi kirishda qaytadan yoqadi.
import './load-env.mjs';
import { getDb } from '../src/lib/db.js';
import { normalizePhone } from '../src/lib/password.js';

const phone = normalizePhone(process.argv[2]);
const db = getDb();
const user = phone && db.prepare('SELECT id, name FROM users WHERE phone = ?').get(phone);
if (!user) {
  console.error('Foydalanuvchi topilmadi. Ishlatish: npm run reset-2fa -- +998901234567');
  process.exit(1);
}
db.transaction(() => {
  db.prepare('UPDATE users SET totp_secret = NULL, totp_enabled = 0, totp_last_step = 0 WHERE id = ?').run(user.id);
  db.prepare('DELETE FROM recovery_codes WHERE user_id = ?').run(user.id);
  db.prepare('DELETE FROM sessions WHERE user_id = ?').run(user.id);
  db.prepare('DELETE FROM login_devices WHERE user_id = ?').run(user.id);
  db.prepare("INSERT INTO audit (user_name, action, entity, entity_id, summary) VALUES ('Server buyrug‘i', 'update', 'user', ?, ?)")
    .run(String(user.id), `${user.name}: ikki bosqichli tasdiq tiklandi`);
})();
console.log(`${user.name}: ikki bosqichli tasdiq tiklandi, sessiyalar yopildi.`);
