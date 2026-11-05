/** "2026-10-31" -> "31.10.2026" */
export const isoToDot = (iso) => {
  const m = String(iso ?? '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m ? `${m[3]}.${m[2]}.${m[1]}` : String(iso ?? '');
};

/** "31.10.2026" -> "2026-10-31" */
export const dotToIso = (dot) => {
  const m = String(dot ?? '').match(/^(\d{2})\.(\d{2})\.(\d{4})$/);
  return m ? `${m[3]}-${m[2]}-${m[1]}` : String(dot ?? '');
};
