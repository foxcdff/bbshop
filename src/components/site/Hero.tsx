
import { ArrowDown, ArrowUpRight, Armchair, Scissors, Sparkles, Star } from 'lucide-react';
import { useStore } from '../../store/AppStore';
import { formatWorkingHours } from '../../lib/format';
import { imagePath } from '../../data/images';

interface HeroProps {
  onBookClick: () => void;
}

const FEATURES = [
  { icon: Scissors, title: 'Опытные мастера', text: 'Стаж от 3 до 7 лет' },
  { icon: Sparkles, title: 'Качественная косметика', text: 'Премиальные бренды' },
  { icon: Armchair, title: 'Комфортная атмосфера', text: 'Кофе и любимая музыка' },
];

export function Hero({ onBookClick }: HeroProps) {
  const { settings } = useStore();

  return (
    <section className="hero" id="top">
      <div className="hero-media">
        <img
          src={imagePath('/images/hero.jpg')}
          alt="Интерьер премиального барбершопа с кожаными креслами и тёплым светом"
          fetchPriority="high"
        />
      </div>
      <div className="hero-shade" aria-hidden="true" />

      <div className="container hero-inner">
        <div className="hero-content">
          <div className="eyebrow eyebrow--light hero-eyebrow">
            <span className="eyebrow-line" aria-hidden="true" />
            Барбершоп в {settings.city}
          </div>

          <h1 className="hero-title">{settings.name}</h1>

          <p className="hero-tagline">{settings.tagline}</p>

          <p className="hero-text">
            Премиальный барбершоп, где классические техники встречаются с современным стилем.
            Стрижки, борода и королевское бритьё — без спешки и компромиссов.
          </p>

          <div className="hero-actions">
            <button type="button" className="btn btn-gold btn-lg" onClick={onBookClick}>
              Записаться онлайн
              <ArrowUpRight size={19} />
            </button>
            <a href="#services" className="btn btn-ghost-light btn-lg">
              Наши услуги
            </a>
          </div>

          <div className="hero-features">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <div className="hero-feature" key={title}>
                <span className="hero-feature-icon" aria-hidden="true">
                  <Icon size={19} strokeWidth={1.7} />
                </span>
                <span className="hero-feature-copy">
                  <strong>{title}</strong>
                  <span>{text}</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="container hero-bottom">
        <div className="hero-rating" aria-label="Рейтинг 4.9 из 5 на основе более 120 отзывов">
          <span className="hero-rating-value">4.9</span>
          <span className="hero-rating-copy">
            <span className="hero-stars" aria-hidden="true">
              {Array.from({ length: 5 }).map((_, index) => (
                <Star key={index} size={12} fill="currentColor" strokeWidth={0} />
              ))}
            </span>
            <span>120+ отзывов гостей</span>
          </span>
        </div>

        <a href="#about" className="hero-scroll" aria-label="Листайте вниз">
          <span>Листайте вниз</span>
          <ArrowDown size={15} />
        </a>

        <div className="hero-hours">
          <span className="hero-hours-label">Режим работы</span>
          <span>{formatWorkingHours(settings.workingHours)}</span>
        </div>
      </div>
    </section>
  );
}
