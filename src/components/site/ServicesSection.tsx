import { ArrowUpRight, Clock } from 'lucide-react';
import { useStore } from '../../store/AppStore';
import { formatDurationLabel } from '../../lib/date';
import { formatPrice } from '../../lib/format';
import { Reveal } from './Reveal';
import { imagePath } from '../../data/images';

interface ServicesSectionProps {
  onBookService: (serviceId: string) => void;
}

export function ServicesSection({ onBookService }: ServicesSectionProps) {
  const { services } = useStore();
  const activeServices = services.filter((service) => service.isActive);

  return (
    <section className="section section--light services" id="services">
      <div className="container">
        <Reveal>
          <div className="section-heading-row">
            <div className="section-heading">
              <span className="eyebrow">Прайс-лист</span>
              <h2 className="section-title">Услуги и цены</h2>
            </div>
            <p className="section-heading-note">
              От аккуратной стрижки до полного преображения. Выберите услугу — а мы подберём мастера
              и удобное время.
            </p>
          </div>
        </Reveal>

        {activeServices.length === 0 ? (
          <div className="site-empty">
            <h3>Услуги скоро появятся</h3>
            <p>Администратор уже обновляет прайс-лист. Позвоните нам, и мы подберём подходящую процедуру.</p>
          </div>
        ) : (
          <div className="services-grid">
            {activeServices.map((service, index) => (
              <Reveal key={service.id} delay={(index % 4) * 70} className="service-reveal">
                <article className="service-card">
                  <div className="service-media">
                    <img src={imagePath(service.image)} alt={service.name} loading="lazy" />
                    <div className="service-media-shade" aria-hidden="true" />
                    <span className="service-index">{String(index + 1).padStart(2, '0')}</span>
                    {service.badge && <span className="service-badge">{service.badge}</span>}
                  </div>
                  <div className="service-body">
                    <div className="service-meta">
                      <span className="service-category">{service.category}</span>
                      <span className="service-duration">
                        <Clock size={13} strokeWidth={1.8} />
                        {formatDurationLabel(service.duration)}
                      </span>
                    </div>
                    <h3 className="service-name">{service.name}</h3>
                    <p className="service-desc">{service.description}</p>
                    <div className="service-footer">
                      <span className="service-price">{formatPrice(service.price)}</span>
                      <button
                        type="button"
                        className="service-book"
                        onClick={() => onBookService(service.id)}
                        aria-label={`Записаться на услугу «${service.name}»`}
                      >
                        Записаться
                        <ArrowUpRight size={16} />
                      </button>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        )}

        <p className="services-note">
          <span aria-hidden="true">✦</span>
          Цены указаны в тенге и носят демонстрационный характер. Стоимость зависит от сложности работы
          и подтверждается мастером перед началом услуги.
        </p>
      </div>
    </section>
  );
}
