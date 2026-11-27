// Rollar va ruxsatlar. Client komponentlar ham ishlatadi — server kodi import qilinmaydi.
export const ROLES = {
  superadmin: { label: 'Super administrator', hint: 'Korrupsiya haqidagi xabarlar va ekspertlik arizalari. Boşqa bölimlar körinmaydi' },
  admin: { label: 'Administrator', hint: 'Barça bölimlar (ekspertlik arizalari ham), foydalanuvçilar va sozlamalar' },
  editor: { label: 'Muharrir', hint: 'Yangiliklar, sahifalar, matbuot, mediateka va fayllar' },
  operator: { label: 'Operator', hint: 'Faqat murojaatlar bilan işlaş' },
};

const PERMS = {
  // Super administrator korrupsiya xabarlari va ekspertlik arizalari bilan işlaydi: sayt kontenti, murojaatlar va sozlamalar unga körinmaydi.
  // 'experts' — Ilmiy ekspertlar reyestriga arizalar (Administrator va Super administrator)
  superadmin: ['corruption', 'experts'],
  admin: ['dashboard', 'content', 'files', 'appeals', 'experts', 'settings', 'users', 'audit'],
  editor: ['dashboard', 'content', 'files'],
  operator: ['dashboard', 'appeals'],
};

export const can = (user, perm) => Boolean(user && PERMS[user.role]?.includes(perm));

/** Boshqa foydalanuvchiga shu rolni berish yoki uni tahrirlash mumkinmi: Super administratorni faqat Super administrator boshqaradi */
export const canManageRole = (user, role) => role !== 'superadmin' || user?.role === 'superadmin';

/** Tizimni boshqara oladigan rollar ("kamida bitta faol administrator qolsin" tekshiruvi uchun) */
export const ADMIN_ROLES = ['admin'];
