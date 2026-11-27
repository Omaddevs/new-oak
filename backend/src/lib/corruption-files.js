// Korrupsiya xabariga biriktirilgan dalillar: turi fayl boshidagi baytlardan aniqlanadi (kengaytmaga ishonilmaydi),
// rasmlardagi GPS-joylashuv, qurilma, muallif va vaqt ma'lumotlari (EXIF/XMP/IPTC) olib tashlanadi.
// SVG, HTML va bajariladigan fayllar qabul qilinmaydi.

const ascii = (b, from, to) => b.subarray(from, to).toString('latin1');

const OFFICE = {
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  doc: 'application/msword',
  xls: 'application/vnd.ms-excel',
};

/** { ext, mime, kind } yoki null */
export function detectEvidence(buf, filename) {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return { ext: 'jpg', mime: 'image/jpeg', kind: 'image' };
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return { ext: 'png', mime: 'image/png', kind: 'image' };
  if (ascii(buf, 0, 4) === 'RIFF' && ascii(buf, 8, 12) === 'WEBP') return { ext: 'webp', mime: 'image/webp', kind: 'image' };
  if (ascii(buf, 0, 4) === 'RIFF' && ascii(buf, 8, 12) === 'WAVE') return { ext: 'wav', mime: 'audio/wav', kind: 'audio' };
  if (ascii(buf, 0, 5) === '%PDF-') return { ext: 'pdf', mime: 'application/pdf', kind: 'document' };
  if (ascii(buf, 0, 4) === 'OggS') return { ext: 'ogg', mime: 'audio/ogg', kind: 'audio' };
  if (ascii(buf, 4, 8) === 'ftyp') {
    const brand = ascii(buf, 8, 12);
    if (['heic', 'heix', 'heim', 'heis', 'hevc', 'hevx', 'mif1', 'msf1'].includes(brand)) return { ext: 'heic', mime: 'image/heic', kind: 'image' };
    if (['M4A ', 'M4B '].includes(brand)) return { ext: 'm4a', mime: 'audio/mp4', kind: 'audio' };
    if (brand === 'qt  ') return { ext: 'mov', mime: 'video/quicktime', kind: 'video' };
    return { ext: 'mp4', mime: 'video/mp4', kind: 'video' };
  }
  if (ascii(buf, 0, 3) === 'ID3' || (buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0)) return { ext: 'mp3', mime: 'audio/mpeg', kind: 'audio' };
  const ext = String(filename).split('.').pop().toLowerCase();
  const zip = buf.subarray(0, 4).equals(Buffer.from([0x50, 0x4b, 0x03, 0x04]));
  const ole = buf.subarray(0, 4).equals(Buffer.from([0xd0, 0xcf, 0x11, 0xe0]));
  if ((zip && ['docx', 'xlsx'].includes(ext)) || (ole && ['doc', 'xls'].includes(ext))) return { ext, mime: OFFICE[ext], kind: 'document' };
  return null;
}

/* ---------- JPEG: APP1 (EXIF, XMP), APP13 (IPTC), izohlar olib tashlanadi. Faqat burilish (orientation) saqlanadi ---------- */
function jpegOrientation(exif) {
  // exif: "Exif\0\0" dan keyingi TIFF bloki
  if (exif.length < 8) return 0;
  const le = ascii(exif, 0, 2) === 'II';
  const u16 = (o) => (le ? exif.readUInt16LE(o) : exif.readUInt16BE(o));
  const u32 = (o) => (le ? exif.readUInt32LE(o) : exif.readUInt32BE(o));
  try {
    const ifd = u32(4);
    const n = u16(ifd);
    for (let i = 0; i < n; i += 1) {
      const e = ifd + 2 + i * 12;
      if (u16(e) === 0x0112) {
        const v = u16(e + 8);
        return v >= 1 && v <= 8 ? v : 0;
      }
    }
  } catch { /* buzilgan EXIF: burilishsiz */ }
  return 0;
}

function orientationSegment(o) {
  // Minimal EXIF: bitta yozuv — Orientation. Boshqa hech narsa (GPS, qurilma, sana) yo'q
  const tiff = Buffer.alloc(26);
  tiff.write('II', 0, 'latin1');
  tiff.writeUInt16LE(42, 2);
  tiff.writeUInt32LE(8, 4);
  tiff.writeUInt16LE(1, 8);
  tiff.writeUInt16LE(0x0112, 10);
  tiff.writeUInt16LE(3, 12);
  tiff.writeUInt32LE(1, 14);
  tiff.writeUInt16LE(o, 18);
  tiff.writeUInt32LE(0, 22);
  const body = Buffer.concat([Buffer.from('Exif\0\0', 'latin1'), tiff]);
  const head = Buffer.from([0xff, 0xe1, 0, 0]);
  head.writeUInt16BE(body.length + 2, 2);
  return Buffer.concat([head, body]);
}

function stripJpeg(buf) {
  const out = [buf.subarray(0, 2)];
  let orientation = 0;
  let i = 2;
  while (i + 4 <= buf.length) {
    if (buf[i] !== 0xff) return null;
    const marker = buf[i + 1];
    if (marker === 0xff) { i += 1; continue; } // to'ldiruvchi bayt
    if (marker === 0xda) { // SOS: rasm ma'lumoti boshlandi, qolgani o'zgarmaydi
      if (orientation > 1) out.splice(1, 0, orientationSegment(orientation));
      out.push(buf.subarray(i));
      return Buffer.concat(out);
    }
    if (marker === 0xd8 || (marker >= 0xd0 && marker <= 0xd7) || marker === 0x01) { out.push(buf.subarray(i, i + 2)); i += 2; continue; }
    const len = buf.readUInt16BE(i + 2);
    const seg = buf.subarray(i, i + 2 + len);
    if (seg.length < 2 + len) return null;
    const isApp = marker >= 0xe0 && marker <= 0xef;
    // Saqlanadi: APP0 (JFIF), APP2 (ICC rang profili), APP14 (Adobe — CMYK uchun zarur). Qolgan APPn va COM — yo'q
    const keep = !(isApp || marker === 0xfe) || marker === 0xe0 || marker === 0xee || (marker === 0xe2 && ascii(seg, 4, 16) === 'ICC_PROFILE\0');
    if (marker === 0xe1 && ascii(seg, 4, 10) === 'Exif\0\0') orientation = jpegOrientation(seg.subarray(10)) || orientation;
    if (keep) out.push(seg);
    i += 2 + len;
  }
  return null;
}

/* ---------- PNG: matnli bloklar, EXIF va vaqt olib tashlanadi ---------- */
const PNG_DROP = new Set(['tEXt', 'zTXt', 'iTXt', 'eXIf', 'tIME']);
function stripPng(buf) {
  const out = [buf.subarray(0, 8)];
  let i = 8;
  while (i + 12 <= buf.length) {
    const len = buf.readUInt32BE(i);
    const type = ascii(buf, i + 4, i + 8);
    const end = i + 12 + len;
    if (end > buf.length) return null;
    if (!PNG_DROP.has(type)) out.push(buf.subarray(i, end));
    i = end;
    if (type === 'IEND') return Buffer.concat(out);
  }
  return null;
}

/* ---------- WEBP: EXIF va XMP bloklari, VP8X dagi belgilar ham ---------- */
function stripWebp(buf) {
  const chunks = [];
  let i = 12;
  while (i + 8 <= buf.length) {
    const type = ascii(buf, i, i + 4);
    const len = buf.readUInt32LE(i + 4);
    const end = i + 8 + len + (len % 2);
    if (i + 8 + len > buf.length) return null;
    if (type !== 'EXIF' && type !== 'XMP ') {
      let chunk = Buffer.from(buf.subarray(i, Math.min(end, buf.length)));
      if (type === 'VP8X') chunk[8] &= ~0x0c; // EXIF (0x08) va XMP (0x04) belgilari
      chunks.push(chunk);
    }
    i = end;
  }
  const body = Buffer.concat(chunks);
  const head = Buffer.from(buf.subarray(0, 12));
  head.writeUInt32LE(body.length + 4, 4);
  return Buffer.concat([head, body]);
}

/** { buf, cleaned }: tozalab bo'lmasa (buzilgan fayl) asl nusxa qoladi, cleaned=false */
export function stripMetadata(buf, type) {
  try {
    const fn = { jpg: stripJpeg, png: stripPng, webp: stripWebp }[type.ext];
    if (!fn) return { buf, cleaned: false };
    const out = fn(buf);
    return out ? { buf: out, cleaned: true } : { buf, cleaned: false };
  } catch {
    return { buf, cleaned: false };
  }
}

/** Fayl nomidan yo'l va boshqaruv belgilari olib tashlanadi */
export function safeFileName(name, ext) {
  const base = String(name ?? '').split(/[\\/]/).pop().replace(/[\u0000-\u001f\u007f<>:"|?*]/g, '').trim().slice(0, 120);
  const stem = base.replace(/\.[^.]*$/, '') || 'dalil';
  return `${stem}.${ext}`;
}
