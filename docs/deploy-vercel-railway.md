# Deploy: frontend Vercel'da, backend Railway'da

Sayt ikki qismdan iborat:

- **Frontend** (Vite, repo ildizi) — Vercel. `vercel.json` sozlangan.
- **Backend** (Next.js, `backend/`: API, admin panel, baza, yuklangan fayllar) — Railway. `railway.json` sozlangan.

Brauzer faqat Vercel domenini ko'radi. Vercel `/api`, `/uploads`, `/admin`, `/_next`, `/site-assets`, `/oak-fayl`
so'rovlarini Railway'ga uzatadi. Shuning uchun cookie va admin panel bitta domenda ishlaydi.

Tartib muhim: **avval Railway**, chunki Vercel'ga Railway manzili kerak.

> **Hozir `vercel.json` demo rejimida (backend'siz).** Kontent `public/demo/site.json` dagi nusxadan olinadi
> (`VITE_DEMO=1`), e'lonlar, materiallar, ochiq ma'lumotlar va `/oak-fayl` fayllari oak.uz'dan o'qiladi.
> Formalar (murojaat, obuna, ekspert, korrupsiya, chat), so'rovnoma va admin panel demoda ishlamaydi.
> Kontentni yangilash: backend ishlab turganda `/api/public/site` va `/api/news/stats` javobini
> `public/demo/site.json` va `public/demo/news-stats.json` ga saqlang.
>
> Railway'ga o'tganda `vercel.json` da: `buildCommand` ni `npm run build` ga qaytaring, `rewrites` ni esa
> `/api`, `/uploads`, `/admin`, `/_next`, `/site-assets`, `/oak-fayl` → `https://<railway-domen>/...` va
> SPA fallback `/((?!assets/|data/).*)` → `/index.html` qilib qo'ying (commit `8afab19` dagi holat).

---

## 1. Railway (backend)

1. railway.com → **New Project** → **Deploy from GitHub repo** → `Omaddevs/oak-songi-update`.
2. Service → **Settings**:
   - **Root Directory**: bo'sh qoldiring (repo ildizi). Backend saytning `public/` papkasini ham o'qiydi.
   - **Branch**: ishlatiladigan branch (masalan `main`).
   - Build va start buyruqlari `railway.json` dan olinadi, qo'lda yozish shart emas.
3. **Volume** qo'shing (baza va fayllar shu yerda saqlanadi, aks holda har deploy'da o'chib ketadi):
   service ustida o'ng tugma → **Attach Volume** → Mount path: `/data`.
4. **Variables** (Settings → Variables):

   | O'zgaruvchi | Qiymat |
   |---|---|
   | `NODE_ENV` | `production` |
   | `STORAGE_DIR` | `/data` |
   | `SITE_URL` | Vercel manzili, oxirida `/` siz, masalan `https://oak-xxx.vercel.app` |
   | `TOTP_KEY` | 64 belgili tasodifiy kalit (pastda) |
   | `CORRUPTION_KEY` | yana bitta 64 belgili kalit. **Hech qachon almashtirmang** |
   | `ADMIN_PHONE` | birinchi administrator telefoni, masalan `+998901234567` |
   | `ADMIN_PASSWORD` | kamida 12 belgi, harf va raqam |
   | `ADMIN_NAME` | administrator ismi |
   | `TRUSTED_PROXIES` | `2` (Vercel + Railway proksisi) |

   Ixtiyoriy: `ANTHROPIC_API_KEY` (chat-bot), `ADMIN_ALLOWED_IPS`, `GSC_*`, `TELEGRAM_*` — `backend/.env.example` ga qarang.

   Kalit yaratish: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

   `TOTP_KEY` va `CORRUPTION_KEY` ni alohida, xavfsiz joyda saqlang: yo'qolsa 2FA va korrupsiya xabarlarini tiklab bo'lmaydi.
5. **Settings → Networking → Generate Domain**. Hosil bo'lgan manzilni yozib oling, masalan `oak-backend-production.up.railway.app`.
6. Deploy. Har ishga tushishda avval `seed` ishlaydi: bo'sh bazani `backend/seed-data` dan to'ldiradi
   va administratorni yaratadi. Takroriy ishga tushirish mavjud yozuvlarga tegmaydi.
   Tekshirish: `https://<railway-domen>/api/public/site` JSON qaytarishi kerak.

## 2. Vercel (frontend)

1. `vercel.json` dagi barcha `RAILWAY_DOMAIN` so'zini 1.5-qadamdagi manzil bilan almashtiring (`https://` siz),
   commit va push qiling.
2. Vercel → loyiha → **Settings**:
   - **Root Directory**: bo'sh (repo ildizi).
   - **Framework Preset**: Vite. Build/Output `vercel.json` dan olinadi.
   - **Git → Production Branch**: Railway'dagi bilan bir xil branch.
   - **Environment Variables**: `VITE_GA_ID` (Google Analytics bo'lsa).
3. **Redeploy** qiling.
4. Railway'dagi `SITE_URL` haqiqiy Vercel (yoki o'z) domeningizga teng ekanini tekshiring.

O'z domeningiz (masalan `oak.uz`) Vercel → Settings → Domains orqali ulanadi.
Shundan keyin Railway'dagi `SITE_URL` ni ham shu domenga almashtiring.

## 3. Tekshirish

- Bosh sahifa ochiladi, yangiliklar chiqadi ("Sayt vaqtincha ishlamayapti" chiqsa — Railway ishlamayapti
  yoki `vercel.json` dagi domen noto'g'ri).
- `/admin` — kirish sahifasi, `ADMIN_PHONE` / `ADMIN_PASSWORD` bilan kiring va 2FA ni yoqing.
- Admin panelda yangilikka rasm yuklab, saytda ko'rinishini tekshiring.
- Ilmiy kengash sahifasida shifrni bosib, kengash tarkibi ochilishini tekshiring.

## Eslatmalar

- **Mavjud ma'lumotlar.** Railway'dagi baza `seed-data` dan yangidan to'ldiriladi. Lokal kompyuterdagi
  `backend/storage` (baza, yuklangan fayllar, oak.uz'dan ko'chirilgan fayllar, ~2 GB) avtomatik o'tmaydi.
  Ularni ko'chirish kerak bo'lsa, volume'ga alohida yuklanadi.
- **Katta fayllar.** Agar admin panelda katta fayl yuklashda xato chiqsa, admin panelni to'g'ridan-to'g'ri
  Railway manzilidan oching (`https://<railway-domen>/admin`), u ham ishlaydi.
- **Xavfsizlik sarlavhalari** (CSP va boshqalar) `server/index.js` dagi bilan bir xil, `vercel.json` da.
  `server/index.js` Vercel'da ishlatilmaydi, u VPS varianti uchun qoladi.
