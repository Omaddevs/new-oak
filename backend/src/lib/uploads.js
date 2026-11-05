// Fayl yuklash: turi kengaytmadan emas, fayl boshidagi baytlardan aniqlanadi.
// SVG va HTML ruxsat etilmagan — ular brauzerda skript ishga tushirishi mumkin.

export const MAX_UPLOAD = 50 * 1024 * 1024; // 50 MB

const TYPES = [
  { ext: 'jpg', mime: 'image/jpeg', kind: 'image', test: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { ext: 'png', mime: 'image/png', kind: 'image', test: (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
  { ext: 'gif', mime: 'image/gif', kind: 'image', test: (b) => b.subarray(0, 4).toString('latin1') === 'GIF8' },
  { ext: 'webp', mime: 'image/webp', kind: 'image', test: (b) => b.subarray(0, 4).toString('latin1') === 'RIFF' && b.subarray(8, 12).toString('latin1') === 'WEBP' },
  { ext: 'pdf', mime: 'application/pdf', kind: 'document', test: (b) => b.subarray(0, 5).toString('latin1') === '%PDF-' },
  { ext: 'mp4', mime: 'video/mp4', kind: 'video', test: (b) => b.subarray(4, 8).toString('latin1') === 'ftyp' },
  { ext: 'mp3', mime: 'audio/mpeg', kind: 'audio', test: (b) => b.subarray(0, 3).toString('latin1') === 'ID3' || (b[0] === 0xff && (b[1] & 0xe0) === 0xe0) },
];

// Office fayllari tashqi ko'rinishi bir xil (zip / OLE): kengaytma qo'shimcha hisobga olinadi
const OFFICE = {
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  doc: 'application/msword',
  xls: 'application/vnd.ms-excel',
  ppt: 'application/vnd.ms-powerpoint',
};

export function detectType(buf, filename) {
  const hit = TYPES.find((t) => t.test(buf));
  if (hit) return hit;
  const ext = String(filename).split('.').pop().toLowerCase();
  const zip = buf.subarray(0, 4).equals(Buffer.from([0x50, 0x4b, 0x03, 0x04]));
  const ole = buf.subarray(0, 4).equals(Buffer.from([0xd0, 0xcf, 0x11, 0xe0]));
  if ((zip && ['docx', 'xlsx', 'pptx'].includes(ext)) || (ole && ['doc', 'xls', 'ppt'].includes(ext))) {
    return { ext, mime: OFFICE[ext], kind: 'document' };
  }
  return null;
}

export const STORED_NAME = /^[a-z0-9]{8,64}\.[a-z0-9]{2,5}$/;
export const publicUrl = (stored) => `/uploads/${stored}`;
