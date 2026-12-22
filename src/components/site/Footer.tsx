import { Link } from 'react-router-dom';
import { ArrowUpRight, Mail, MapPin, Phone, Scissors } from 'lucide-react';
import { useStore } from '../../store/AppStore';
import { instagramHref, instagramLabel, phoneHref, whatsappHref, workingHoursRows } from '../../lib/format';
import { InstagramIcon, WhatsAppIcon } from '../ui/BrandIcons';

const FOOTER_NAV = [
  { id: 'services', label: 'Услуги и цены' },
  { id: 'masters', label: 'Наши мастера' },
  { id: 'booking', label: 'Онлайн-запись' },
  { id: 'gallery', label: 'Галерея' },
  { id: 'reviews', label: 'Отзывы' },
  { id: 'contacts', label: 'Контакты' },
];

export function Footer() {
  const { settings } = useStore();
  const hours = workingHoursRows(settings.workingHours);
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand">
            <a className="brand" href="#top" aria-label={`${settings.name} — наверх`}>
              <span className="brand-mark" aria-hidden="true">
                <Scissors size={19} strokeWidth={1.8} />
              </span>
              <span className="brand-copy">
                <span className="brand-name">{settings.name}</span>
                <span className="brand-sub">Barbershop · {settings.city}</span>
              </span>
            </a>
            <p>
              Премиальный барбершоп, где классика встречается с современным стилем. Заботимся о вашем
              образе и времени.
            </p>
            <div className="footer-socials">
              <a
                href={whatsappHref(settings.whatsapp)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                title="WhatsApp"
              >
                <WhatsAppIcon size={18} />
              </a>
              <a
                href={instagramHref(settings.instagram)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                title={instagramLabel(settings.instagram)}
              >
                <InstagramIcon size={18} />
              </a>
              <a href={phoneHref(settings.phone)} aria-label={`Позвонить: ${settings.phone}`} title="Позвонить">
                <Phone size={17} />
              </a>
            </div>
          </div>

          <div className="footer-col">
            <h4>Разделы</h4>
            <ul className="footer-links">
              {FOOTER_NAV.map((item) => (
                <li key={item.id}>
                  <a href={`#${item.id}`}>{item.label}</a>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-col">
            <h4>Контакты</h4>
            <ul className="footer-contacts">
              <li>
                <MapPin size={15} />
                <span>
                  {settings.city}, {settings.address}
                </span>
              </li>
              <li>
                <Phone size={15} />
                <a href={phoneHref(settings.phone)}>{settings.phone}</a>
              </li>
              <li>
                <Mail size={15} />
                <a href={`mailto:${settings.email}`}>{settings.email}</a>
              </li>
              <li>
                <InstagramIcon size={15} />
                <a href={instagramHref(settings.instagram)} target="_blank" rel="noopener noreferrer">
                  {instagramLabel(settings.instagram)}
                </a>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Часы работы</h4>
            <ul className="footer-hours">
              {hours.map((row) => (
                <li key={row.days}>
                  <span>{row.days}</span>
                  <strong>{row.time}</strong>
                </li>
              ))}
            </ul>
            <p className="footer-hours-note">Онлайн-запись доступна круглосуточно.</p>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            © {year} {settings.name}. Демонстрационный сайт.
          </span>
          <span className="footer-demo-note">
            Все цены, отзывы, адреса и данные носят ознакомительный характер.
          </span>
          <Link to="/admin" className="footer-admin">
            Админ-панель
            <ArrowUpRight size={14} />
          </Link>
        </div>
      </div>
    </footer>
  );
}
