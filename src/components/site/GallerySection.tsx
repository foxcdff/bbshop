import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, X, ZoomIn } from 'lucide-react';
import { GALLERY_ITEMS } from '../../data/content';
import { imagePath } from '../../data/images';
import { lockBodyScroll } from '../../lib/scrollLock';
import { Reveal } from './Reveal';

export function GallerySection() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const total = GALLERY_ITEMS.length;

  const close = useCallback(() => setActiveIndex(null), []);
  const goPrev = useCallback(() => {
    setActiveIndex((index) => (index === null ? null : (index - 1 + total) % total));
  }, [total]);
  const goNext = useCallback(() => {
    setActiveIndex((index) => (index === null ? null : (index + 1) % total));
  }, [total]);

  useEffect(() => {
    if (activeIndex === null) return;
    const release = lockBodyScroll();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
      else if (event.key === 'ArrowLeft') goPrev();
      else if (event.key === 'ArrowRight') goNext();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      release();
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeIndex, close, goPrev, goNext]);

  const activeItem = activeIndex !== null ? GALLERY_ITEMS[activeIndex] : null;

  return (
    <section className="section section--dark gallery" id="gallery">
      <div className="container">
        <Reveal>
          <div className="section-heading-row section-heading-row--dark">
            <div className="section-heading">
              <span className="eyebrow eyebrow--light">Галерея</span>
              <h2 className="section-title section-title--light">
                Атмосфера и результат
              </h2>
            </div>
            <p className="section-heading-note section-heading-note--light">
              Интерьер, процесс и детали, из которых складывается впечатление. Нажмите на фотографию,
              чтобы рассмотреть её крупнее.
            </p>
          </div>
        </Reveal>

        <div className="gallery-grid">
          {GALLERY_ITEMS.map((item, index) => (
            <Reveal key={item.src} delay={(index % 4) * 70} className={`gallery-reveal ${item.className}`}>
              <button
                type="button"
                className="gallery-item"
                onClick={() => setActiveIndex(index)}
                aria-label={`Открыть фотографию: ${item.title}`}
              >
                <img src={imagePath(item.src)} alt={item.alt} loading="lazy" />
                <span className="gallery-overlay">
                  <span className="gallery-category">{item.category}</span>
                  <span className="gallery-title">{item.title}</span>
                </span>
                <span className="gallery-zoom" aria-hidden="true">
                  <ZoomIn size={18} />
                </span>
              </button>
            </Reveal>
          ))}
        </div>
      </div>

      {activeItem &&
        activeIndex !== null &&
        createPortal(
          <div
            className="lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={`Просмотр фотографии: ${activeItem.title}`}
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) close();
            }}
          >
            <button type="button" className="lightbox-close" onClick={close} aria-label="Закрыть просмотр" autoFocus>
              <X size={22} />
            </button>
            <button type="button" className="lightbox-nav lightbox-nav--prev" onClick={goPrev} aria-label="Предыдущее фото">
              <ChevronLeft size={26} />
            </button>

            <figure className="lightbox-figure">
              <div className="lightbox-image-wrap">
                <img key={activeItem.src} src={imagePath(activeItem.src)} alt={activeItem.alt} />
              </div>
              <figcaption>
                <div>
                  <span className="lightbox-category">{activeItem.category}</span>
                  <strong>{activeItem.title}</strong>
                </div>
                <span className="lightbox-counter">
                  {String(activeIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
                </span>
              </figcaption>
            </figure>

            <button type="button" className="lightbox-nav lightbox-nav--next" onClick={goNext} aria-label="Следующее фото">
              <ChevronRight size={26} />
            </button>
          </div>,
          document.body,
        )}
    </section>
  );
}
