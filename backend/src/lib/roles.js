// Rollar va ruxsatlar. Client komponentlar ham ishlatadi — server kodi import qilinmaydi.
export const ROLES = {
  admin: { label: 'Administrator', hint: 'Barça bölimlar, foydalanuvçilar va sozlamalar' },
  editor: { label: 'Muharrir', hint: 'Yangiliklar, sahifalar, matbuot, mediateka va fayllar' },
  operator: { label: 'Operator', hint: 'Faqat murojaatlar bilan işlaş' },
};

const PERMS = {
  admin: ['content', 'files', 'appeals', 'settings', 'users', 'audit'],
  editor: ['content', 'files'],
  operator: ['appeals'],
};

export const can = (user, perm) => Boolean(user && PERMS[user.role]?.includes(perm));
