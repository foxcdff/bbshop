import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Check,
  Clock,
  MapPin,
  Phone,
  RotateCcw,
  Save,
  Scissors,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type { DaySchedule, Settings } from '../../types';
import { useStore } from '../../store/AppStore';
import { useUi } from '../../store/UiContext';
import { SEED_SETTINGS } from '../../data/seed';
import {
  formatPhoneInput,
  instagramLabel,
  isEmailValid,
  isInstagramValid,
  isWhatsappValid,
  isValidPhone,
  workingHoursRows,
} from '../../lib/format';
import { formatWorkingHours } from '../../lib/format';
import { ScheduleEditor } from '../../components/admin/ScheduleEditor';
import { InstagramIcon } from '../../components/ui/BrandIcons';

type Draft = Omit<Settings, 'workingHours'> & { workingHours: DaySchedule[] };

interface FormErrors {
  name?: string;
  tagline?: string;
  city?: string;
  address?: string;
  email?: string;
  phone?: string;
  whatsapp?: string;
  instagram?: string;
  workingHours?: string;
}

function toDraft(source: Settings): Draft {
  return {
    name: source.name,
    tagline: source.tagline,
    phone: source.phone,
    whatsapp: source.whatsapp,
    instagram: source.instagram,
    email: source.email,
    address: source.address,
    city: source.city,
    workingHours: source.workingHours.map((day) => ({ ...day })),
  };
}

export function SettingsPage() {
  const { settings, updateSettings, resetDemo } = useStore();
  const { toast, confirm } = useUi();

  const [draft, setDraft] = useState<Draft>(() => toDraft(settings));
  const [errors, setErrors] = useState<FormErrors>({});

  const savedSignature = useMemo(() => JSON.stringify(toDraft(settings)), [settings]);
  const draftSignature = JSON.stringify(draft);
  const isDirty = draftSignature !== savedSignature;

  useEffect(() => {
    if (!isDirty) setDraft(toDraft(settings));
  }, [savedSignature]); // eslint-disable-line react-hooks/exhaustive-deps

  const update = <K extends keyof Draft>(key: K, value: Draft[K]) => {
    setDraft((previous) => ({ ...previous, [key]: value }));
    if (errors[key as keyof FormErrors]) {
      setErrors((previous) => ({ ...previous, [key]: undefined }));
    }
  };

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (draft.name.trim().length < 2) next.name = 'Укажите название барбершопа (минимум 2 символа)';
    if (draft.tagline.trim().length < 4) next.tagline = 'Слоган слишком короткий (минимум 4 символа)';
    if (draft.city.trim().length < 2) next.city = 'Укажите город';
    if (draft.address.trim().length < 4) next.address = 'Укажите адрес (улица, дом)';
    if (!isEmailValid(draft.email)) next.email = 'Введите корректный e-mail, например hello@vashsait.demo';
    if (!isValidPhone(draft.phone)) next.phone = 'Формат: +7 (7XX) XXX-XX-XX';
    if (!isWhatsappValid(draft.whatsapp)) next.whatsapp = 'Укажите номер в формате 77001234567 (10–15 цифр)';
    if (!isInstagramValid(draft.instagram)) next.instagram = 'Укажите ник (@vash_sait) или ссылку на профиль';
    if (!draft.workingHours.some((day) => day.enabled)) next.workingHours = 'Должен быть хотя бы один рабочий день';
    return next;
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const next = validate();
    if (Object.keys(next).length > 0) {
      setErrors(next);
      toast('Проверьте выделенные поля формы', 'error');
      return;
    }

    const whatsappDigits = draft.whatsapp.replace(/\D/g, '');
    const instagramValue = draft.instagram.trim();
    updateSettings({
      name: draft.name.trim(),
      tagline: draft.tagline.trim(),
      phone: formatPhoneInput(draft.phone),
      whatsapp: whatsappDigits,
      instagram: /^https?:\/\//i.test(instagramValue) ? instagramValue : instagramValue.replace(/^@/, ''),
      email: draft.email.trim(),
      address: draft.address.trim(),
      city: draft.city.trim(),
      workingHours: draft.workingHours.map((day) => ({ ...day })),
    });
    setErrors({});
    toast('Настройки сохранены — изменения уже на сайте', 'success');
  };

  const handleCancel = () => {
    setDraft(toDraft(settings));
    setErrors({});
  };

  const handleResetDemo = async () => {
    const ok = await confirm({
      title: 'Сбросить демо-данные?',
      message: (
        <>
          Все услуги, мастера, настройки и записи будут заменены на исходный демонстрационный набор.
          <br />
          Записи будут заново сгенерированы относительно сегодняшней даты, а ваши изменения и новые онлайн-заявки
          будут потеряны.
        </>
      ),
      confirmLabel: 'Сбросить всё',
      cancelLabel: 'Отмена',
      tone: 'danger',
    });
    if (!ok) return;
    resetDemo();
    setDraft(toDraft(SEED_SETTINGS));
    setErrors({});
    toast('Демо-данные восстановлены', 'success');
  };

  const preview = workingHoursRows(draft.workingHours);

  const errorCount = Object.values(errors).filter(Boolean).length;

  return (
    <div className="adm-page">
      <div className="adm-page-head">
        <div>
          <h2 className="adm-page-title">Настройки</h2>
          <p className="adm-page-subtitle">
            Название, контакты, адрес и график работы. Эти данные используются на сайте, в онлайн-записи и в уведомлениях.
          </p>
        </div>
        <div className="adm-page-head-actions">
          {isDirty && <span className="adm-unsaved">Есть несохранённые изменения</span>}
          <button type="button" className="adm-btn adm-btn--outline" onClick={handleCancel} disabled={!isDirty}>
            Отменить
          </button>
          <button type="submit" form="settings-form" className="adm-btn adm-btn--primary" disabled={!isDirty}>
            <Save size={16} />
            Сохранить изменения
          </button>
        </div>
      </div>

      <div className="adm-settings-grid">
        <form id="settings-form" className="adm-settings-form" onSubmit={handleSubmit} noValidate>
          {errorCount > 0 && (
            <div className="adm-alert adm-alert--error" role="alert">
              <AlertCircle size={17} />
              <span>Исправьте ошибки в выделенных полях ({errorCount}) — изменения не сохранены.</span>
            </div>
          )}

          <section className="adm-card adm-settings-card">
            <header className="adm-card-head">
              <div>
                <h3>Основная информация</h3>
                <p>Отображается в шапке сайта, hero-блоке, подвале и онлайн-записи</p>
              </div>
            </header>

            <div className="adm-form-grid">
              <label className={`adm-field ${errors.name ? 'has-error' : ''}`}>
                <span className="adm-label">
                  Название барбершопа <i>*</i>
                </span>
                <input
                  className="adm-input"
                  type="text"
                  value={draft.name}
                  placeholder="ВАШ САЙТ"
                  onChange={(event) => update('name', event.target.value)}
                />
                {errors.name && <span className="adm-error">{errors.name}</span>}
              </label>

              <label className={`adm-field ${errors.city ? 'has-error' : ''}`}>
                <span className="adm-label">
                  Город <i>*</i>
                </span>
                <input
                  className="adm-input"
                  type="text"
                  value={draft.city}
                  placeholder="Астана"
                  onChange={(event) => update('city', event.target.value)}
                />
                {errors.city && <span className="adm-error">{errors.city}</span>}
              </label>

              <label className={`adm-field adm-field--full ${errors.tagline ? 'has-error' : ''}`}>
                <span className="adm-label">
                  Слоган <i>*</i>
                </span>
                <input
                  className="adm-input"
                  type="text"
                  value={draft.tagline}
                  placeholder="Место, где начинается ваш стиль"
                  onChange={(event) => update('tagline', event.target.value)}
                />
                {errors.tagline && <span className="adm-error">{errors.tagline}</span>}
              </label>

              <label className={`adm-field ${errors.address ? 'has-error' : ''}`}>
                <span className="adm-label">
                  Адрес <i>*</i>
                </span>
                <input
                  className="adm-input"
                  type="text"
                  value={draft.address}
                  placeholder="ул. Достык, 12, 2 этаж"
                  onChange={(event) => update('address', event.target.value)}
                />
                {errors.address && <span className="adm-error">{errors.address}</span>}
              </label>

              <label className={`adm-field ${errors.email ? 'has-error' : ''}`}>
                <span className="adm-label">
                  E-mail <i>*</i>
                </span>
                <input
                  className="adm-input"
                  type="email"
                  value={draft.email}
                  placeholder="hello@vashsait.demo"
                  onChange={(event) => update('email', event.target.value)}
                />
                {errors.email && <span className="adm-error">{errors.email}</span>}
              </label>
            </div>
          </section>

          <section className="adm-card adm-settings-card">
            <header className="adm-card-head">
              <div>
                <h3>Контакты и соцсети</h3>
                <p>Телефон, WhatsApp и Instagram используются в кнопках и ссылках на сайте</p>
              </div>
            </header>

            <div className="adm-form-grid">
              <label className={`adm-field ${errors.phone ? 'has-error' : ''}`}>
                <span className="adm-label">
                  <Phone size={14} /> Телефон <i>*</i>
                </span>
                <input
                  className="adm-input"
                  type="tel"
                  inputMode="tel"
                  value={draft.phone}
                  placeholder="+7 (700) 123-45-67"
                  onChange={(event) => update('phone', formatPhoneInput(event.target.value))}
                />
                {errors.phone ? (
                  <span className="adm-error">{errors.phone}</span>
                ) : (
                  <span className="adm-hint">Клиент сможет позвонить по этой кнопке с телефона</span>
                )}
              </label>

              <label className={`adm-field ${errors.whatsapp ? 'has-error' : ''}`}>
                <span className="adm-label">
                  <Sparkles size={14} /> WhatsApp <i>*</i>
                </span>
                <input
                  className="adm-input"
                  type="tel"
                  inputMode="numeric"
                  value={draft.whatsapp}
                  placeholder="77001234567"
                  onChange={(event) => update('whatsapp', event.target.value.replace(/[^\d]/g, '').slice(0, 15))}
                />
                {errors.whatsapp ? (
                  <span className="adm-error">{errors.whatsapp}</span>
                ) : (
                  <span className="adm-hint">Только цифры в международном формате: 77001234567</span>
                )}
              </label>

              <label className={`adm-field ${errors.instagram ? 'has-error' : ''}`}>
                <span className="adm-label">
                  <InstagramIcon size={14} /> Instagram <i>*</i>
                </span>
                <input
                  className="adm-input"
                  type="text"
                  value={draft.instagram}
                  placeholder="vash_sait_barbershop"
                  onChange={(event) => update('instagram', event.target.value)}
                />
                {errors.instagram ? (
                  <span className="adm-error">{errors.instagram}</span>
                ) : (
                  <span className="adm-hint">
                    Ник или ссылка. На сайте: {isInstagramValid(draft.instagram) ? instagramLabel(draft.instagram) : '—'}
                  </span>
                )}
              </label>

              <div className="adm-field">
                <span className="adm-label">Как выглядит график на сайте</span>
                <div className="adm-hint-box">{formatWorkingHours(draft.workingHours)}</div>
              </div>
            </div>
          </section>

          <section className="adm-card adm-settings-card">
            <header className="adm-card-head">
              <div>
                <h3>График работы</h3>
                <p>Показывается в шапке, контактах и подвале сайта. Запись клиентов зависит от графика мастеров</p>
              </div>
            </header>

            <ScheduleEditor
              value={draft.workingHours}
              idPrefix="settings-schedule"
              onChange={(next) => update('workingHours', next)}
            />
            {errors.workingHours && <span className="adm-error">{errors.workingHours}</span>}
          </section>
        </form>

        <aside className="adm-settings-aside">
          <section className="adm-preview">
            <div className="adm-preview-label">
              <span>Предпросмотр на сайте</span>
              <small>обновляется по мере ввода</small>
            </div>
            <div className="adm-preview-card">
              <div className="adm-preview-brand">
                <span className="adm-preview-mark">
                  <Scissors size={18} strokeWidth={1.8} />
                </span>
                <span>
                  <strong>{draft.name.trim() || 'ВАШ САЙТ'}</strong>
                  <small>Barbershop · {draft.city.trim() || 'Астана'}</small>
                </span>
              </div>
              <p className="adm-preview-tagline">{draft.tagline.trim() || 'Место, где начинается ваш стиль'}</p>
              <ul className="adm-preview-list">
                <li>
                  <MapPin size={15} />
                  <span>
                    {draft.city.trim() || 'Город'}, {draft.address.trim() || 'адрес'}
                  </span>
                </li>
                <li>
                  <Phone size={15} />
                  <span>{draft.phone || '+7 (700) 123-45-67'}</span>
                </li>
                <li>
                  <InstagramIcon size={15} />
                  <span>{isInstagramValid(draft.instagram) ? instagramLabel(draft.instagram) : '@instagram'}</span>
                </li>
                <li>
                  <Clock size={15} />
                  <span>
                    {preview.map((row) => `${row.days}: ${row.time}`).join(' · ')}
                  </span>
                </li>
              </ul>
              <span className="adm-preview-btn">Записаться онлайн</span>
            </div>
          </section>

          <section className="adm-card adm-settings-info">
            <h3>
              <ShieldCheck size={18} />
              Демо-доступ
            </h3>
            <p>
              Вход в CRM-панель: логин <code>admin</code>, пароль <code>admin123</code>. Все данные хранятся локально в
              браузере (localStorage) и синхронизируются между вкладками.
            </p>
            <Link to="/" className="adm-link">
              Открыть клиентскую часть сайта
            </Link>
          </section>

          <section className="adm-card adm-settings-danger">
            <h3>
              <RotateCcw size={18} />
              Сброс демо-данных
            </h3>
            <p>
              Вернёт исходные услуги, мастеров, настройки и заново создаст демонстрационные записи относительно
              сегодняшней даты.
            </p>
            <button type="button" className="adm-btn adm-btn--danger-soft" onClick={() => void handleResetDemo()}>
              <RotateCcw size={15} />
              Сбросить демо-данные
            </button>
          </section>
        </aside>
      </div>
    </div>
  );
}
