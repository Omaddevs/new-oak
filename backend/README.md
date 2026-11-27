# OAK backend va admin panel

Next.js (App Router) + SQLite. Sayt kontentini saqlaydi, API beradi, `/admin` da boshqaruv panelini ko'rsatadi.

## Ishga tushirish

```bash
cd backend
npm install
npm run seed      # bazani yaratadi va seed-data dagi kontentni ko'chiradi (takrorlash xavfsiz)
npm run dev       # http://localhost:4000/admin
```

Sayt alohida terminalda: ildiz papkada `npm run dev` (http://localhost:5173). Vite `/api`, `/uploads`, `/admin` so'rovlarini backend'ga uzatadi.

**Demo kirish (faqat `npm run dev`):** telefon `+999 877353636`, parol `123456`. `next start` rejimida demo akkaunt bilan kirib bo'lmaydi.

## Production

```bash
# backend/.env.local: SITE_URL, ADMIN_PHONE va ADMIN_PASSWORD ni bering (.env.example)
cd backend && npm ci && NODE_ENV=production npm run seed && npm run build && npm start   # 127.0.0.1:4000

# ildiz papkada: sayt + backend'ga proksi
npm ci && npm run build && BACKEND_URL=http://127.0.0.1:4000 HOST=127.0.0.1 npm start   # 127.0.0.1:3000
```

Seed'dan keyin `ADMIN_PASSWORD` ni `.env.local` dan o'chiring. Hosting doimiy diskka ega Node server bo'lishi kerak; Netlify kabi statik hostingda backend ishlamaydi.

### Eski saytdan ko'chish (oak.uz domeni shu saytga o'tadi)

Sayt ishlaganda tashqi manbaga murojaat qilmaydi: hamma narsa `backend/storage/` da. Yozuv faqat admin paneldan o'chirilganda yo'qoladi.

1. **Eski serverdan to'liq zaxira oling** (baza va `userfiles`) va domen o'tgach ham saqlang. Skript faqat saytda ochiq ko'rinadigan ma'lumotni oladi.
2. Yangi serverda, domen o'tishidan oldin: `npm run mirror`. To'xtasa, shu buyruqni qayta bering: to'xtagan joyidan davom etadi. Disk yetishini oldindan tekshirish: `npm run mirror -- --only=files --measure-files`.
3. Hisobotni tekshiring: `npm run mirror -- --only=report`. "xato" 0 bo'lsin. Fayl muammolari: `storage/mirror-file-problems.txt`.
4. Domenni o'tkazishdan bevosita oldin oxirgi yangilanish: `npm run mirror -- --only=registers,lists,pages,files`, keyin yangiliklar uchun `npm run import:news`. Bu orada eski saytda matni o'zgargan bo'lishi mumkin bo'lsa, `--refresh` qo'shing (bir necha soat). Tahlilchi yaxshilansa, bo'limlarga ajralmagan e'lonlarni qayta o'qish: `npm run mirror -- --only=pages --reparse-plain`.
5. Domenni o'tkazing. Eski saytdagi manzillar (`/pages/N`, `/page/N`, `/open-data-*`, `/userfiles/*`, `/contact` va h.k.) yangi sahifalarga 301 bilan o'tadi.

Domen o'tgach `npm run mirror` eski saytni topa olmay to'xtaydi (o'zidan o'zi ko'chirmaydi). Eski sayt boshqa manzilda qolsa: `OAK_SOURCE_URL=https://... npm run mirror`.

Takroriy ishga tushirish admin o'chirgan yozuvni qaytarmaydi, tahrirlanganini o'zgartirmaydi va manbadan yo'qolganini o'chirmaydi. Yangi e'lon va reestr yozuvlari endi paneldan kiritiladi: "Himoya e'lonlari", "Reestrlar", "Eski sayt arxivi".

### Yangiliklarga e-mail obuna

Panel → Sayt sozlamalari → "E-poçta va obuna". SMTP sozlamalari (server, port, login, parol) shu yerda kiritiladi. Parol `TOTP_KEY` bilan shifrlanadi va panelga qaytarilmaydi, shuning uchun `TOTP_KEY` va `SITE_URL` berilgan bo'lishi kerak.

- Obuna yoqilgach saytning pastki qismida forma paydo bo'ladi. Manzil tasdiqlash xati orqali faollashadi, tasdiqlanmagani 7 kunda o'chadi.
- "Avtomatik yuborish": yoqilgandan keyin chop etilgan yangilik va e'lonlar 5 daqiqadan so'ng bitta xatga jamlanib yuboriladi. Qo'lda yuborish ham bor.
- Navbat bazada: server qayta ishga tushsa, yuborish davom etadi. Har xatda "Obunadan chiqish" havolasi va `List-Unsubscribe` sarlavhasi bor.
- Xatlar "Spam"ga tushmasligi uchun `oak.uz` domenining DNS'ida SPF, DKIM va DMARC yozuvlari pochta serveriga mos bo'lsin.

### Chat-bot

Saytning o'ng pastki burchagida. "Yordamchi" bo'limi savollarga saytdagi ma'lumotlar (sahifalar, yangiliklar, materiallar, FAQ, himoya e'lonlari, reestrlar) asosida foydalanuvchi yozgan tilda javob beradi. "Adminga yozish" bo'limidan kelgan xabar panelda "Murojaatlar → Chat orqali"da ko'rinadi va Telegram botga ham boradi.

- `backend/.env.local` ga `ANTHROPIC_API_KEY` ni yozing va backend'ni qayta ishga tushiring. Kalit bo'lmasa faqat "Adminga yozish" ishlaydi.
- Cheklovlar: bitta IP'dan 10 daqiqada 30 ta savol, butun sayt bo'yicha kuniga `CHAT_DAILY_LIMIT` (standart 3000).
- Savol va saytdagi tegishli parchalar javob tayyorlash uchun Anthropic API'ga yuboriladi. Murojaat formasi (ism, telefon, xabar) esa faqat o'z serverimizda qoladi.
- nginx'da javob bo'laklab kelishi uchun `/api/chat` bufersiz uzatiladi (`X-Accel-Buffering: no` sarlavhasi ilovaning o'zida bor).

### Zaxira

`npm run backup` bazaning izchil nusxasini `storage/backups/` ga yozadi (sayt ishlab turganda ham xavfsiz). Har kuni cron bilan ishga tushiring va shifrlab serverdan tashqariga ko'chiring, chunki disk ishdan chiqsa shu papka ham yo'qoladi. `storage/oak-files`, `storage/uploads`, `storage/corruption` (korrupsiya dalillari) va `storage/experts` (ekspertlik arizalari hujjatlari) nusxaga kirmaydi: ularni alohida ko'chiring. Oxirgi ikkitasi shifrlangan: ochish uchun `CORRUPTION_KEY` (yoki `TOTP_KEY`) ham saqlangan bo'lishi kerak. Tiklash: serverni to'xtatib, nusxani `storage/oak.db` qiling (`-wal` va `-shm` fayllarini o'chiring). Tiklashni launch'dan oldin sinab ko'ring.

### Launch oldidan

HTTPS'ni nginx beradi. `TRUSTED_PROXIES=2` ni backend'ga bering, HSTS va CSP'ni nginx'da takrorlamang (ilova o'zi qo'yadi):

```nginx
limit_req_zone $binary_remote_addr zone=oak_login:10m rate=10r/m;
server {
  listen 443 ssl; server_name oak.uz;
  # ssl_certificate ...; ssl_protocols TLSv1.2 TLSv1.3;  (sertifikat www.oak.uz ni ham qamrasin)
  client_max_body_size 60m;
  # Ilova javoblarni siqmaydi: busiz JS (~340 KB) va /api/public/site (~660 KB) to'liq hajmda ketadi
  gzip on; gzip_proxied any; gzip_comp_level 5; gzip_min_length 1024; gzip_vary on;
  gzip_types application/json application/javascript text/javascript text/css image/svg+xml text/plain application/xml;
  location = /api/admin/auth/login { limit_req zone=oak_login burst=5 nodelay; proxy_pass http://127.0.0.1:3000; include oak_proxy; }
  location / { proxy_pass http://127.0.0.1:3000; include oak_proxy; }
}
# oak_proxy: proxy_set_header Host $host; proxy_set_header X-Forwarded-For $remote_addr; proxy_set_header X-Forwarded-Proto https;
server { listen 443 ssl; server_name www.oak.uz; return 301 https://oak.uz$request_uri; }
server { listen 80; server_name oak.uz www.oak.uz; return 301 https://oak.uz$request_uri; }
```

- HSTS `includeSubDomains` bilan: `*.oak.uz` da HTTP'da qolgan subdomen brauzerda ochilmaydi. Yangi subdomen faqat HTTPS bilan ochilsin.
- Kirish, parol va forma limitlari bazada saqlanadi. Ochiq o'qish limitlari xotirada, shuning uchun backend bitta jarayonda ishlasin (PM2 cluster emas).
- Joriy talablarga javob bermaydigan parol bilan kirgan foydalanuvchi parolni almashtirmaguncha panel ochilmaydi.

- `X-Forwarded-For` aynan `$remote_addr` bo'lsin (`$proxy_add_x_forwarded_for` emas): mijoz yozgan qiymat o'tmasin.
- `ADMIN_ALLOWED_IPS` ni yoqing: parol va kod sizib chiqsa ham panelni faqat ish tarmog'idan ochish mumkin bo'ladi.
- `TOTP_KEY` ni bering va bazadan alohida saqlang. Production'da har bir xodim birinchi kirishda ikki bosqichli tasdiqni yoqadi. Telefon va zaxira kodlar yo'qolsa, boshqa administrator "Foydalanuvchilar" bo'limida tiklaydi; yagona administrator uchun serverda: `npm run reset-2fa -- +998901234567`.
- Faqat 80 va 443 portlar ochiq bo'lsin; 3000 va 4000 tashqaridan yopiq.
- `backend/storage/` da baza va yuklangan fayllar: serverni alohida foydalanuvchi nomidan ishga tushiring, diskni shifrlang, zaxira nusxani shifrlangan holda boshqa joyda saqlang va tiklashni sinab ko'ring.
- Tashqi xizmatlar: ovozli o'qish sayt matnini server orqali Microsoft'ga yuboradi (o'chirish: `TTS_ENABLED=0`). Xarita va tashqi jadvallar tashrifchi bosgandagina yuklanadi. Shriftlar saytning o'zida.
- `npm audit` ni muntazam ishga tushiring, Next.js yangilanishlarini kuzating.

## Tuzilma

| Yo'l | Vazifasi |
|---|---|
| `src/lib/db.js` | SQLite ulanishi, sxema migratsiyalari |
| `src/lib/auth.js`, `roles.js` | Sessiyalar, rollar (admin, editor, operator) |
| `src/app/api/public/site` | Saytning butun kontenti (ETag bilan) |
| `src/app/api/contact`, `corruption` | Sayt formalari |
| `src/lib/archive.js` | Himoya e'lonlari, materiallar, reestrlar (saqlash, o'chirilganlar) |
| `src/lib/oak-source.js`, `scripts/mirror-oak.mjs` | Eski saytdan ko'chirish (faqat skript, sayt ishlatmaydi) |
| `src/app/api/elonlar`, `materiallar`, `ochiq-malumotlar`, `tts` | Himoya e'lonlari, materiallar, reestrlar, ovozli o'qish |
| `src/lib/mail.js`, `newsletter.js`, `src/app/api/obuna`, `api/admin/mail` | E-mail obuna: SMTP, obunachilar, yuborish navbati |
| `src/app/api/poll`, `src/lib/poll.js` | Saytga baho berish sörovnomasi (bosh sahifa; natijasi boshqaruv panelida) |
| `src/app/api/admin/*` | Admin API |
| `src/app/admin/*` | Admin panel sahifalari |
| `scripts/seed.mjs`, `seed-data/` | Boshlang'ich ma'lumotlar (saytga kirmaydi) |

`seed-data` ga yangi sahifa yoki ro'yxat qo'shilsa, `npm run seed` ni qayta ishga tushiring: faqat yangilari bazaga qo'shiladi, paneldagi o'zgarishlar va o'chirilgan yozuvlarga tegilmaydi.

Sayt tomonida bog'lanish nuqtasi: `src/data/remote.js`. Kontentning yagona manbasi baza: yangilik, matbuot va sahifa matnlari JS faylga kirmaydi. Backend javob bermasa, sayt "vaqtincha ishlamayapti" oynasini ko'rsatadi va o'zi qayta urinadi, shuning uchun backendni jarayon menejeri bilan avtomatik qayta ishga tushiring.
