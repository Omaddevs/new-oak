import SmartLink from './SmartLink';
import { isRoute, localHref } from '../lib/oakLinks';

// Faqat xavfsiz manzillar havola bo'ladi (admin paneldan kiritilgan matn uchun ham)
const SAFE_URL = /^(https?:\/\/|mailto:|tel:|\/(?![/\\])|#)/i;

// Fayl nomida qavs bo'lishi mumkin: [matn](/oak-fayl/1(1).pdf)
const SPLIT = /(\*\*[^*]+\*\*|\[[^\]]+\]\((?:[^()\s]|\([^()\s]*\))+\))/g;
const LINK = /^\[([^\]]+)\]\(((?:[^()\s]|\([^()\s]*\))+)\)$/;

/** Oddiy inline belgilash: **qalin** va [matn](havola) */
export default function RichText({ text }) {
  const parts = String(text).split(SPLIT);
  return parts.map((p, i) => {
    if (p.startsWith('**') && p.endsWith('**') && p.length > 4) return <b key={i}>{p.slice(2, -2)}</b>;
    const link = p.match(LINK);
    if (!link) return p;
    if (!SAFE_URL.test(link[2])) return link[1];
    const to = localHref(link[2]);
    const external = !isRoute(to) && !/^(mailto:|tel:|#)/i.test(to);
    return (
      <SmartLink key={i} href={link[2]} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
        {link[1]}
      </SmartLink>
    );
  });
}
