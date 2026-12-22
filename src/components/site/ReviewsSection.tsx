import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Quote, Star } from 'lucide-react';
import { REVIEWS } from '../../data/content';
import { initials } from '../../lib/format';
import { Reveal } from './Reveal';

export function ReviewsSection() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const updateArrows = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    setCanPrev(track.scrollLeft > 8);
    setCanNext(track.scrollLeft + track.clientWidth < track.scrollWidth - 8);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    updateArrows();
    track.addEventListener('scroll', updateArrows, { passive: true });
    const timer = window.setTimeout(updateArrows, 200);
    let observer: ResizeObserver | null = null;
    if ('ResizeObserver' in window) {
      observer = new ResizeObserver(updateArrows);
      observer.observe(track);
    }
    return () => {
      window.clearTimeout(timer);
      track.removeEventListener('scroll', updateArrows);
      observer?.disconnect();
    };
  }, [updateArrows]);

  const scrollByCard = (direction: 1 | -1) => {
    const track = trackRef.current;
    if (!track) return;
    const card = track.querySelector<HTMLElement>('.review-card');
    if (!card) return;
    const styles = window.getComputedStyle(track);
    const gap = Number.parseFloat(styles.columnGap || styles.gap || '24') || 24;
    track.scrollBy({ left: direction * (card.offsetWidth + gap), behavior: 'smooth' });
  };

  return (
    <section className="section section--light reviews" id="reviews">
      <div className="container">
        <Reveal>
          <div className="reviews-top">
            <div className="section-heading">
              <span className="eyebrow">Отзывы</span>
              <h2 className="section-title">Нам доверяют свой стиль</h2>
            </div>

            <div className="reviews-rating" aria-label="Средняя оценка 4.9 из 5">
              <div className="reviews-rating-score">
                <strong>4.9</strong>
                <span>/ 5</span>
              </div>
              <div className="reviews-rating-copy">
                <span className="reviews-stars" aria-hidden="true">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Star key={index} size={15} fill="currentColor" strokeWidth={0} />
                  ))}
                </span>
                <span>Средняя оценка гостей</span>
                <small>на основе 120+ отзывов</small>
              </div>
            </div>
          </div>
        </Reveal>

        <Reveal delay={100}>
          <div className="reviews-carousel">
            <div className="reviews-track" ref={trackRef} tabIndex={0} aria-label="Отзывы клиентов">
              {REVIEWS.map((review, index) => (
                <article className="review-card" key={review.id}>
                  <div className="review-card-top">
                    <span className="review-stars" aria-label={`Оценка ${review.rating} из 5`}>
                      {Array.from({ length: review.rating }).map((_, starIndex) => (
                        <Star key={starIndex} size={14} fill="currentColor" strokeWidth={0} />
                      ))}
                    </span>
                    <Quote size={28} strokeWidth={1.2} className="review-quote" aria-hidden="true" />
                  </div>
                  <p className="review-text">{review.text}</p>
                  <footer className="review-author">
                    <span className={`review-avatar review-avatar--${(index % 4) + 1}`} aria-hidden="true">
                      {initials(review.name)}
                    </span>
                    <span className="review-author-copy">
                      <strong>{review.name}</strong>
                      <span>
                        {review.service} · {review.date}
                      </span>
                    </span>
                  </footer>
                </article>
              ))}
            </div>
          </div>

          <div className="reviews-controls">
            <span className="reviews-note">Демонстрационные отзывы · листайте, чтобы увидеть больше</span>
            <div className="reviews-arrows">
              <button
                type="button"
                className="reviews-arrow"
                onClick={() => scrollByCard(-1)}
                disabled={!canPrev}
                aria-label="Предыдущие отзывы"
              >
                <ArrowLeft size={18} />
              </button>
              <button
                type="button"
                className="reviews-arrow"
                onClick={() => scrollByCard(1)}
                disabled={!canNext}
                aria-label="Следующие отзывы"
              >
                <ArrowRight size={18} />
              </button>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
