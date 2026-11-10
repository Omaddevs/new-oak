/**
 * Qidiruv uchun: kichik harfli matnda eski lotin yozuvini yangisiga keltiradi
 * (g‘ → ğ, o‘ → ö, sh → ş, ch → ç). "shahar" ham, "şahar" ham bir xil topiladi.
 */
export const foldUz = (s) => s
  .replace(/g[‘’ʻʼ`´']/g, 'ğ')
  .replace(/o[‘’ʻʼ`´']/g, 'ö')
  .replace(/sh/g, 'ş')
  .replace(/ch/g, 'ç');
