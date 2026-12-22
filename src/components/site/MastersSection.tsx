
import { ArrowUpRight } from 'lucide-react';
import { useStore } from '../../store/AppStore';
import { formatExperience } from '../../lib/date';
import { Reveal } from './Reveal';
import { imagePath } from '../../data/images';

interface MastersSectionProps {
  onBookMaster: (masterId: string) => void;
}

export function MastersSection({ onBookMaster }: MastersSectionProps) {
  const { masters } = useStore();
  const availableMasters = masters.filter((master) => master.onlineEnabled);

  return (
    <section className="section section--dark masters" id="masters">
      <div className="container">
        <Reveal>
          <div className="section-heading-row section-heading-row--dark">
            <div className="section-heading">
              <span className="eyebrow eyebrow--light">Наша команда</span>
              <h2 className="section-title section-title--light">
                Мастера своего дела
              </h2>
            </div>
            <p className="section-heading-note section-heading-note--light">
              Каждый барбер проходит внутреннюю аттестацию, любит свою профессию и умеет слышать гостя.
              Выбирайте мастера — или доверьтесь нашему совету.
            </p>
          </div>
        </Reveal>

        {availableMasters.length === 0 ? (
          <div className="site-empty site-empty--dark">
            <h3>Мастера временно недоступны для онлайн-записи</h3>
            <p>Позвоните нам — администратор подберёт ближайшее свободное время.</p>
          </div>
        ) : (
          <div className="masters-grid">
            {availableMasters.map((master, index) => (
              <Reveal key={master.id} delay={index * 90}>
                <article className="master-card">
                  <div className="master-photo">
                    <img
                      src={imagePath(master.photo)}
                      alt={`${master.name} — ${master.role.toLowerCase()}`}
                      loading="lazy"
                    />
                    <div className="master-photo-shade" aria-hidden="true" />
                    <span className="master-exp">{formatExperience(master.experience)}</span>
                    <span className="master-number" aria-hidden="true">
                      0{index + 1}
                    </span>
                  </div>
                  <div className="master-info">
                    <div className="master-head">
                      <h3 className="master-name">{master.name}</h3>
                      <span className="master-role">{master.role}</span>
                    </div>
                    <p className="master-bio">{master.bio}</p>
                    <div className="master-tags">
                      {master.specialties.map((specialty) => (
                        <span className="master-tag" key={specialty}>
                          {specialty}
                        </span>
                      ))}
                    </div>
                    <button
                      type="button"
                      className="master-book"
                      onClick={() => onBookMaster(master.id)}
                      aria-label={`Записаться к мастеру ${master.name}`}
                    >
                      Записаться к мастеру
                      <ArrowUpRight size={17} />
                    </button>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
