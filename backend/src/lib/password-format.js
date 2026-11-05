/** "999877353636" -> "+999 877353636" (client komponentlar uchun; node:crypto'ga bog'liq emas) */
export const formatPhone = (digits) => {
  const d = String(digits ?? '').replace(/\D/g, '');
  return d.length > 3 ? `+${d.slice(0, 3)} ${d.slice(3)}` : d ? `+${d}` : '';
};
