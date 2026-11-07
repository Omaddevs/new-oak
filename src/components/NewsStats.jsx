import { useState } from 'react';
import Icon from './Icon';

/** 950 → "950", 1250 → "1,3 ming", 2400000 → "2,4 mln" */
export function formatCount(n) {
  if (n < 1000) return String(n);
  const [value, unit] = n < 1e6 ? [n / 1e3, 'ming'] : [n / 1e6, 'mln'];
  return `${value.toFixed(1).replace(/\.0$/, '').replace('.', ',')} ${unit}`;
}

/** Ko'rishlar va layklar soni. Backend ishlamasa (son yo'q) ko'rinmaydi */
export default function NewsStats({ views, likes, itemClass }) {
  return (
    <>
      {views != null && (
        <span className={itemClass} title={`Ko‘rishlar: ${views}`}><Icon name="eye" />{formatCount(views)}</span>
      )}
      {likes != null && (
        <span className={itemClass} title={`Yoqtirishlar: ${likes}`}><Icon name="like" />{formatCount(likes)}</span>
      )}
    </>
  );
}

export function LikeButton({ likes, liked, disabled, onToggle, label }) {
  const [pop, setPop] = useState(false);
  const click = () => {
    if (!liked) setPop(true);
    onToggle();
  };
  return (
    <button
      type="button"
      className={`nlike${liked ? ' is-liked' : ''}${pop ? ' is-pop' : ''}`}
      onClick={click}
      onAnimationEnd={() => setPop(false)}
      disabled={disabled}
      aria-pressed={Boolean(liked)}
      aria-label={`Yoqdi. Jami: ${likes ?? 0}`}
    >
      <Icon name="like" />
      {label && <span>{label}</span>}
      <b>{formatCount(likes ?? 0)}</b>
    </button>
  );
}
