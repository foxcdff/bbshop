import { useMemo, useState, type MouseEvent, type ReactNode } from 'react';
import {
  ArrowUpDown,
  Ban,
  Check,
  CheckCheck,
  ClipboardList,
  Download,
  Eye,
  Plus,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import type { Booking, BookingStatus } from '../../types';
import { useStore } from '../../store/AppStore';
import { useUi } from '../../store/UiContext';
import {
  addDaysISO,
  addMinutesToTime,
  formatDateWithWeekday,
  formatDurationLabel,
  todayISO,
} from '../../lib/date';
import { formatPrice, phoneHref } from '../../lib/format';
import { STATUS_LABELS } from '../../lib/booking';
import { downloadBookingsCsv } from '../../lib/downloads';
import { Avatar } from '../../components/admin/Avatar';
import { StatusBadge } from '../../components/admin/StatusBadge';
import { BookingDetailsModal } from '../../components/admin/BookingDetailsModal';
import { useBookingActions } from '../../components/admin/useBookingActions';
import { useAdminOutlet } from '../../components/admin/adminContext';

type StatusFilter = 'all' | BookingStatus;
type DateMode = 'all' | 'today' | 'tomorrow' | 'week' | 'custom';

const STATUS_TABS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'Все' },
  { value: 'pending', label: 'Ожидают' },
  { value: 'confirmed', label: 'Подтверждены' },
  { value: 'completed', label: 'Выполнены' },
  { value: 'cancelled', label: 'Отменены' },
];

const DATE_MODES: { value: DateMode; label: string }[] = [
  { value: 'all', label: 'Все даты' },
  { value: 'today', label: 'Сегодня' },
  { value: 'tomorrow', label: 'Завтра' },
  { value: 'week', label: '7 дней' },
];

export function BookingsPage() {
  const { bookings, masters } = useStore();
  const { toast } = useUi();
  const { changeStatus } = useBookingActions();
  const { openNewBooking } = useAdminOutlet();

  const today = todayISO();

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<StatusFilter>('all');
  const [masterId, setMasterId] = useState('all');
  const [dateMode, setDateMode] = useState<DateMode>('all');
  const [customDate, setCustomDate] = useState('');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [detailsId, setDetailsId] = useState<string | null>(null);

  const baseFiltered = useMemo(() => {
    const query = search.trim().toLowerCase();
    const queryDigits = query.replace(/\D/g, '');
    const tomorrow = addDaysISO(today, 1);
    const weekEnd = addDaysISO(today, 6);

    return bookings.filter((booking) => {
      if (masterId !== 'all' && booking.masterId !== masterId) return false;

      if (dateMode === 'today' && booking.date !== today) return false;
      if (dateMode === 'tomorrow' && booking.date !== tomorrow) return false;
      if (dateMode === 'week' && (booking.date < today || booking.date > weekEnd)) return false;
      if (dateMode === 'custom' && booking.date !== customDate) return false;

      if (query) {
        const nameMatch = booking.clientName.toLowerCase().includes(query);
        const idMatch = booking.id.toLowerCase().includes(query);
        const phoneMatch = queryDigits.length > 0 && booking.phone.replace(/\D/g, '').includes(queryDigits);
        if (!nameMatch && !idMatch && !phoneMatch) return false;
      }

      return true;
    });
  }, [bookings, customDate, dateMode, masterId, search, today]);

  const statusCounts = useMemo(() => {
    const counts: Record<StatusFilter, number> = {
      all: baseFiltered.length,
      pending: 0,
      confirmed: 0,
      completed: 0,
      cancelled: 0,
    };
    for (const booking of baseFiltered) counts[booking.status] += 1;
    return counts;
  }, [baseFiltered]);

  const filtered = useMemo(() => {
    const list = status === 'all' ? baseFiltered : baseFiltered.filter((booking) => booking.status === status);
    const direction = sortDir === 'asc' ? 1 : -1;
    return [...list].sort((a, b) => {
      const dateCompare = a.date === b.date ? 0 : a.date < b.date ? -1 : 1;
      if (dateCompare !== 0) return dateCompare * direction;
      const timeCompare = a.time.localeCompare(b.time);
      if (timeCompare !== 0) return timeCompare * direction;
      return a.id.localeCompare(b.id);
    });
  }, [baseFiltered, sortDir, status]);

  const hasFilters =
    search.trim() !== '' || status !== 'all' || masterId !== 'all' || dateMode !== 'all';

  const resetFilters = () => {
    setSearch('');
    setStatus('all');
    setMasterId('all');
    setDateMode('all');
    setCustomDate('');
  };

  const handleExport = () => {
    if (filtered.length === 0) {
      toast('Нет записей для экспорта', 'info');
      return;
    }
    downloadBookingsCsv(filtered);
    toast(`Экспортировано записей: ${filtered.length}`, 'success');
  };

  const selectedBooking = detailsId ? bookings.find((booking) => booking.id === detailsId) ?? null : null;

  const renderActions = (booking: Booking, variant: 'icons' | 'text') => {
    const stop = (event: MouseEvent) => event.stopPropagation();

    const detailsButton =
      variant === 'icons' ? (
        <button
          type="button"
          className="adm-act adm-act--ghost"
          onClick={() => setDetailsId(booking.id)}
          title="Подробности записи"
          aria-label={`Подробности записи ${booking.id}`}
        >
          <Eye size={17} />
        </button>
      ) : (
        <button type="button" className="adm-btn adm-btn--outline adm-btn--sm" onClick={() => setDetailsId(booking.id)}>
          <Eye size={15} />
          Подробности
        </button>
      );

    if (booking.status === 'pending') {
      return (
        <div className={`adm-row-actions adm-row-actions--${variant}`}>
          {variant === 'icons' ? (
            <>
              <button
                type="button"
                className="adm-act adm-act--success"
                onClick={(event) => {
                  stop(event);
                  void changeStatus(booking, 'confirmed');
                }}
                title="Принять запись"
                aria-label={`Принять запись ${booking.id}`}
              >
                <Check size={17} />
              </button>
              <button
                type="button"
                className="adm-act adm-act--danger"
                onClick={(event) => {
                  stop(event);
                  void changeStatus(booking, 'cancelled');
                }}
                title="Отклонить заявку"
                aria-label={`Отклонить заявку ${booking.id}`}
              >
                <X size={17} />
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className="adm-btn adm-btn--success adm-btn--sm"
                onClick={() => void changeStatus(booking, 'confirmed')}
              >
                <Check size={15} />
                Принять
              </button>
              <button
                type="button"
                className="adm-btn adm-btn--danger-soft adm-btn--sm"
                onClick={() => void changeStatus(booking, 'cancelled')}
              >
                <X size={15} />
                Отклонить
              </button>
            </>
          )}
          {detailsButton}
        </div>
      );
    }

    if (booking.status === 'confirmed') {
      return (
        <div className={`adm-row-actions adm-row-actions--${variant}`}>
          {variant === 'icons' ? (
            <>
              <button
                type="button"
                className="adm-act adm-act--success"
                onClick={(event) => {
                  stop(event);
                  void changeStatus(booking, 'completed');
                }}
                title="Отметить выполненной"
                aria-label={`Отметить запись ${booking.id} выполненной`}
              >
                <CheckCheck size={17} />
              </button>
              <button
                type="button"
                className="adm-act adm-act--danger"
                onClick={(event) => {
                  stop(event);
                  void changeStatus(booking, 'cancelled');
                }}
                title="Отменить запись"
                aria-label={`Отменить запись ${booking.id}`}
              >
                <Ban size={16} />
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className="adm-btn adm-btn--success adm-btn--sm"
                onClick={() => void changeStatus(booking, 'completed')}
              >
                <CheckCheck size={15} />
                Завершить
              </button>
              <button
                type="button"
                className="adm-btn adm-btn--danger-soft adm-btn--sm"
                onClick={() => void changeStatus(booking, 'cancelled')}
              >
                <Ban size={15} />
                Отменить
              </button>
            </>
          )}
          {detailsButton}
        </div>
      );
    }

    return <div className={`adm-row-actions adm-row-actions--${variant}`}>{detailsButton}</div>;
  };

  let emptyState: ReactNode = null;
  if (filtered.length === 0) {
    emptyState = (
      <div className="adm-empty">
        <span className="adm-empty-icon">
          <ClipboardList size={26} />
        </span>
        <strong>{hasFilters ? 'По вашему запросу записей не найдено' : 'Записей пока нет'}</strong>
        <p>
          {hasFilters
            ? 'Попробуйте изменить условия поиска или сбросить фильтры.'
            : 'Создайте первую запись вручную или дождитесь онлайн-заявки с сайта.'}
        </p>
        <div className="adm-empty-actions">
          {hasFilters ? (
            <button type="button" className="adm-btn adm-btn--outline" onClick={resetFilters}>
              <RotateCcw size={15} />
              Сбросить фильтры
            </button>
          ) : (
            <button type="button" className="adm-btn adm-btn--primary" onClick={() => openNewBooking()}>
              <Plus size={16} />
              Новая запись
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="adm-page">
      <div className="adm-page-head">
        <div>
          <h2 className="adm-page-title">
            Записи <span className="adm-count-pill">{bookings.length}</span>
          </h2>
          <p className="adm-page-subtitle">
            Подтверждайте заявки, завершайте визиты и следите за расписанием. Время указано по Астане (UTC+5).
          </p>
        </div>
        <div className="adm-page-head-actions">
          <button type="button" className="adm-btn adm-btn--outline" onClick={handleExport} disabled={filtered.length === 0}>
            <Download size={16} />
            Экспорт CSV
          </button>
        </div>
      </div>

      <div className="adm-filter-card">
        <div className="adm-filter-row">
          <label className="adm-search">
            <Search size={17} />
            <input
              type="search"
              value={search}
              placeholder="Поиск по имени, телефону или номеру записи"
              aria-label="Поиск по имени, телефону или номеру записи"
              onChange={(event) => setSearch(event.target.value)}
            />
            {search && (
              <button type="button" className="adm-search-clear" onClick={() => setSearch('')} aria-label="Очистить поиск">
                <X size={15} />
              </button>
            )}
          </label>

          <label className="adm-filter-select">
            <span>Мастер</span>
            <select className="adm-select" value={masterId} onChange={(event) => setMasterId(event.target.value)}>
              <option value="all">Все мастера</option>
              {masters.map((master) => (
                <option key={master.id} value={master.id}>
                  {master.name}
                </option>
              ))}
            </select>
          </label>

          <label className="adm-filter-select adm-filter-select--date">
            <span>Дата</span>
            <input
              type="date"
              className="adm-input"
              value={customDate}
              aria-label="Выбрать конкретную дату"
              onChange={(event) => {
                const value = event.target.value;
                setCustomDate(value);
                setDateMode(value ? 'custom' : 'all');
              }}
            />
          </label>
        </div>

        <div className="adm-filter-row adm-filter-row--bottom">
          <div className="adm-chip-group" role="group" aria-label="Быстрый выбор даты">
            {DATE_MODES.map((mode) => (
              <button
                key={mode.value}
                type="button"
                className={`adm-chip-btn ${dateMode === mode.value ? 'is-active' : ''}`}
                onClick={() => {
                  setDateMode(mode.value);
                  setCustomDate('');
                }}
              >
                {mode.label}
              </button>
            ))}
            {dateMode === 'custom' && customDate && (
              <span className="adm-chip adm-chip--active">{formatDateWithWeekday(customDate)}</span>
            )}
          </div>

          <div className="adm-filter-row-end">
            <button
              type="button"
              className="adm-btn adm-btn--ghost adm-btn--sm"
              onClick={() => setSortDir((previous) => (previous === 'asc' ? 'desc' : 'asc'))}
              title="Изменить направление сортировки"
            >
              <ArrowUpDown size={15} />
              {sortDir === 'asc' ? 'Сначала ближайшие' : 'Сначала поздние'}
            </button>
            {hasFilters && (
              <button type="button" className="adm-btn adm-btn--ghost adm-btn--sm" onClick={resetFilters}>
                <RotateCcw size={15} />
                Сбросить
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="adm-tabs" role="tablist" aria-label="Фильтр по статусу">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={status === tab.value}
            className={`adm-tab ${status === tab.value ? 'is-active' : ''} ${tab.value !== 'all' ? `adm-tab--${tab.value}` : ''}`}
            onClick={() => setStatus(tab.value)}
          >
            {tab.label}
            <span>{statusCounts[tab.value]}</span>
          </button>
        ))}
      </div>

      <div className="adm-card adm-table-card">
        {filtered.length === 0 ? (
          emptyState
        ) : (
          <>
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Клиент</th>
                    <th>Телефон</th>
                    <th>Услуга</th>
                    <th>Мастер</th>
                    <th>Дата</th>
                    <th>Время</th>
                    <th>Стоимость</th>
                    <th>Статус</th>
                    <th className="adm-th-actions">Действия</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((booking) => (
                    <tr key={booking.id}>
                      <td>
                        <div className="adm-client-cell">
                          <Avatar name={booking.clientName} size="sm" />
                          <div>
                            <strong>{booking.clientName}</strong>
                            <span>
                              {booking.id} · {booking.source === 'online' ? 'онлайн-запись' : 'администратор'}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <a href={phoneHref(booking.phone)} className="adm-phone-link">
                          {booking.phone}
                        </a>
                      </td>
                      <td>
                        <div className="adm-cell-stack">
                          <strong>{booking.serviceName}</strong>
                          <span>{formatDurationLabel(booking.duration)}</span>
                        </div>
                      </td>
                      <td>
                        <span className="adm-master-name">{booking.masterName}</span>
                      </td>
                      <td>
                        <div className="adm-cell-stack">
                          <strong>{formatDateWithWeekday(booking.date)}</strong>
                          <span>{booking.date === today ? 'сегодня' : booking.date.slice(0, 4)}</span>
                        </div>
                      </td>
                      <td>
                        <div className="adm-cell-stack">
                          <strong>{booking.time}</strong>
                          <span>до {addMinutesToTime(booking.time, booking.duration)}</span>
                        </div>
                      </td>
                      <td className="adm-price-cell">{formatPrice(booking.price)}</td>
                      <td>
                        <StatusBadge status={booking.status} />
                      </td>
                      <td>
                        <div className="adm-row-actions adm-row-actions--icons">{renderActions(booking, 'icons')}</div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="adm-booking-cards">
              {filtered.map((booking) => (
                <article className={`adm-booking-card adm-booking-card--${booking.status}`} key={booking.id}>
                  <div className="adm-booking-card-head">
                    <span className="adm-booking-card-id">
                      {booking.id} · {booking.source === 'online' ? 'онлайн' : 'админ'}
                    </span>
                    <StatusBadge status={booking.status} />
                  </div>

                  <div className="adm-booking-card-client">
                    <Avatar name={booking.clientName} size="md" />
                    <div>
                      <strong>{booking.clientName}</strong>
                      <a href={phoneHref(booking.phone)}>{booking.phone}</a>
                    </div>
                  </div>

                  <dl className="adm-booking-card-grid">
                    <div>
                      <dt>Услуга</dt>
                      <dd>
                        {booking.serviceName} · {formatDurationLabel(booking.duration)}
                      </dd>
                    </div>
                    <div>
                      <dt>Мастер</dt>
                      <dd>{booking.masterName}</dd>
                    </div>
                    <div>
                      <dt>Дата и время</dt>
                      <dd>
                        {formatDateWithWeekday(booking.date)}, {booking.time}–{addMinutesToTime(booking.time, booking.duration)}
                      </dd>
                    </div>
                    <div>
                      <dt>Стоимость</dt>
                      <dd className="adm-booking-card-price">{formatPrice(booking.price)}</dd>
                    </div>
                  </dl>

                  {renderActions(booking, 'text')}
                </article>
              ))}
            </div>

            <footer className="adm-table-foot">
              Показано {filtered.length} из {bookings.length} записей
              {status !== 'all' && ` · статус: «${STATUS_LABELS[status]}»`}
              {masterId !== 'all' && ` · мастер: ${masters.find((master) => master.id === masterId)?.name ?? '—'}`}
            </footer>
          </>
        )}
      </div>

      {selectedBooking && (
        <BookingDetailsModal booking={selectedBooking} onClose={() => setDetailsId(null)} />
      )}
    </div>
  );
}
