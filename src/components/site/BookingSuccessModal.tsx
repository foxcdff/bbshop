import { CalendarPlus, Check, X } from 'lucide-react';
import type { Booking, Settings } from '../../types';
import { Modal } from '../ui/Modal';
import { formatDateFullWithWeekday, formatDurationLabel } from '../../lib/date';
import { firstName, formatPrice } from '../../lib/format';
import { downloadBookingIcs } from '../../lib/downloads';

interface BookingSuccessModalProps {
  booking: Booking;
  settings: Settings;
  onClose: () => void;
}

export function BookingSuccessModal({ booking, settings, onClose }: BookingSuccessModalProps) {
  return (
    <Modal
      onClose={onClose}
      size="md"
      hideClose
      className="booking-success-modal"
      ariaLabel="Запись успешно оформлена"
    >
      <button type="button" className="success-close" onClick={onClose} aria-label="Закрыть окно">
        <X size={18} />
      </button>

      <div className="success-top">
        <div className="success-check" aria-hidden="true">
          <Check size={30} strokeWidth={2.4} />
        </div>
        <span className="eyebrow">Запись оформлена</span>
        <h2 className="success-title">Отличный выбор, {firstName(booking.clientName)}!</h2>
        <p className="success-lead">
          Заявка №{booking.id} принята. Администратор позвонит по номеру {booking.phone}, чтобы подтвердить
          визит и ответить на вопросы.
        </p>
      </div>

      <div className="success-ticket">
        <div className="success-ticket-head">
          <div>
            <span>Номер записи</span>
            <strong>{booking.id}</strong>
          </div>
          <span className="success-status">Ожидает подтверждения</span>
        </div>

        <dl className="success-details">
          <div>
            <dt>Услуга</dt>
            <dd>{booking.serviceName}</dd>
          </div>
          <div>
            <dt>Мастер</dt>
            <dd>{booking.masterName}</dd>
          </div>
          <div>
            <dt>Дата</dt>
            <dd>{formatDateFullWithWeekday(booking.date)}</dd>
          </div>
          <div>
            <dt>Время</dt>
            <dd>
              {booking.time} <small>· {formatDurationLabel(booking.duration)}</small>
            </dd>
          </div>
          <div>
            <dt>Клиент</dt>
            <dd>{booking.clientName}</dd>
          </div>
          <div>
            <dt>Стоимость</dt>
            <dd className="success-price">{formatPrice(booking.price)}</dd>
          </div>
        </dl>
      </div>

      <div className="success-actions">
        <button type="button" className="btn btn-gold" onClick={onClose}>
          Отлично
        </button>
        <button type="button" className="btn btn-outline-dark" onClick={() => downloadBookingIcs(booking, settings)}>
          <CalendarPlus size={17} />
          В календарь
        </button>
      </div>

      <p className="success-note">
        Запись уже доступна в{' '}
        <a href={`${import.meta.env.BASE_URL}admin`} target="_blank" rel="noopener noreferrer">
          админ-панели
        </a>{' '}
        в разделе «Записи». Это демонстрационные данные.
      </p>
    </Modal>
  );
}
