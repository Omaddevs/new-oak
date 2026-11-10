import { useEffect } from 'react';
import Icon from './Icon';
import { t } from '../i18n';

/** Rasmni to'liq ekranda ko'rish */
export default function Lightbox({ images, index, onClose, onMove }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onMove(1);
      if (e.key === 'ArrowLeft') onMove(-1);
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose, onMove]);

  return (
    <div className="nlbox" role="dialog" aria-modal="true" aria-label={t('lightbox.label')} onClick={onClose}>
      <img src={images[index]} alt="" onClick={(e) => e.stopPropagation()} />
      <button type="button" className="nlbox__close" onClick={onClose} aria-label={t('close')}><Icon name="close" /></button>
      {images.length > 1 && (
        <>
          <button type="button" className="nlbox__nav nlbox__nav--prev" onClick={(e) => { e.stopPropagation(); onMove(-1); }} aria-label={t('prev')}>
            <Icon name="chevronR" className="flip" />
          </button>
          <button type="button" className="nlbox__nav nlbox__nav--next" onClick={(e) => { e.stopPropagation(); onMove(1); }} aria-label={t('next')}>
            <Icon name="chevronR" />
          </button>
          <span className="nlbox__count">{index + 1} / {images.length}</span>
        </>
      )}
    </div>
  );
}
