import { ArrowUpRight, Clock, ExternalLink, MapPin, Phone } from 'lucide-react';
import { useStore } from '../../store/AppStore';
import { instagramHref, instagramLabel, phoneHref, whatsappHref, workingHoursRows } from '../../lib/format';
import { InstagramIcon, WhatsAppIcon } from '../ui/BrandIcons';
import { Reveal } from './Reveal';

interface ContactsSectionProps {
  onBookClick: () => void;
}

export function ContactsSection({ onBookClick }: ContactsSectionProps) {
  const { settings } = useStore();
  const hours = workingHoursRows(settings.workingHours);
  const fullAddress = `${settings.city}, ${settings.address}`;
  const mapLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullAddress)}`;

  return (
    <section className="section section--dark contacts" id="contacts">
      <div className="container">
        <Reveal>
          <div className="section-heading-row section-heading-row--dark">
            <div className="section-heading">
              <span className="eyebrow eyebrow--light">Контакты</span>
              <h2 className="section-title section-title--light">
                Ждём вас в {settings.city === 'Астана' ? 'Астане' : settings.city}
              </h2>
            </div>
            <p className="section-heading-note section-heading-note--light">
              Удобное расположение в центре города, парковка рядом и атмосфера, в которую хочется
              возвращаться. Свяжитесь с нами любым удобным способом.
            </p>
          </div>
        </Reveal>

        <div className="contacts-grid">
          <Reveal className="contacts-info">
            <div className="contact-cards">
              <div className="contact-card">
                <span className="contact-card-icon" aria-hidden="true">
                  <MapPin size={20} />
                </span>
                <div>
                  <span className="contact-label">Адрес</span>
                  <strong>{fullAddress}</strong>
                  <p>Демонстрационный адрес · 2 этаж</p>
                </div>
              </div>

              <div className="contact-card">
                <span className="contact-card-icon" aria-hidden="true">
                  <Phone size={20} />
                </span>
                <div>
                  <span className="contact-label">Телефон</span>
                  <strong>
                    <a href={phoneHref(settings.phone)}>{settings.phone}</a>
                  </strong>
                  <p>Звоните в рабочие часы барбершопа</p>
                </div>
              </div>
            </div>

            <div className="contact-hours">
              <div className="contact-hours-head">
                <span className="contact-card-icon" aria-hidden="true">
                  <Clock size={20} />
                </span>
                <div>
                  <span className="contact-label">График работы</span>
                  <strong>Работаем без выходных</strong>
                </div>
              </div>
              <ul className="contact-hours-list">
                {hours.map((row) => (
                  <li key={row.days}>
                    <span>{row.days}</span>
                    <i aria-hidden="true" />
                    <strong>{row.time}</strong>
                  </li>
                ))}
              </ul>
            </div>

            <div className="contacts-actions">
              <a
                className="btn btn-whatsapp"
                href={whatsappHref(settings.whatsapp)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <WhatsAppIcon size={19} />
                Написать в WhatsApp
              </a>
              <a
                className="btn btn-ghost-light"
                href={instagramHref(settings.instagram)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <InstagramIcon size={18} />
                {instagramLabel(settings.instagram)}
              </a>
              <button type="button" className="btn btn-gold" onClick={onBookClick}>
                Записаться онлайн
                <ArrowUpRight size={17} />
              </button>
            </div>
          </Reveal>

          <Reveal className="contacts-map-wrap" delay={120}>
            <div className="contacts-map">
              <svg
                className="map-svg"
                viewBox="0 0 640 500"
                preserveAspectRatio="xMidYMid slice"
                role="img"
                aria-label={`Стилизованная карта: ${settings.name}, ${fullAddress}`}
              >
                <defs>
                  <pattern id="map-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                    <path d="M40 0H0V40" fill="none" stroke="#ffffff" strokeOpacity="0.028" />
                  </pattern>
                </defs>

                <rect width="640" height="500" fill="#131518" />
                <rect width="640" height="500" fill="url(#map-grid)" />

                {/* Кварталы */}
                <g fill="#1a1d21" stroke="#24282d" strokeWidth="1">
                  <path d="M28 52 L186 34 L206 142 L50 172 Z" />
                  <path d="M224 30 L318 22 L302 140 L222 148 Z" />
                  <path d="M342 22 L436 26 L444 122 L324 132 Z" />
                  <path d="M470 30 L610 44 L606 170 L482 152 Z" />
                  <path d="M38 190 L190 160 L214 222 L48 236 Z" />
                  <path d="M230 166 L302 158 L298 226 L224 230 Z" />
                  <path d="M458 168 L624 190 L618 244 L452 232 Z" />
                  <path d="M488 262 L626 268 L618 326 L498 318 Z" />
                  <path d="M40 258 L168 248 L184 322 L42 336 Z" />
                  <path d="M204 250 L300 246 L294 328 L194 324 Z" />
                  <path d="M44 360 L168 348 L190 448 L62 462 Z" />
                  <path d="M208 350 L292 340 L300 428 L220 444 Z" />
                  <path d="M358 404 L436 398 L448 466 L366 474 Z" />
                </g>

                {/* Парк */}
                <path d="M470 52 Q556 44 598 112 L590 156 Q518 168 476 142 Z" fill="#17211c" stroke="#1f2d25" />
                <g fill="#24352a">
                  <circle cx="516" cy="88" r="8" />
                  <circle cx="544" cy="104" r="10" />
                  <circle cx="572" cy="126" r="7" />
                  <circle cx="500" cy="118" r="6" />
                  <circle cx="552" cy="74" r="6" />
                </g>
                <text x="490" y="140" className="map-park-label">
                  ПАРК
                </text>

                {/* Река */}
                <path
                  d="M-20 352 C110 304 200 408 332 374 S532 312 680 348"
                  fill="none"
                  stroke="#22323d"
                  strokeWidth="34"
                  strokeLinecap="round"
                />
                <path
                  d="M-20 352 C110 304 200 408 332 374 S532 312 680 348"
                  fill="none"
                  stroke="#3d5666"
                  strokeWidth="1.6"
                  strokeDasharray="2 11"
                  strokeLinecap="round"
                  opacity="0.8"
                />
                <text x="516" y="374" className="map-river-label">
                  р. Есиль
                </text>

                {/* Дороги */}
                <g fill="none" strokeLinecap="round">
                  <path d="M0 244 C160 212 330 244 640 204" stroke="#393e45" strokeWidth="13" />
                  <path d="M0 244 C160 212 330 244 640 204" stroke="#585f69" strokeWidth="1.2" opacity="0.75" />
                  <path d="M330 0 L300 500" stroke="#33383f" strokeWidth="9" />
                  <path d="M330 0 L300 500" stroke="#4b515a" strokeWidth="1" opacity="0.55" />
                  <path d="M452 0 C432 160 472 320 420 500" stroke="#2f343a" strokeWidth="8" />
                  <path d="M0 118 L300 150 L640 96" stroke="#2c3137" strokeWidth="7" />
                  <path d="M162 0 L188 500" stroke="#2c3137" strokeWidth="7" />
                  <path d="M540 0 L502 500" stroke="#292e33" strokeWidth="6" />
                  <path d="M0 438 L640 408" stroke="#2a2f35" strokeWidth="7" />
                  <path d="M0 200 L640 172" stroke="#24292e" strokeWidth="3" />
                  <path d="M84 0 L104 500" stroke="#24292e" strokeWidth="3" />
                </g>

                <text x="30" y="42" className="map-city-label">
                  {settings.city.toUpperCase()}
                </text>
                <text x="86" y="224" className="map-street" transform="rotate(-7 86 224)">
                  ПР. МАНГИЛИК ЕЛ
                </text>
                <text x="310" y="64" className="map-street map-street--bright" transform="rotate(87 310 64)">
                  УЛ. ДОСТЫК
                </text>
                <text x="466" y="300" className="map-street" transform="rotate(-83 466 300)">
                  УЛ. СЫГАНАК
                </text>
                <text x="36" y="488" className="map-street">
                  НАБЕРЕЖНАЯ
                </text>

                {/* Метка барбершопа */}
                <g transform="translate(368 250)">
                  <circle r="54" fill="#c8a56a" opacity="0.08" />
                  <circle r="35" fill="#c8a56a" opacity="0.12" />
                  <circle className="map-pulse" r="26" fill="none" stroke="#c8a56a" strokeWidth="1.4" />
                  <g className="map-pin">
                    <path
                      d="M0 -38 C-17 -38 -30 -25 -30 -7 C-30 15 0 38 0 38 C0 38 30 15 30 -7 C30 -25 17 -38 0 -38 Z"
                      fill="#c8a56a"
                      stroke="#f4e6ca"
                      strokeWidth="1.4"
                    />
                    <circle cx="0" cy="-8" r="12" fill="#111214" />
                    <path
                      d="M0 -15 L2.1 -10.4 L7 -9.7 L3.5 -6.2 L4.4 -1.4 L0 -3.8 L-4.4 -1.4 L-3.5 -6.2 L-7 -9.7 L-2.1 -10.4 Z"
                      fill="#e2c48d"
                    />
                  </g>
                  <g transform="translate(0 -64)">
                    <rect x="-58" y="-17" width="116" height="34" rx="17" fill="#0c0e10" stroke="#3c3d3d" />
                    <text x="0" y="4" textAnchor="middle" className="map-pin-label">
                      {settings.name.length > 14 ? 'МЫ ЗДЕСЬ' : settings.name}
                    </text>
                  </g>
                </g>
              </svg>

              <div className="map-overlay">
                <span className="map-overlay-label">Мы на карте</span>
                <strong>{settings.name}</strong>
                <span>{fullAddress}</span>
                <a href={mapLink} target="_blank" rel="noopener noreferrer">
                  Открыть в Google Maps
                  <ExternalLink size={13} />
                </a>
              </div>
              <span className="map-demo-tag">Демонстрационная карта</span>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
