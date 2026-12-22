import { useEffect, useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CalendarCheck,
  Eye,
  EyeOff,
  LayoutDashboard,
  Lock,
  Scissors,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { ADMIN_LOGIN, ADMIN_PASSWORD, useAuth } from '../../store/AuthContext';

interface LocationState {
  from?: string;
}

const FEATURES = [
  { icon: LayoutDashboard, title: 'Дашборд', text: 'Записи, выручка и загрузка мастеров в реальном времени' },
  { icon: CalendarCheck, title: 'Расписание', text: 'Календарь по дням, часам и мастерам — без накладок' },
  { icon: Users, title: 'Услуги и мастера', text: 'Цены, длительность, график и онлайн-запись в пару кликов' },
];

export function AdminLogin() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state as LocationState | null) ?? null;
  const from = state?.from && state.from.startsWith('/admin') ? state.from : '/admin';

  const [loginValue, setLoginValue] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    document.body.classList.add('admin-body');
    document.title = 'Вход в CRM-панель — ВАШ САЙТ';
    return () => document.body.classList.remove('admin-body');
  }, []);

  if (isAuthenticated) {
    return <Navigate to={from} replace />;
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!loginValue.trim() || !password) {
      setError('Введите логин и пароль');
      return;
    }
    setSubmitting(true);
    const ok = login(loginValue, password);
    setSubmitting(false);
    if (!ok) {
      setError('Неверный логин или пароль. Используйте демо-доступ: admin / admin123');
      setPassword('');
      return;
    }
    navigate(from, { replace: true });
  };

  const fillDemo = () => {
    setLoginValue(ADMIN_LOGIN);
    setPassword(ADMIN_PASSWORD);
    setError('');
  };

  return (
    <div className="admin-auth">
      <aside className="admin-auth-brand">
        <Link to="/" className="admin-auth-logo" aria-label="На главную страницу сайта">
          <span className="admin-auth-logo-mark">
            <Scissors size={20} strokeWidth={1.8} />
          </span>
          <span>
            <strong>ВАШ САЙТ</strong>
            <small>Barbershop CRM</small>
          </span>
        </Link>

        <div className="admin-auth-brand-body">
          <span className="admin-auth-kicker">CRM-панель барбершопа</span>
          <h1>
            Вся работа барбершопа — <em>в одном окне</em>
          </h1>
          <p>
            Подтверждайте онлайн-записи, управляйте расписанием мастеров, услугами и настройками сайта.
            Изменения сразу видны клиентам.
          </p>

          <ul className="admin-auth-features">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <li key={title}>
                <span className="admin-auth-feature-icon">
                  <Icon size={19} />
                </span>
                <span>
                  <strong>{title}</strong>
                  <small>{text}</small>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="admin-auth-brand-foot">
          <ShieldCheck size={15} />
          Демонстрационная панель · данные хранятся локально в браузере
        </div>
      </aside>

      <main className="admin-auth-main">
        <div className="admin-auth-card">
          <Link to="/" className="admin-auth-back">
            <ArrowLeft size={15} />
            Вернуться на сайт
          </Link>

          <div className="admin-auth-head">
            <span className="admin-auth-lock">
              <Lock size={22} />
            </span>
            <h2>Вход в админ-панель</h2>
            <p>Введите логин и пароль администратора, чтобы продолжить.</p>
          </div>

          <div className="admin-auth-demo">
            <div>
              <span>Демо-доступ</span>
              <strong>
                Логин: <code>{ADMIN_LOGIN}</code> · Пароль: <code>{ADMIN_PASSWORD}</code>
              </strong>
            </div>
            <button type="button" className="adm-btn adm-btn--outline adm-btn--sm" onClick={fillDemo}>
              Заполнить
            </button>
          </div>

          <form className="admin-auth-form" onSubmit={handleSubmit} noValidate>
            <label className="adm-field">
              <span className="adm-label">Логин</span>
              <input
                className="adm-input adm-input--lg"
                type="text"
                value={loginValue}
                placeholder="admin"
                autoComplete="username"
                autoFocus
                onChange={(event) => {
                  setLoginValue(event.target.value);
                  setError('');
                }}
              />
            </label>

            <label className="adm-field">
              <span className="adm-label">Пароль</span>
              <span className="admin-auth-password">
                <input
                  className="adm-input adm-input--lg"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  onChange={(event) => {
                    setPassword(event.target.value);
                    setError('');
                  }}
                />
                <button
                  type="button"
                  className="admin-auth-eye"
                  onClick={() => setShowPassword((previous) => !previous)}
                  aria-label={showPassword ? 'Скрыть пароль' : 'Показать пароль'}
                  title={showPassword ? 'Скрыть пароль' : 'Показать пароль'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </span>
            </label>

            {error && (
              <div className="adm-alert adm-alert--error" role="alert">
                <AlertCircle size={17} />
                <span>{error}</span>
              </div>
            )}

            <button type="submit" className="adm-btn adm-btn--primary adm-btn--lg admin-auth-submit" disabled={submitting}>
              Войти в панель
              <ArrowRight size={17} />
            </button>
          </form>

          <p className="admin-auth-note">
            Это демонстрационный вход: авторизация хранится в localStorage и не требует сервера.
          </p>
        </div>
      </main>
    </div>
  );
}
