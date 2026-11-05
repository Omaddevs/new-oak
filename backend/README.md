# OAK backend va admin panel

Next.js (App Router) + SQLite. Sayt kontentini saqlaydi, API beradi, `/admin` da boshqaruv panelini ko'rsatadi.

## Ishga tushirish

```bash
cd backend
npm install
npm run seed      # bazani yaratadi va ../src/data dagi kontentni ko'chiradi (takrorlash xavfsiz)
npm run dev       # http://localhost:4000/admin
```

Sayt alohida terminalda: ildiz papkada `npm run dev` (http://localhost:5173). Vite `/api`, `/uploads`, `/admin` so'rovlarini backend'ga uzatadi.

**Demo kirish:** telefon `+999 877353636`, parol `123456`. Panel birinchi kirishdanoq parolni almashtirishni eslatib turadi.

## Production

```bash
# backend/.env.local: SITE_URL, ADMIN_PHONE va ADMIN_PASSWORD ni bering (.env.example)
cd backend && npm ci && npm run seed && npm run build && npm start   # port 4000

# ildiz papkada: sayt + backend'ga proksi
npm ci && npm run build && BACKEND_URL=http://127.0.0.1:4000 npm start   # port 3000
```

Backend portini tashqariga ochmang, hamma so'rov `server/index.js` (yoki nginx) orqali o'tsin: so'rovlar cheklovi proksi qo'shgan manzilga tayanadi. `backend/storage/` (baza va yuklangan fayllar) zaxira nusxasini oling. Hosting doimiy diskka ega Node server bo'lishi kerak; Netlify kabi statik hostingda backend ishlamaydi.

## Tuzilma

| Yo'l | Vazifasi |
|---|---|
| `src/lib/db.js` | SQLite ulanishi, sxema migratsiyalari |
| `src/lib/auth.js`, `roles.js` | Sessiyalar, rollar (admin, editor, operator) |
| `src/app/api/public/site` | Saytning butun kontenti (ETag bilan) |
| `src/app/api/contact`, `corruption` | Sayt formalari |
| `src/app/api/elonlar`, `tts` | Himoya e'lonlari, ovozli o'qish |
| `src/app/api/admin/*` | Admin API |
| `src/app/admin/*` | Admin panel sahifalari |
| `scripts/seed.mjs` | Boshlang'ich ma'lumotlar |

`src/data` ga yangi sahifa yoki ro'yxat qo'shilsa, `npm run seed` ni qayta ishga tushiring: faqat yangilari bazaga qo'shiladi, paneldagi o'zgarishlar va o'chirilgan yozuvlarga tegilmaydi.

Sayt tomonida bog'lanish nuqtasi: `src/data/remote.js`. Backend javob bermasa, sayt statik ma'lumotlar bilan ochiladi.
