import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowUpRight, Menu, Phone, Scissors, X } from 'lucide-react';
import { useStore } from '../../store/AppStore';
import { InstagramIcon, WhatsAppIcon } from '../ui/BrandIcons';
import { lockBodyScroll } from '../../lib/scrollLock';
import { instagramHref, phoneHref, whatsappHref } from '../../lib/format';

const NAV_ITEMS = [
  { id: 'services', label: 'Услуги' },
  { id: 'masters', label: 'Мастера' },
  { id: 'booking', label: 'Запись' },
  { id: 'gallery', label: 'Галерея' },
  { id: 'reviews', label: 'Отзывы' },
  { id: 'contacts', label: 'Контакты' },
];

interface HeaderProps {
  onBookClick: () => void;
}

export function Header({ onBookClick }: HeaderProps) {
  const { settings } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 28);
      let current = '';
      for (const item of NAV_ITEMS) {
        const element = document.getElementById(item.id);
        if (element && element.getBoundingClientRect().top <= 180) current = item.id;
      }
      setActiveSection(current);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const release = lockBodyScroll();
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    document.addEventListener('keydown', handleKey);
    return () => {
      release();
      document.removeEventListener('keydown', handleKey);
    };
  }, [mobileOpen]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 980) setMobileOpen(false);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const scrollTo = useCallback((id: string) => {
    setMobileOpen(false);
    window.setTimeout(() => {
      if (id === 'top') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        window.history.replaceState(null, '', window.location.pathname);
      } else {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        window.history.replaceState(null, '', `#${id}`);
      }
    }, mobileOpen ? 80 : 0);
  }, [mobileOpen]);

  const handleBook = () => {
    setMobileOpen(false);
    onBookClick();
  };

  return (
    <>
      <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="container site-header-inner">
          <a
            className="brand"
            href="#top"
            onClick={(event) => {
              event.preventDefault();
              scrollTo('top');
            }}
            aria-label={`${settings.name} — на главную`}
          >
            <span className="brand-mark" aria-hidden="true">
              <Scissors size={19} strokeWidth={1.8} />
            </span>
            <span className="brand-copy">
              <span className="brand-name">{settings.name}</span>
              <span className="brand-sub">Barbershop · Astana</span>
            </span>
          </a>

          <nav className="site-nav" aria-label="Основная навигация">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={`site-nav-link ${activeSection === item.id ? 'is-active' : ''}`}
                onClick={(event) => {
                  event.preventDefault();
                  scrollTo(item.id);
                }}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="site-header-actions">
            <a className="header-phone" href={phoneHref(settings.phone)} aria-label={`Позвонить: ${settings.phone}`}>
              <Phone size={14} strokeWidth={1.8} />
              <span>{settings.phone}</span>
            </a>
            <button type="button" className="btn btn-gold btn-sm header-cta" onClick={handleBook}>
              Записаться
              <ArrowUpRight size={16} />
            </button>
            <button
              type="button"
              className="menu-toggle"
              aria-label="Открыть меню"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={22} />
            </button>
          </div>
        </div>
      </header>

      {mobileOpen &&
        createPortal(
          <div className="mobile-menu" role="dialog" aria-modal="true" aria-label="Меню сайта">
            <div className="mobile-menu-top container">
              <span className="brand">
                <span className="brand-mark" aria-hidden="true">
                  <Scissors size={18} strokeWidth={1.8} />
                </span>
                <span className="brand-copy">
                  <span className="brand-name">{settings.name}</span>
                  <span className="brand-sub">Barbershop · Astana</span>
                </span>
              </span>
              <button type="button" className="mobile-menu-close" onClick={() => setMobileOpen(false)} aria-label="Закрыть меню">
                <X size={22} />
              </button>
            </div>

            <nav className="mobile-nav container" aria-label="Мобильная навигация">
              {NAV_ITEMS.map((item, index) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className={`mobile-nav-link ${activeSection === item.id ? 'is-active' : ''}`}
                  style={{ animationDelay: `${80 + index * 55}ms` }}
                  onClick={(event) => {
                    event.preventDefault();
                    scrollTo(item.id);
                  }}
                >
                  <span className="mobile-nav-index">0{index + 1}</span>
                  <span>{item.label}</span>
                  <ArrowUpRight size={20} />
                </a>
              ))}
            </nav>

            <div className="mobile-menu-bottom container">
              <button type="button" className="btn btn-gold btn-block" onClick={handleBook}>
                Записаться онлайн
                <ArrowUpRight size={17} />
              </button>
              <div className="mobile-menu-contacts">
                <a href={phoneHref(settings.phone)}>
                  <Phone size={15} />
                  {settings.phone}
                </a>
                <div className="mobile-menu-socials">
                  <a href={whatsappHref(settings.whatsapp)} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
                    <WhatsAppIcon size={18} />
                  </a>
                  <a href={instagramHref(settings.instagram)} target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                    <InstagramIcon size={18} />
                  </a>
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
