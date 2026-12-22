import { useEffect, useState } from 'react';
import type { BookingPreset } from '../types';
import { useStore } from '../store/AppStore';
import { whatsappHref } from '../lib/format';
import { WhatsAppIcon } from '../components/ui/BrandIcons';
import { Header } from '../components/site/Header';
import { Hero } from '../components/site/Hero';
import { Ticker } from '../components/site/Ticker';
import { About } from '../components/site/About';
import { ServicesSection } from '../components/site/ServicesSection';
import { MastersSection } from '../components/site/MastersSection';
import { BookingWizard } from '../components/site/BookingWizard';
import { GallerySection } from '../components/site/GallerySection';
import { ReviewsSection } from '../components/site/ReviewsSection';
import { ContactsSection } from '../components/site/ContactsSection';
import { Footer } from '../components/site/Footer';

function scrollToBooking() {
  document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  window.history.replaceState(null, '', '#booking');
}

export function HomePage() {
  const { settings } = useStore();
  const [preset, setPreset] = useState<BookingPreset>({ nonce: 0 });

  useEffect(() => {
    document.title = `${settings.name} — премиальный барбершоп в ${settings.city}`;
  }, [settings.name, settings.city]);

  const openBooking = (next: Omit<BookingPreset, 'nonce'>) => {
    setPreset((previous) => ({ ...next, nonce: previous.nonce + 1 }));
    window.setTimeout(scrollToBooking, 60);
  };

  return (
    <div className="site">
      <Header onBookClick={scrollToBooking} />

      <main>
        <Hero onBookClick={scrollToBooking} />
        <Ticker />
        <About />
        <ServicesSection onBookService={(serviceId) => openBooking({ serviceId })} />
        <MastersSection onBookMaster={(masterId) => openBooking({ masterId })} />
        <BookingWizard preset={preset} />
        <GallerySection />
        <ReviewsSection />
        <ContactsSection onBookClick={scrollToBooking} />
      </main>

      <Footer />

      <a
        className="whatsapp-float"
        href={whatsappHref(settings.whatsapp)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Написать нам в WhatsApp"
      >
        <span className="whatsapp-float-tip">Написать в WhatsApp</span>
        <WhatsAppIcon size={24} />
      </a>
    </div>
  );
}
