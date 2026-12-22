import { useCallback, useEffect, useRef, useState } from 'react';
import { Navigate, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  CalendarDays,
  ClipboardList,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Scissors,
  Settings,
  Users,
  X,
} from 'lucide-react';
import { useStore } from '../../store/AppStore';
import { useAuth } from '../../store/AuthContext';
import { useUi } from '../../store/UiContext';
import { formatDateFullWithWeekday, todayISO } from '../../lib/date';
import { initials } from '../../lib/format';
import { lockBodyScroll } from '../../lib/scrollLock';
import { BookingFormModal } from '../../components/admin/BookingFormModal';
import type { AdminOutletContext, NewBookingPrefill } from '../../components/admin/adminContext';

const NAV_ITEMS = [
  { to: '/admin', label: 'Дашборд', icon: LayoutDashboard, end: true },
  { to: '/admin/bookings', label: 'Записи', icon: ClipboardList, end: false, badge: 'pending' as const },
  { to: '/admin/calendar', label: 'Календарь', icon: CalendarDays, end: false },
  { to: '/admin/services', label: 'Услуги', icon: Scissors, end: false },
  { to: '/admin/masters', label: 'Мастера', icon: Users, end: false },
  { to: '/admin/settings', label: 'Настройки', icon: Settings, end: false },
];

const SECTION_TITLES: Record<string, string> = {
  '/admin': 'Дашборд',
  '/admin/bookings': 'Записи',
  '/admin/calendar': 'Календарь',
  '/admin/services': 'Услуги',
  '/admin/masters': 'Мастера',
  '/admin/settings': 'Настройки',
};

export function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, logout } = useAuth();
  const { bookings } = useStore();
  const { confirm, toast } = useUi();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [bookingModal, setBookingModal] = useState<{ prefill?: NewBookingPrefill; key: number } | null>(null);
  const modalCounter = useRef(0);

  const pendingCount = bookings.filter((booking) => booking.status === 'pending').length;
  const title = SECTION_TITLES[location.pathname] ?? 'Админ-панель';

  useEffect(() => {
    document.body.classList.add('admin-body');
    return () => document.body.classList.remove('admin-body');
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    window.scrollTo({ top: 0 });
  }, [location.pathname]);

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

  const openNewBooking = useCallback((prefill?: NewBookingPrefill) => {
    modalCounter.current += 1;
    setBookingModal({ prefill, key: modalCounter.current });
  }, []);

  const handleLogout = async () => {
    const ok = await confirm({
      title: 'Выйти из админ-панели?',
      message: 'Данные сохранятся в localStorage. Для повторного входа используйте admin / admin123.',
      confirmLabel: 'Выйти',
      cancelLabel: 'Остаться',
      tone: 'danger',
    });
    if (!ok) return;
    logout();
    toast('Вы вышли из админ-панели', 'info');
    navigate('/admin/login', { replace: true });
  };

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname + location.search }} />;
  }

  const outletContext: AdminOutletContext = { openNewBooking };

  const sidebar = (
    <div className="adm-sidebar-inner">
      <div className="adm-sidebar-brand">
        <span className="adm-sidebar-logo">
          <Scissors size={20} strokeWidth={1.8} />
        </span>
        <span className="adm-sidebar-brand-copy">
          <strong>ВАШ САЙТ</strong>
          <small>CRM-панель</small>
        </span>
        <button
          type="button"
          className="adm-sidebar-close"
          onClick={() => setMobileOpen(false)}
          aria-label="Закрыть меню"
        >
          <X size={20} />
        </button>
      </div>

      <div className="adm-sidebar-section-label">Управление</div>
      <nav className="adm-nav" aria-label="Навигация админ-панели">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end, ...rest }) => {
          const badge = 'badge' in rest && rest.badge === 'pending' ? pendingCount : 0;
          return (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => `adm-nav-link ${isActive ? 'is-active' : ''}`}
            >
              <Icon size={18} strokeWidth={1.9} />
              <span>{label}</span>
              {badge > 0 && <span className="adm-nav-badge">{badge}</span>}
            </NavLink>
          );
        })}
      </nav>

      <div className="adm-sidebar-tip">
        <strong>Онлайн-запись работает 24/7</strong>
        <p>Новые заявки с сайта появляются в разделе «Записи» со статусом «Ожидает подтверждения».</p>
      </div>

      <div className="adm-sidebar-user">
        <div className="adm-sidebar-user-info">
          <span className="adm-sidebar-avatar">А</span>
          <span>
            <strong>Администратор</strong>
            <small>admin</small>
          </span>
        </div>
        <button
          type="button"
          className="adm-sidebar-logout"
          onClick={() => void handleLogout()}
          aria-label="Выйти из админ-панели"
          title="Выйти"
        >
          <LogOut size={18} />
        </button>
      </div>
    </div>
  );

  return (
    <div className="admin-app">
      <aside className={`adm-sidebar ${mobileOpen ? 'is-open' : ''}`}>{sidebar}</aside>

      {mobileOpen && (
        <div className="adm-sidebar-overlay" onClick={() => setMobileOpen(false)} aria-hidden="true" />
      )}

      <div className="adm-shell">
        <header className="adm-topbar">
          <div className="adm-topbar-left">
            <button
              type="button"
              className="adm-topbar-menu"
              onClick={() => setMobileOpen(true)}
              aria-label="Открыть меню"
            >
              <Menu size={21} />
            </button>
            <div className="adm-topbar-title">
              <span>Админ-панель</span>
              <h1>{title}</h1>
            </div>
          </div>

          <div className="adm-topbar-right">
            <span className="adm-topbar-date">{formatDateFullWithWeekday(todayISO())}</span>
            <a href={import.meta.env.BASE_URL} target="_blank" rel="noopener noreferrer" className="adm-btn adm-btn--outline adm-topbar-site">
              <ExternalLink size={15} />
              <span>Открыть сайт</span>
            </a>
            <button type="button" className="adm-btn adm-btn--primary" onClick={() => openNewBooking()}>
              <Plus size={17} />
              <span>Новая запись</span>
            </button>
          </div>
        </header>

        <main className="adm-main">
          <div className="adm-content">
            <Outlet context={outletContext} />
          </div>
        </main>
      </div>

      {bookingModal && (
        <BookingFormModal key={bookingModal.key} initial={bookingModal.prefill} onClose={() => setBookingModal(null)} />
      )}
    </div>
  );
}
