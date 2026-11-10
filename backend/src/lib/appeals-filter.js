import { likeTerm } from './http';

const STATUSES = ['new', 'in_progress', 'done', 'rejected'];

/** Ro'yxat va CSV eksporti uchun bir xil filtr */
export function appealsFilter(sp) {
  const where = [];
  const args = [];
  if (['contact', 'corruption', 'chat'].includes(sp.get('kind'))) { where.push('kind = ?'); args.push(sp.get('kind')); }
  if (STATUSES.includes(sp.get('status'))) { where.push('status = ?'); args.push(sp.get('status')); }
  if (sp.get('q')) {
    const t = likeTerm(sp.get('q'));
    where.push("(name LIKE ? ESCAPE '\\' OR email LIKE ? ESCAPE '\\' OR phone LIKE ? ESCAPE '\\' OR subject LIKE ? ESCAPE '\\' OR message LIKE ? ESCAPE '\\')");
    args.push(t, t, t, t, t);
  }
  return { clause: where.length ? `WHERE ${where.join(' AND ')}` : '', args };
}
