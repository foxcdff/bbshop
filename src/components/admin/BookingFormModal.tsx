import { useMemo, useState, type FormEvent } from 'react';
import { AlertCircle, CalendarDays, Check, Clock, UserRound } from 'lucide-react';
import { useStore } from '../../store/AppStore';
import { useUi } from '../../store/UiContext';
import { addDaysISO, formatDateWithWeekday, formatDurationLabel, getDayIndex, todayISO } from '../../lib/date';
import { formatPhoneInput, formatPrice, isValidPhone, phoneHref } from '../../lib/format';
import { getDaySlots, getScheduleForDate } from '../../lib/booking';
import { Modal } from '../ui/Modal';
import { Avatar } from './Avatar';
import type { NewBookingPrefill } from './adminContext';

interface BookingFormModalProps {
  initial?: NewBookingPrefill;
  onClose: () => void;
}

interface FormErrors {
  clientName?: string;
  phone?: string;
  serviceId?: string;
  masterId?: string;
  date?: string;
  time?: string;
  submit?: string;
}

export function BookingFormModal({ initial, onClose }: BookingFormModalProps) {
  const { services, masters, bookings, addBooking } = useStore();
  const { toast } = useUi();

  const today = todayISO();

  const initialMasterId =
    initial?.masterId && masters.some((master) => master.id === initial.masterId)
      ? initial.masterId
      : (masters[0]?.id ?? '');
  const initialServiceId =
    initial?.serviceId && services.some((service) => service.id === initial.serviceId)
      ? initial.serviceId
      : (services.find((service) => service.isActive)?.id ?? services[0]?.id ?? '');
  const initialDate = initial?.date && initial.date >= today ? initial.date : today;

  const [clientName, setClientName] = useState('');
  const [phone, setPhone] = useState('');
  const [serviceId, setServiceId] = useState(initialServiceId);
  const [masterId, setMasterId] = useState(initialMasterId);
  const [date, setDate] = useState(initialDate);
  const [time, setTime] = useState(() => {
    if (!initial?.time) return '';
    const master = masters.find((item) => item.id === initialMasterId);
    const service = services.find((item) => item.id === initialServiceId);
    if (!master || !service) return '';
    const slot = getDaySlots(master, initialDate, service.duration, bookings).find(
      (item) => item.time === initial.time && item.available,
    );
    return slot ? initial.time : '';
  });
  const [comment, setComment] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});

  const selectedService = services.find((service) => service.id === serviceId) ?? null;
  const selectedMaster = masters.find((master) => master.id === masterId) ?? null;

  const slots = useMemo(() => {
    if (!selectedMaster || !selectedService) return [];
    return getDaySlots(selectedMaster, date, selectedService.duration, bookings);
  }, [selectedMaster, selectedService, date, bookings]);

  const availableSlots = slots.filter((slot) => slot.available);
  const schedule = selectedMaster ? getScheduleForDate(selectedMaster, date) : null;

  const dateMin = today;
  const dateMax = addDaysISO(today, 120);

  const clearError = (key: keyof FormErrors) => {
    setErrors((previous) => (previous[key] ? { ...previous, [key]: undefined, submit: undefined } : previous));
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const next: FormErrors = {};
    if (clientName.trim().length < 2) next.clientName = 'Введите имя (минимум 2 символа)';
    if (!isValidPhone(phone)) next.phone = 'Формат: +7 (7XX) XXX-XX-XX';
    if (!selectedService) next.serviceId = 'Выберите услугу';
    if (!selectedMaster) next.masterId = 'Выберите мастера';
    if (!date) next.date = 'Укажите дату';
    else if (date < today) next.date = 'Дата уже прошла';
    if (!time) next.time = 'Выберите время';
    if (Object.keys(next).length > 0) {
      setErrors(next);
      return;
    }

    const result = addBooking({
      clientName,
      phone,
      serviceId,
      masterId,
      date,
      time,
      comment,
      source: 'admin',
    });

    if (!result.ok) {
      setErrors({ submit: result.error });
      return;
    }

    toast(`Запись ${result.booking.id} создана и подтверждена`, 'success');
    onClose();
  };

  const canSubmit = Boolean(selectedService && selectedMaster && date && time);

  return (
    <Modal
      onClose={onClose}
      size="lg"
      title="Новая запись"
      subtitle="Запись, созданная администратором, сразу получает статус «Подтверждена»."
      footer={
        <div className="adm-modal-actions adm-modal-actions--between">
          <span className="adm-modal-hint">
            {selectedService ? `К оплате: ${formatPrice(selectedService.price)}` : 'Выберите услугу'}
          </span>
          <div className="adm-modal-actions">
            <button type="button" className="adm-btn adm-btn--outline" onClick={onClose}>
              Отмена
            </button>
            <button type="submit" form="booking-create-form" className="adm-btn adm-btn--primary" disabled={!canSubmit}>
              <Check size={16} />
              Создать запись
            </button>
          </div>
        </div>
      }
    >
      <form id="booking-create-form" className="adm-form" onSubmit={handleSubmit} noValidate>
        {errors.submit && (
          <div className="adm-alert adm-alert--error" role="alert">
            <AlertCircle size={17} />
            <span>{errors.submit}</span>
          </div>
        )}

        {(services.length === 0 || masters.length === 0) && (
          <div className="adm-alert adm-alert--warning" role="alert">
            <AlertCircle size={17} />
            <span>
              {services.length === 0
                ? 'Сначала добавьте хотя бы одну услугу в разделе «Услуги».'
                : 'Сначала добавьте хотя бы одного мастера в разделе «Мастера».'}
            </span>
          </div>
        )}

        <div className="adm-form-grid">
          <label className={`adm-field ${errors.clientName ? 'has-error' : ''}`}>
            <span className="adm-label">
              Имя клиента <i>*</i>
            </span>
            <input
              className="adm-input"
              type="text"
              value={clientName}
              placeholder="Например, Алихан"
              autoFocus
              onChange={(event) => {
                setClientName(event.target.value);
                clearError('clientName');
              }}
            />
            {errors.clientName && <span className="adm-error">{errors.clientName}</span>}
          </label>

          <label className={`adm-field ${errors.phone ? 'has-error' : ''}`}>
            <span className="adm-label">
              Телефон <i>*</i>
            </span>
            <input
              className="adm-input"
              type="tel"
              inputMode="tel"
              value={phone}
              placeholder="+7 (700) 123-45-67"
              onChange={(event) => {
                setPhone(formatPhoneInput(event.target.value));
                clearError('phone');
              }}
            />
            {errors.phone && <span className="adm-error">{errors.phone}</span>}
          </label>

          <label className={`adm-field ${errors.serviceId ? 'has-error' : ''}`}>
            <span className="adm-label">
              Услуга <i>*</i>
            </span>
            <select
              className="adm-select"
              value={serviceId}
              onChange={(event) => {
                setServiceId(event.target.value);
                setTime('');
                clearError('serviceId');
              }}
            >
              {services.length === 0 && <option value="">Нет услуг</option>}
              {services.map((service) => (
                <option key={service.id} value={service.id}>
                  {service.name} · {formatPrice(service.price)} · {formatDurationLabel(service.duration)}
                  {service.isActive ? '' : ' (скрыта с сайта)'}
                </option>
              ))}
            </select>
            {errors.serviceId && <span className="adm-error">{errors.serviceId}</span>}
          </label>

          <label className={`adm-field ${errors.masterId ? 'has-error' : ''}`}>
            <span className="adm-label">
              Мастер <i>*</i>
            </span>
            <select
              className="adm-select"
              value={masterId}
              onChange={(event) => {
                setMasterId(event.target.value);
                setTime('');
                clearError('masterId');
              }}
            >
              {masters.length === 0 && <option value="">Нет мастеров</option>}
              {masters.map((master) => (
                <option key={master.id} value={master.id}>
                  {master.name} — {master.role}
                  {master.onlineEnabled ? '' : ' (онлайн-запись отключена)'}
                </option>
              ))}
            </select>
            {errors.masterId && <span className="adm-error">{errors.masterId}</span>}
          </label>

          <label className={`adm-field ${errors.date ? 'has-error' : ''}`}>
            <span className="adm-label">
              Дата визита <i>*</i>
            </span>
            <input
              className="adm-input"
              type="date"
              value={date}
              min={dateMin}
              max={dateMax}
              onChange={(event) => {
                setDate(event.target.value);
                setTime('');
                clearError('date');
              }}
            />
            {errors.date ? (
              <span className="adm-error">{errors.date}</span>
            ) : (
              date && (
                <span className="adm-hint">
                  <CalendarDays size={13} />
                  {formatDateWithWeekday(date)}
                  {schedule &&
                    (schedule.enabled
                      ? ` · смена мастера ${schedule.start}–${schedule.end}`
                      : ' · мастер не работает в этот день')}
                </span>
              )
            )}
          </label>

          <div className="adm-field">
            <span className="adm-label">
              Параметры визита
            </span>
            <div className="adm-field-static">
              <span className="adm-chip">
                <UserRound size={13} />
                {selectedMaster ? selectedMaster.name : 'Мастер не выбран'}
              </span>
              {selectedService && (
                <span className="adm-chip">
                  <Clock size={13} />
                  {formatDurationLabel(selectedService.duration)}
                </span>
              )}
            </div>
          </div>

          <div className={`adm-field adm-field--full ${errors.time ? 'has-error' : ''}`}>
            <span className="adm-label">
              Время визита <i>*</i>
            </span>
            {!selectedMaster || !selectedService ? (
              <p className="adm-empty-inline">Выберите услугу и мастера, чтобы увидеть свободные слоты.</p>
            ) : !schedule?.enabled ? (
              <p className="adm-empty-inline">
                {selectedMaster.name} не работает {getDayIndex(date) >= 0 ? formatDateWithWeekday(date).toLowerCase() : 'в этот день'}.
                Выберите другую дату или другого мастера.
              </p>
            ) : availableSlots.length === 0 ? (
              <p className="adm-empty-inline">
                На эту дату свободных слотов нет. Попробуйте выбрать другое время, дату или мастера.
              </p>
            ) : (
              <div className="adm-slot-grid" role="radiogroup" aria-label="Свободное время">
                {availableSlots.map((slot) => (
                  <button
                    key={slot.time}
                    type="button"
                    role="radio"
                    aria-checked={time === slot.time}
                    className={`adm-slot ${time === slot.time ? 'is-selected' : ''}`}
                    onClick={() => {
                      setTime(slot.time);
                      clearError('time');
                    }}
                  >
                    {slot.time}
                  </button>
                ))}
              </div>
            )}
            {errors.time && <span className="adm-error">{errors.time}</span>}
          </div>

          <label className="adm-field adm-field--full">
            <span className="adm-label">
              Комментарий <small>необязательно</small>
            </span>
            <textarea
              className="adm-textarea"
              rows={2}
              value={comment}
              placeholder="Пожелания клиента, детали визита или кто записал"
              onChange={(event) => setComment(event.target.value)}
            />
          </label>
        </div>

        {clientName.trim() && isValidPhone(phone) && (
          <div className="adm-form-preview">
            <Avatar name={clientName} size="sm" />
            <div>
              <strong>{clientName.trim()}</strong>
              <a href={phoneHref(phone)}>{phone}</a>
            </div>
            {selectedService && selectedMaster && date && time && (
              <span className="adm-form-preview-slot">
                {formatDateWithWeekday(date)} · {time} · {selectedMaster.name}
              </span>
            )}
          </div>
        )}
      </form>
    </Modal>
  );
}
