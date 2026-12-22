import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  Clock,
  Phone,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type { Booking, BookingPreset } from '../../types';
import { useStore } from '../../store/AppStore';
import {
  addDaysISO,
  formatDateLong,
  formatDateShort,
  formatDateWithWeekday,
  formatDayNumber,
  formatDurationLabel,
  formatExperience,
  formatMonthShort,
  getDayIndex,
  todayISO,
  WEEKDAYS_SHORT,
} from '../../lib/date';
import { formatPhoneInput, formatPrice, formatWorkingHours, isValidPhone, phoneHref } from '../../lib/format';
import { getDaySlots, getScheduleForDate, isMasterWorking } from '../../lib/booking';
import { Reveal } from './Reveal';
import { BookingSuccessModal } from './BookingSuccessModal';
import { imagePath } from '../../data/images';

interface BookingWizardProps {
  preset: BookingPreset;
}

interface FormErrors {
  name?: string;
  phone?: string;
  consent?: string;
  submit?: string;
}

const STEPS = [
  { id: 1, label: 'Услуга', title: 'Выберите услугу', subtitle: 'Что бы вы хотели сделать?' },
  { id: 2, label: 'Мастер', title: 'Выберите мастера', subtitle: 'Кто будет работать над вашим образом?' },
  { id: 3, label: 'Дата', title: 'Выберите дату', subtitle: 'Онлайн-запись открыта на ближайшие три недели' },
  { id: 4, label: 'Время', title: 'Выберите время', subtitle: 'Свободные слоты с учётом графика мастера и длительности услуги' },
  { id: 5, label: 'Контакты', title: 'Ваши контакты', subtitle: 'Куда отправить подтверждение записи?' },
  { id: 6, label: 'Готово', title: 'Подтверждение', subtitle: 'Проверьте детали перед отправкой' },
];

const DATE_RANGE_DAYS = 21;

export function BookingWizard({ preset }: BookingWizardProps) {
  const { services, masters, bookings, addBooking, settings } = useStore();
  const activeServices = useMemo(() => services.filter((service) => service.isActive), [services]);
  const activeMasters = useMemo(() => masters.filter((master) => master.onlineEnabled), [masters]);

  const [step, setStep] = useState(1);
  const [serviceId, setServiceId] = useState('');
  const [masterId, setMasterId] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [clientName, setClientName] = useState('');
  const [phone, setPhone] = useState('');
  const [comment, setComment] = useState('');
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [success, setSuccess] = useState<Booking | null>(null);

  const wizardRef = useRef<HTMLDivElement>(null);
  const lastPresetNonce = useRef(preset.nonce);

  const selectedService = activeServices.find((service) => service.id === serviceId) ?? null;
  const selectedMaster = activeMasters.find((master) => master.id === masterId) ?? null;
  const today = todayISO();

  const dates = useMemo(
    () => Array.from({ length: DATE_RANGE_DAYS }, (_, index) => addDaysISO(today, index)),
    [today],
  );

  const slots = useMemo(() => {
    if (!selectedMaster || !selectedService || !date) return [];
    return getDaySlots(selectedMaster, date, selectedService.duration, bookings);
  }, [selectedMaster, selectedService, date, bookings]);

  const currentStep = STEPS[step - 1];

  const scrollToWizard = () => {
    requestAnimationFrame(() => {
      const element = wizardRef.current;
      if (!element) return;
      const rect = element.getBoundingClientRect();
      if (window.innerWidth < 900 || rect.top < 72) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  };

  const goToStep = (nextStep: number) => {
    setStep(nextStep);
    scrollToWizard();
  };

  /* Если услугу или мастера отключили в админ-панели — сбрасываем неактуальный выбор. */
  useEffect(() => {
    if (serviceId && !services.some((service) => service.id === serviceId && service.isActive)) {
      setServiceId('');
      setTime('');
      setStep((previous) => Math.min(previous, 1));
    }
  }, [services, serviceId]);

  useEffect(() => {
    if (masterId && !masters.some((master) => master.id === masterId && master.onlineEnabled)) {
      setMasterId('');
      setTime('');
      setStep((previous) => Math.min(previous, 2));
    }
  }, [masters, masterId]);

  /* Если выбранное время стало недоступно (например, запись создали в другой вкладке) — снимаем выбор. */
  useEffect(() => {
    if (!time) return;
    const slot = slots.find((item) => item.time === time);
    if (!slot || !slot.available) setTime('');
  }, [slots, time]);

  /* Предвыбор услуги или мастера из карточек на сайте. */
  useEffect(() => {
    if (preset.nonce === lastPresetNonce.current) return;
    lastPresetNonce.current = preset.nonce;

    const presetServiceOk =
      preset.serviceId && services.some((service) => service.id === preset.serviceId && service.isActive)
        ? preset.serviceId
        : '';
    const presetMasterOk =
      preset.masterId && masters.some((master) => master.id === preset.masterId && master.onlineEnabled)
        ? preset.masterId
        : '';

    if (!presetServiceOk && !presetMasterOk) return;

    setTime('');
    setConsent(false);
    setErrors({});
    if (presetServiceOk) setServiceId(presetServiceOk);
    if (presetMasterOk) setMasterId(presetMasterOk);

    if (presetServiceOk && presetMasterOk) setStep(3);
    else if (presetServiceOk) setStep(2);
    else setStep(1);
    scrollToWizard();
  }, [preset, services, masters]);

  const clearSubmitError = () => {
    setErrors((previous) => (previous.submit ? { ...previous, submit: undefined } : previous));
  };

  const handleSelectService = (id: string) => {
    setServiceId(id);
    setTime('');
    clearSubmitError();
  };

  const handleSelectMaster = (id: string) => {
    setMasterId(id);
    setTime('');
    if (date) {
      const master = activeMasters.find((item) => item.id === id);
      if (!master || !isMasterWorking(master, date)) setDate('');
    }
    clearSubmitError();
  };

  const handleSelectDate = (value: string) => {
    setDate(value);
    setTime('');
    clearSubmitError();
  };

  const handleSelectTime = (value: string) => {
    setTime(value);
    clearSubmitError();
  };

  const validateName = (value: string) => {
    if (value.trim().length < 2) return 'Введите имя (минимум 2 символа)';
    return undefined;
  };

  const validatePhone = (value: string) => {
    if (!isValidPhone(value)) return 'Введите номер в формате +7 (7XX) XXX-XX-XX';
    return undefined;
  };

  const handleNameBlur = () => {
    setErrors((previous) => ({ ...previous, name: validateName(clientName) }));
  };

  const handlePhoneBlur = () => {
    setErrors((previous) => ({ ...previous, phone: validatePhone(phone) }));
  };

  const validateContacts = (): boolean => {
    const nameError = validateName(clientName);
    const phoneError = validatePhone(phone);
    setErrors((previous) => ({ ...previous, name: nameError, phone: phoneError }));
    return !nameError && !phoneError;
  };

  const resetForm = () => {
    setStep(1);
    setServiceId('');
    setMasterId('');
    setDate('');
    setTime('');
    setClientName('');
    setPhone('');
    setComment('');
    setConsent(false);
    setErrors({});
  };

  const handleSubmit = () => {
    const nextErrors: FormErrors = {};
    if (!selectedService || !selectedMaster || !date || !time) {
      setErrors({ submit: 'Не все шаги заполнены. Пожалуйста, вернитесь к выбору времени.' });
      return;
    }

    const nameError = validateName(clientName);
    const phoneError = validatePhone(phone);
    if (nameError) nextErrors.name = nameError;
    if (phoneError) nextErrors.phone = phoneError;
    if (!consent) nextErrors.consent = 'Подтвердите согласие, чтобы завершить запись';

    if (Object.keys(nextErrors).length > 0) {
      setErrors((previous) => ({ ...previous, ...nextErrors, submit: undefined }));
      if (nameError || phoneError) {
        goToStep(5);
      }
      return;
    }

    const result = addBooking({
      clientName,
      phone,
      serviceId: selectedService.id,
      masterId: selectedMaster.id,
      date,
      time,
      comment,
      source: 'online',
    });

    if (!result.ok) {
      setErrors((previous) => ({ ...previous, submit: result.error }));
      if (/занято|недоступно/i.test(result.error)) {
        setTime('');
        goToStep(4);
      }
      return;
    }

    const created = result.booking;
    resetForm();
    setSuccess(created);
  };

  const handleBack = () => {
    setErrors((previous) => ({ ...previous, submit: undefined, consent: undefined }));
    goToStep(Math.max(1, step - 1));
  };

  const handleNext = () => {
    if (step === 1) {
      if (!selectedService) return;
      clearSubmitError();
      goToStep(2);
      return;
    }
    if (step === 2) {
      if (!selectedMaster) return;
      clearSubmitError();
      goToStep(3);
      return;
    }
    if (step === 3) {
      if (!date) return;
      clearSubmitError();
      goToStep(4);
      return;
    }
    if (step === 4) {
      if (!time) return;
      clearSubmitError();
      goToStep(5);
      return;
    }
    if (step === 5) {
      if (!validateContacts()) return;
      goToStep(6);
      return;
    }
    handleSubmit();
  };

  const nextDisabled =
    step === 1
      ? !selectedService
      : step === 2
        ? !selectedMaster
        : step === 3
          ? !date
          : step === 4
            ? !time
            : step === 6
              ? !selectedService || !selectedMaster || !date || !time
              : false;

  const submitAlert =
    errors.submit && step !== 6 ? (
      <div className="bw-alert" role="alert">
        <AlertCircle size={18} />
        <span>{errors.submit}</span>
      </div>
    ) : null;

  return (
    <section className="section section--booking" id="booking">
      <div className="container">
        <Reveal>
          <div className="booking-heading">
            <span className="eyebrow">Онлайн-запись</span>
            <h2 className="section-title">Забронируйте своё время</h2>
            <p>
              Выберите услугу, мастера и удобный слот. Подтверждение займёт меньше минуты — запись сразу
              появится в расписании барбершопа.
            </p>
          </div>
        </Reveal>

        <div className="booking-layout">
          <Reveal className="booking-info">
            <div className="booking-info-card">
              <span className="eyebrow eyebrow--light">Ваш визит</span>
              <h3>
                Продумано до мелочей — <em>от первого шага до финальной укладки</em>
              </h3>
              <p>
                Мы ценим ваше время, поэтому онлайн-запись работает круглосуточно, а администратор
                перезванивает для подтверждения в течение рабочего дня.
              </p>

              <ul className="booking-benefits">
                <li>
                  <span className="booking-benefit-icon">
                    <CalendarDays size={18} />
                  </span>
                  <div>
                    <strong>Свободные слоты в реальном времени</strong>
                    <p>Занятое время недоступно для выбора — накладок не будет.</p>
                  </div>
                </li>
                <li>
                  <span className="booking-benefit-icon">
                    <Sparkles size={18} />
                  </span>
                  <div>
                    <strong>Только проверенные мастера</strong>
                    <p>Выбирайте барбера по опыту, специализации и отзывам.</p>
                  </div>
                </li>
                <li>
                  <span className="booking-benefit-icon">
                    <ShieldCheck size={18} />
                  </span>
                  <div>
                    <strong>Прозрачная стоимость</strong>
                    <p>Цена и длительность услуги известны до подтверждения записи.</p>
                  </div>
                </li>
              </ul>

              <div className="booking-help">
                <span className="booking-help-label">Нужна помощь с записью?</span>
                <a href={phoneHref(settings.phone)} className="booking-help-phone">
                  <Phone size={16} />
                  {settings.phone}
                </a>
                <p>{formatWorkingHours(settings.workingHours)}</p>
              </div>
            </div>
          </Reveal>

          <Reveal className="booking-wizard-wrap" delay={110}>
            <div className="bw-card" ref={wizardRef}>
              <aside className="bw-rail" aria-label="Этапы записи">
                <div className="bw-rail-top">
                  <span className="bw-rail-label">Ваша запись</span>
                  <span className="bw-rail-count">0{step} / 06</span>
                </div>

                <ol className="bw-steps">
                  {STEPS.map((item) => {
                    const isDone = item.id < step;
                    const isActive = item.id === step;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          className={`bw-step ${isActive ? 'is-active' : ''} ${isDone ? 'is-done' : ''}`}
                          onClick={() => {
                            if (isDone) {
                              clearSubmitError();
                              goToStep(item.id);
                            }
                          }}
                          disabled={!isDone}
                          aria-current={isActive ? 'step' : undefined}
                        >
                          <span className="bw-step-num">{isDone ? <Check size={13} strokeWidth={2.6} /> : item.id}</span>
                          <span>{item.label}</span>
                        </button>
                      </li>
                    );
                  })}
                </ol>

                <div className="bw-rail-summary">
                  <div className="bw-rail-service">{selectedService ? selectedService.name : 'Услуга не выбрана'}</div>
                  <dl className="bw-rail-meta">
                    <div>
                      <dt>Мастер</dt>
                      <dd>{selectedMaster ? selectedMaster.name : '—'}</dd>
                    </div>
                    <div>
                      <dt>Дата</dt>
                      <dd>{date ? formatDateShort(date) : '—'}</dd>
                    </div>
                    <div>
                      <dt>Время</dt>
                      <dd>{time || '—'}</dd>
                    </div>
                  </dl>
                  <div className="bw-rail-total">
                    <span>Стоимость</span>
                    <strong>{selectedService ? formatPrice(selectedService.price) : '—'}</strong>
                  </div>
                </div>
              </aside>

              <div className="bw-main">
                <div className="bw-mobile-progress">
                  <div className="bw-mobile-progress-top">
                    <span>
                      Шаг {step} из {STEPS.length}
                    </span>
                    <strong>{currentStep.label}</strong>
                  </div>
                  <div className="bw-progress-track">
                    <span style={{ width: `${(step / STEPS.length) * 100}%` }} />
                  </div>
                </div>

                <div className="bw-head">
                  <span className="bw-kicker">
                    Шаг 0{step} <span>/ 06</span>
                  </span>
                  <h3>{currentStep.title}</h3>
                  <p>{currentStep.subtitle}</p>
                </div>

                <div className="bw-content">
                  {submitAlert}

                  {step === 1 && (
                    <>
                      {activeServices.length === 0 ? (
                        <div className="bw-empty">
                          <h4>Нет доступных услуг</h4>
                          <p>Пожалуйста, позвоните нам — администратор поможет подобрать услугу.</p>
                        </div>
                      ) : (
                        <div className="bw-service-grid" role="radiogroup" aria-label="Выбор услуги">
                          {activeServices.map((service) => {
                            const selected = serviceId === service.id;
                            return (
                              <button
                                key={service.id}
                                type="button"
                                role="radio"
                                aria-checked={selected}
                                className={`bw-service ${selected ? 'is-selected' : ''}`}
                                onClick={() => handleSelectService(service.id)}
                              >
                                <span className="bw-service-top">
                                  <span className="bw-service-cat">{service.category}</span>
                                  <span className="bw-radio" aria-hidden="true">
                                    {selected && <Check size={12} strokeWidth={3} />}
                                  </span>
                                </span>
                                <span className="bw-service-name">{service.name}</span>
                                <span className="bw-service-meta">
                                  <Clock size={12} strokeWidth={1.9} />
                                  {formatDurationLabel(service.duration)}
                                </span>
                                <span className="bw-service-price">{formatPrice(service.price)}</span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </>
                  )}

                  {step === 2 && (
                    <>
                      {activeMasters.length === 0 ? (
                        <div className="bw-empty">
                          <h4>Мастера временно недоступны</h4>
                          <p>Позвоните нам, и администратор подберёт ближайшее свободное время.</p>
                        </div>
                      ) : (
                        <div className="bw-masters" role="radiogroup" aria-label="Выбор мастера">
                          {activeMasters.map((master) => {
                            const selected = masterId === master.id;
                            return (
                              <button
                                key={master.id}
                                type="button"
                                role="radio"
                                aria-checked={selected}
                                className={`bw-master ${selected ? 'is-selected' : ''}`}
                                onClick={() => handleSelectMaster(master.id)}
                              >
                                <img src={imagePath(master.photo)} alt="" className="bw-master-photo" />
                                <span className="bw-master-info">
                                  <strong>{master.name}</strong>
                                  <span>
                                    {master.role} · {formatExperience(master.experience)}
                                  </span>
                                </span>
                                <span className="bw-radio" aria-hidden="true">
                                  {selected && <Check size={12} strokeWidth={3} />}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                      <p className="bw-hint">
                        Сомневаетесь в выборе? Администратор поможет подобрать мастера под вашу задачу.
                      </p>
                    </>
                  )}

                  {step === 3 && selectedMaster && (
                    <>
                      <div className="bw-dates" role="radiogroup" aria-label="Выбор даты">
                        {dates.map((item) => {
                          const working = isMasterWorking(selectedMaster, item);
                          const selected = date === item;
                          const isToday = item === today;
                          return (
                            <button
                              key={item}
                              type="button"
                              role="radio"
                              aria-checked={selected}
                              disabled={!working}
                              title={working ? formatDateLong(item) : 'Мастер не работает в этот день'}
                              className={`bw-date ${selected ? 'is-selected' : ''} ${isToday ? 'is-today' : ''}`}
                              onClick={() => handleSelectDate(item)}
                            >
                              <span className="bw-date-weekday">{WEEKDAYS_SHORT[getDayIndex(item)]}</span>
                              <span className="bw-date-day">{formatDayNumber(item)}</span>
                              <span className="bw-date-month">{formatMonthShort(item)}</span>
                            </button>
                          );
                        })}
                      </div>
                      <div className="bw-legend">
                        <span>
                          <i className="bw-dot bw-dot--gold" /> Сегодня
                        </span>
                        <span>
                          <i className="bw-dot bw-dot--muted" /> Выходной мастера
                        </span>
                        <span className="bw-legend-note">
                          {date
                            ? `${selectedMaster.name} в этот день: ${getScheduleForDate(selectedMaster, date).start}–${getScheduleForDate(selectedMaster, date).end}`
                            : 'Выберите день, когда мастер работает'}
                        </span>
                      </div>
                    </>
                  )}

                  {step === 4 && selectedService && selectedMaster && date && (
                    <>
                      <div className="bw-slot-context">
                        <CalendarDays size={16} />
                        <span>{formatDateWithWeekday(date)}</span>
                        <i />
                        <span>{selectedMaster.name}</span>
                        <i />
                        <span>{formatDurationLabel(selectedService.duration)}</span>
                      </div>

                      {slots.length === 0 ? (
                        <div className="bw-empty">
                          <h4>В этот день мастер не работает</h4>
                          <p>Вернитесь на шаг назад и выберите другую дату.</p>
                        </div>
                      ) : (
                        <>
                          <div className="bw-slots" role="radiogroup" aria-label="Выбор времени">
                            {slots.map((slot) => {
                              const selected = time === slot.time;
                              return (
                                <button
                                  key={slot.time}
                                  type="button"
                                  role="radio"
                                  aria-checked={selected}
                                  disabled={!slot.available}
                                  title={slot.available ? `Выбрать ${slot.time}` : 'Это время уже занято'}
                                  className={`bw-slot ${selected ? 'is-selected' : ''}`}
                                  onClick={() => handleSelectTime(slot.time)}
                                >
                                  <span className="bw-slot-time">{slot.time}</span>
                                  {!slot.available && <span className="bw-slot-note">занято</span>}
                                </button>
                              );
                            })}
                          </div>
                          <div className="bw-slot-legend">
                            <span>
                              <i className="bw-slot-legend-free" /> Свободно
                            </span>
                            <span>
                              <i className="bw-slot-legend-busy" /> Занято
                            </span>
                            <span>
                              <i className="bw-slot-legend-selected" /> Ваш выбор
                            </span>
                            <span className="bw-slot-legend-tz">Время: Астана (UTC+5)</span>
                          </div>
                        </>
                      )}

                      {time && (
                        <p className="bw-hint">
                          Вы выбрали <strong>{formatDateWithWeekday(date)}</strong> в <strong>{time}</strong>.
                          Визит займёт около {formatDurationLabel(selectedService.duration)}.
                        </p>
                      )}
                    </>
                  )}

                  {step === 5 && (
                    <div className="bw-form">
                      <div className="bw-field">
                        <label htmlFor="bw-name">
                          Ваше имя <span className="bw-required">*</span>
                        </label>
                        <input
                          id="bw-name"
                          type="text"
                          value={clientName}
                          placeholder="Например, Алихан"
                          autoComplete="name"
                          className={errors.name ? 'has-error' : ''}
                          aria-invalid={Boolean(errors.name)}
                          aria-describedby={errors.name ? 'bw-name-error' : undefined}
                          onChange={(event) => {
                            setClientName(event.target.value);
                            if (errors.name) setErrors((previous) => ({ ...previous, name: validateName(event.target.value) }));
                          }}
                          onBlur={handleNameBlur}
                        />
                        {errors.name && (
                          <span className="bw-error" id="bw-name-error">
                            {errors.name}
                          </span>
                        )}
                      </div>

                      <div className="bw-field">
                        <label htmlFor="bw-phone">
                          Телефон <span className="bw-required">*</span>
                        </label>
                        <input
                          id="bw-phone"
                          type="tel"
                          inputMode="tel"
                          value={phone}
                          placeholder="+7 (700) 123-45-67"
                          autoComplete="tel"
                          className={errors.phone ? 'has-error' : ''}
                          aria-invalid={Boolean(errors.phone)}
                          aria-describedby={errors.phone ? 'bw-phone-error' : undefined}
                          onChange={(event) => {
                            const formatted = formatPhoneInput(event.target.value);
                            setPhone(formatted);
                            if (errors.phone) setErrors((previous) => ({ ...previous, phone: validatePhone(formatted) }));
                          }}
                          onBlur={handlePhoneBlur}
                        />
                        {errors.phone ? (
                          <span className="bw-error" id="bw-phone-error">
                            {errors.phone}
                          </span>
                        ) : (
                          <span className="bw-field-hint">На этот номер администратор перезвонит для подтверждения.</span>
                        )}
                      </div>

                      <div className="bw-field">
                        <label htmlFor="bw-comment">
                          Комментарий <span className="bw-optional">необязательно</span>
                        </label>
                        <textarea
                          id="bw-comment"
                          rows={3}
                          value={comment}
                          placeholder="Пожелания к стрижке или удобное время для звонка"
                          onChange={(event) => setComment(event.target.value)}
                        />
                      </div>

                      <p className="bw-privacy">
                        <ShieldCheck size={15} />
                        Данные используются только для оформления демонстрационной записи и не передаются третьим лицам.
                      </p>
                    </div>
                  )}

                  {step === 6 && selectedService && selectedMaster && date && time && (
                    <>
                      <div className="bw-review">
                        <div className="bw-review-row">
                          <span>Услуга</span>
                          <strong>
                            {selectedService.name}
                            <small>{formatDurationLabel(selectedService.duration)}</small>
                          </strong>
                        </div>
                        <div className="bw-review-row">
                          <span>Мастер</span>
                          <strong>
                            {selectedMaster.name}
                            <small>{selectedMaster.role}</small>
                          </strong>
                        </div>
                        <div className="bw-review-row">
                          <span>Дата и время</span>
                          <strong>
                            {formatDateWithWeekday(date)}, {time}
                            <small>{formatDateLong(date)}</small>
                          </strong>
                        </div>
                        <div className="bw-review-row">
                          <span>Клиент</span>
                          <strong>
                            {clientName.trim()}
                            <small>{phone}</small>
                          </strong>
                        </div>
                        {comment.trim() && (
                          <div className="bw-review-row">
                            <span>Комментарий</span>
                            <strong className="bw-review-comment">{comment.trim()}</strong>
                          </div>
                        )}
                        <div className="bw-review-total">
                          <span>Итого к оплате на месте</span>
                          <strong>{formatPrice(selectedService.price)}</strong>
                        </div>
                      </div>

                      <label className={`bw-consent ${errors.consent ? 'has-error' : ''}`}>
                        <input
                          type="checkbox"
                          checked={consent}
                          onChange={(event) => {
                            setConsent(event.target.checked);
                            if (event.target.checked) setErrors((previous) => ({ ...previous, consent: undefined }));
                          }}
                        />
                        <span className="bw-checkbox" aria-hidden="true">
                          {consent && <Check size={13} strokeWidth={3} />}
                        </span>
                        <span>
                          Я согласен на обработку персональных данных в демонстрационных целях и подтверждаю
                          выбранные услугу, дату и время.
                        </span>
                      </label>
                      {errors.consent && (
                        <span className="bw-error bw-error--consent" role="alert">
                          {errors.consent}
                        </span>
                      )}

                      {errors.submit && (
                        <div className="bw-alert" role="alert">
                          <AlertCircle size={18} />
                          <span>{errors.submit}</span>
                        </div>
                      )}

                      <p className="bw-privacy">
                        <ShieldCheck size={15} />
                        Оплата производится в барбершопе после оказания услуги. Запись можно перенести по телефону.
                      </p>
                    </>
                  )}
                </div>

                <div className="bw-foot">
                  {step > 1 ? (
                    <button type="button" className="bw-back" onClick={handleBack}>
                      <ArrowLeft size={17} />
                      Назад
                    </button>
                  ) : (
                    <span className="bw-foot-note">Все шаги можно изменить до подтверждения</span>
                  )}

                  <button
                    type="button"
                    className="btn btn-gold bw-next"
                    onClick={handleNext}
                    disabled={nextDisabled}
                  >
                    {step === 6 ? 'Подтвердить запись' : 'Далее'}
                    {step === 6 ? <Check size={18} /> : <ArrowRight size={18} />}
                  </button>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>

      {success && (
        <BookingSuccessModal booking={success} settings={settings} onClose={() => setSuccess(null)} />
      )}
    </section>
  );
}
