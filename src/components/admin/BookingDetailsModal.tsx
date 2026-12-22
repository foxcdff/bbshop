import { Phone } from 'lucide-react';
import type { Booking } from '../../types';
import { useStore } from '../../store/AppStore';
import {
  formatDateFullWithWeekday,
  formatDateTimeLong,
  formatDateTimeShort,
  formatDurationLabel,
  formatTimeRange,
} from '../../lib/date';
import { formatPrice, phoneHref } from '../../lib/format';
import { STATUS_LABELS } from '../../lib/booking';
import { Modal } from '../ui/Modal';
import { Avatar } from './Avatar';
import { StatusBadge } from './StatusBadge';
import { useBookingActions } from './useBookingActions';

interface BookingDetailsModalProps {
  booking: Booking;
  onClose: () => void;
}

export function BookingDetailsModal({ booking: initialBooking, onClose }: BookingDetailsModalProps) {
  const { bookings } = useStore();
  const { changeStatus } = useBookingActions();
  const booking = bookings.find((item) => item.id === initialBooking.id) ?? initialBooking;

  const footer = (
    <div className="adm-modal-actions">
      {booking.status === 'pending' && (
        <>
          <button type="button" className="adm-btn adm-btn--danger-soft" onClick={() => void changeStatus(booking, 'cancelled')}>
            Отклонить заявку
          </button>
          <button type="button" className="adm-btn adm-btn--primary" onClick={() => void changeStatus(booking, 'confirmed')}>
            Принять запись
          </button>
        </>
      )}
      {booking.status === 'confirmed' && (
        <>
          <button type="button" className="adm-btn adm-btn--danger-soft" onClick={() => void changeStatus(booking, 'cancelled')}>
            Отменить запись
          </button>
          <button type="button" className="adm-btn adm-btn--success" onClick={() => void changeStatus(booking, 'completed')}>
            Отметить выполненной
          </button>
        </>
      )}
      {(booking.status === 'completed' || booking.status === 'cancelled') && (
        <button type="button" className="adm-btn adm-btn--outline" onClick={onClose}>
          Закрыть
        </button>
      )}
    </div>
  );

  return (
    <Modal
      onClose={onClose}
      size="lg"
      title={`Запись ${booking.id}`}
      subtitle={`Создана ${formatDateTimeShort(booking.createdAt)} · ${booking.source === 'online' ? 'онлайн-запись' : 'добавлена администратором'}`}
      footer={footer}
    >
      <div className="adm-details">
        <div className="adm-details-top">
          <div className="adm-details-client">
            <Avatar name={booking.clientName} size="lg" />
            <div>
              <strong>{booking.clientName}</strong>
              <a href={phoneHref(booking.phone)} className="adm-phone-link">
                <Phone size={14} />
                {booking.phone}
              </a>
            </div>
          </div>
          <StatusBadge status={booking.status} />
        </div>

        <dl className="adm-details-grid">
          <div>
            <dt>Услуга</dt>
            <dd>
              {booking.serviceName}
              <small>{formatDurationLabel(booking.duration)}</small>
            </dd>
          </div>
          <div>
            <dt>Мастер</dt>
            <dd>
              {booking.masterName}
              <small>Барбер</small>
            </dd>
          </div>
          <div>
            <dt>Дата</dt>
            <dd>{formatDateFullWithWeekday(booking.date)}</dd>
          </div>
          <div>
            <dt>Время</dt>
            <dd>
              {formatTimeRange(booking.time, booking.duration)}
              <small>Время местное (UTC+5)</small>
            </dd>
          </div>
          <div>
            <dt>Стоимость</dt>
            <dd className="adm-details-price">{formatPrice(booking.price)}</dd>
          </div>
          <div>
            <dt>Источник</dt>
            <dd>{booking.source === 'online' ? 'Онлайн-запись' : 'Админ-панель'}</dd>
          </div>
        </dl>

        {booking.comment && (
          <div className="adm-details-comment">
            <span>Комментарий клиента</span>
            <p>{booking.comment}</p>
          </div>
        )}

        <div className="adm-history">
          <h4>История записи</h4>
          <ol className="adm-history-list">
            {booking.history.map((event, index) => (
              <li key={`${event.status}-${index}`} className={`adm-history-item adm-history-item--${event.status}`}>
                <span className="adm-history-dot" aria-hidden="true" />
                <div>
                  <strong>{STATUS_LABELS[event.status]}</strong>
                  <span>{formatDateTimeLong(event.at)}</span>
                  {event.note && <p>{event.note}</p>}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </Modal>
  );
}
