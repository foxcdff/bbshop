
import { Check } from 'lucide-react';
import { useStore } from '../../store/AppStore';
import { Reveal } from './Reveal';
import { imagePath } from '../../data/images';

const POINTS = [
  {
    number: '01',
    title: 'Индивидуальный подход',
    text: 'Учитываем форму лица, структуру волос и ваш образ жизни. Никаких шаблонных стрижек.',
  },
  {
    number: '02',
    title: 'Стерильность и безопасность',
    text: 'Одноразовые материалы, дезинфекция инструментов после каждого гостя и уход премиальной косметикой.',
  },
  {
    number: '03',
    title: 'Атмосфера, в которую возвращаются',
    text: 'Приватность, спокойный плейлист, кофе и сервис без лишнего пафоса. Здесь приятно проводить время.',
  },
];

export function About() {
  const { settings } = useStore();

  return (
    <section className="section section--dark about" id="about">
      <div className="container about-grid">
        <Reveal className="about-visual">
          <div className="about-image-main">
            <img
              src={imagePath('/images/about-main.jpg')}
              alt="Барбер за работой в светлом и стильном интерьере барбершопа"
              loading="lazy"
            />
          </div>
          <div className="about-image-detail">
            <img
              src={imagePath('/images/about-detail.jpg')}
              alt="Барбер делает аккуратную стрижку клиенту"
              loading="lazy"
            />
          </div>
          <div className="about-badge">
            <span className="about-badge-number">
              7<span>+</span>
            </span>
            <span className="about-badge-text">
              лет опыта
              <br />в барберинг-индустрии
            </span>
          </div>
        </Reveal>

        <Reveal className="about-copy" delay={120}>
          <div className="section-heading">
            <span className="eyebrow eyebrow--light">О барбершопе</span>
            <h2 className="section-title section-title--light">
              Больше, чем стрижка.
              <br />
              <em>Ваш персональный ритуал.</em>
            </h2>
          </div>

          <p className="about-lead">
            «{settings.name}» — пространство для мужчин, которые ценят качество, время и внимание к деталям.
            Мы соединили классическую школу барберинга с современной эстетикой и сервисом уровня premium.
          </p>
          <p className="about-text">
            Каждый визит начинается с короткой консультации: мастер узнаёт ваши привычки, предлагает форму
            и объясняет, как поддерживать её дома. А онлайн-запись занимает меньше минуты.
          </p>

          <div className="about-points">
            {POINTS.map((point) => (
              <div className="about-point" key={point.number}>
                <span className="about-point-number">{point.number}</span>
                <div>
                  <h3>{point.title}</h3>
                  <p>{point.text}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="about-stats">
            <div className="about-stat">
              <span className="about-stat-icon">
                <Check size={15} />
              </span>
              <span>
                <strong>1 500+</strong>
                <small>довольных гостей</small>
              </span>
            </div>
            <div className="about-stat">
              <span className="about-stat-icon">
                <Check size={15} />
              </span>
              <span>
                <strong>4.9 из 5</strong>
                <small>средняя оценка</small>
              </span>
            </div>
            <div className="about-stat">
              <span className="about-stat-icon">
                <Check size={15} />
              </span>
              <span>
                <strong>7 дней</strong>
                <small>работаем без выходных</small>
              </span>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
