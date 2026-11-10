import { useState } from 'react';
import Icon from './Icon';
import { formatCount, t } from '../i18n';

export { formatCount };

/** Ko'rishlar va layklar soni. Backend ishlamasa (son yo'q) ko'rinmaydi */
export default function NewsStats({ views, likes, itemClass }) {
  return (
    <>
      {views != null && (
        <span className={itemClass} title={t('news.views', { n: views })}><Icon name="eye" />{formatCount(views)}</span>
      )}
      {likes != null && (
        <span className={itemClass} title={t('news.likes', { n: likes })}><Icon name="like" />{formatCount(likes)}</span>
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
      aria-label={t('news.likeAria', { n: likes ?? 0 })}
    >
      <Icon name="like" />
      {label && <span>{label}</span>}
      <b>{formatCount(likes ?? 0)}</b>
    </button>
  );
}
