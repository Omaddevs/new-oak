# Ilmiy kengashlar: kengash tarkibi va ko'rsatkichlari

## Saytda qayerda

- Ma'lumotlar: `public/data/ilmiy-kengash/` (saytda `/data/ilmiy-kengash/...` manzilida)
- Ro'yxat: `src/components/Councils.jsx` (sahifadagi `councils` bloki, ro'yxat admin paneldan keladi)
- Kengash sahifasi: `src/components/councils/CouncilDetail.jsx`, manzil `?kengash=<id>`
- Ma'lumot yuklash va shifrlarni bog'lash: `src/components/councils/councilData.js`
- Uslublar: `src/styles/councils.css`, matnlar: `src/i18n/councils.js`

Sahifadagi shifr ma'lumot faylidagi kengash bilan bog'lanadi: avval shifr bo'yicha (kirill/lotin harflari,
bo'shliq va ".M" farqi hisobga olinmaydi), topilmasa muassasa nomi va tartib raqami bo'yicha.
Sahifada yo'q, lekin ma'lumot fayllarida bor kengashlar ro'yxat oxiriga qo'shiladi.

## Ma'lumot fayllari

- `kengashlar.json`: ro'yxat (`c` shifr, `d` daraja, `y` yo'nalish, `f` fan tarmog'i, `i` muassasa kirillda, `l` saytdagi lotincha nomi, `n` a'zolar soni, `sp` ixtisosliklar)
- `azolar.json`: a'zo familiyasi bo'yicha qidiruv uchun
- `kengash/<id>.json`: bitta kengash. `m` a'zolar: `n` ism, `r` lavozim, `s` ixtisoslik, `p` ish joyi, `st` ko'rsatkichlar. `sem` seminar, `q` qaror raqami

`st` tartibi: shogirdlar, tijoratlashtirilgan natijalar, xalqaro e'tiroflar, Xirsh indeksi, jami nashrlar, 2022–2025, xalqaro bazalar, Q1/Q2.

A'zo qo'shilsa yoki o'zgarsa, `kengash/<id>.json` bilan birga `azolar.json` va `kengashlar.json` dagi `n` ham yangilanadi.
