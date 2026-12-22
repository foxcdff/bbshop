import { Fragment, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, CalendarDays, Plus } from 'lucide-react';
import type { Booking } from '../../types';
import { useStore } from '../../store/AppStore';
import {
  addDaysISO,
  formatDateFullWithWeekday,
  formatDateWithWeekday,
  formatDayNumber,
  formatMonthShort,
  formatWeekRange,
  getDayIndex,
  minutesToTime,
  startOfWeekISO,
  timeToMinutes,
  todayISO,
  WEEKDAYS_FULL,
} from '../../lib/date';
import { firstName } from '../../lib/format';
import { getScheduleForDate, STATUS_LABELS } from '../../lib/booking';
import { Avatar } from '../../components/admin/Avatar';
import { BookingDetailsModal } from '../../components/admin/BookingDetailsModal';
import { useAdminOutlet } from '../../components/admin/adminContext';

type CalendarMode = 'week' | 'day';

const LEGEND_ITEMS = ['pending', 'confirmed', 'completed', 'cancelled'] as const;

export function CalendarPage() {
  const { bookings, masters, settings } = useStore();
  const { openNewBooking } = useAdminOutlet();

  const today = todayISO();
  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();

  const [mode, setMode] = useState<CalendarMode>('week');
  const [anchorDate, setAnchorDate] = useState(today);
  const [detailsId, setDetailsId] = useState<string | null>(null);

  const hours = useMemo(() => {
    let minStart = 24 * 60;
    let maxEnd = 0;
    for (const master of masters) {
      for (const day of master.schedule) {
        if (!day.enabled) continue;
        minStart = Math.min(minStart, timeToMinutes(day.start));
        maxEnd = Math.max(maxEnd, timeToMinutes(day.end));
      }
    }
    if (minStart >= maxEnd) {
      for (const day of settings.workingHours) {
        if (!day.enabled) continue;
        minStart = Math.min(minStart, timeToMinutes(day.start));
        maxEnd = Math.max(maxEnd, timeToMinutes(day.end));
      }
    }
    if (minStart >= maxEnd) return Array.from({ length: 12 }, (_, index) => 10 + index);
    const startHour = Math.floor(minStart / 60);
    const endHour = Math.ceil(maxEnd / 60);
    const list: number[] = [];
    for (let hour = startHour; hour < endHour; hour += 1) list.push(hour);
    return list;
  }, [masters, settings.workingHours]);

  const weekStart = startOfWeekISO(anchorDate);
  const weekDays = useMemo(() => Array.from({ length: 7 }, (_, index) => addDaysISO(weekStart, index)), [weekStart]);

  const canAddAt = (dateISO: string, hour: number): boolean => {
    if (dateISO > today) return true;
    if (dateISO < today) return false;
    return hour * 60 >= nowMinutes;
  };

  const shiftDate = (direction: 1 | -1) => {
    setAnchorDate((previous) => addDaysISO(previous, direction * (mode === 'week' ? 7 : 1)));
  };

  const cellBookings = (dateISO: string, hour: number, masterId: string | null): Booking[] =>
    bookings
      .filter((booking) => {
        if (booking.date !== dateISO) return false;
        if (masterId && booking.masterId !== masterId) return false;
        const start = timeToMinutes(booking.time);
        return start >= hour * 60 && start < (hour + 1) * 60;
      })
      .sort((a, b) => a.time.localeCompare(b.time));

  const weekBookingsCount = (dateISO: string): number =>
    bookings.filter((booking) => booking.date === dateISO && booking.status !== 'cancelled').length;

  const addFromCell = (dateISO: string, hour: number, masterId?: string) => {
    if (!canAddAt(dateISO, hour)) return;
    openNewBooking({ date: dateISO, time: `${String(hour).padStart(2, '0')}:00`, masterId });
  };

  const selectedBooking = detailsId ? bookings.find((booking) => booking.id === detailsId) ?? null : null;

  const renderChip = (booking: Booking, showMaster: boolean) => (
    <button
      key={booking.id}
      type="button"
      className={`adm-cal-chip adm-cal-chip--${booking.status}`}
      title={`${booking.time} · ${booking.clientName} · ${booking.serviceName} · ${booking.masterName} · ${STATUS_LABELS[booking.status]}`}
      onClick={(event) => {
        event.stopPropagation();
        setDetailsId(booking.id);
      }}
    >
      <span className="adm-cal-chip-time">{booking.time}</span>
      <span className="adm-cal-chip-text">
        {firstName(booking.clientName)} · {booking.serviceName}
      </span>
      {showMaster && <span className="adm-cal-chip-master">{booking.masterName}</span>}
    </button>
  );

  const dayBookingsCount = bookings.filter(
    (booking) => booking.date === anchorDate && booking.status !== 'cancelled',
  ).length;

  return (
    <div className="adm-page">
      <div className="adm-page-head">
        <div>
          <h2 className="adm-page-title">Календарь записей</h2>
          <p className="adm-page-subtitle">
            Нажмите на свободную ячейку, чтобы создать запись, или на запись, чтобы открыть её подробности.
          </p>
        </div>
      </div>

      <div className="adm-cal-toolbar">
        <div className="adm-cal-toolbar-nav">
          <button type="button" className="adm-btn adm-btn--outline adm-btn--icon" onClick={() => shiftDate(-1)} aria-label="Предыдущий период">
            <ChevronLeft size={18} />
          </button>
          <button type="button" className="adm-btn adm-btn--outline" onClick={() => setAnchorDate(today)}>
            Сегодня
          </button>
          <button type="button" className="adm-btn adm-btn--outline adm-btn--icon" onClick={() => shiftDate(1)} aria-label="Следующий период">
            <ChevronRight size={18} />
          </button>

          <div className="adm-cal-period">
            <strong>
              {mode === 'week' ? formatWeekRange(weekStart) : formatDateFullWithWeekday(anchorDate)}
            </strong>
            <span>
              {mode === 'week'
                ? `Записей за неделю: ${weekDays.reduce((sum, day) => sum + weekBookingsCount(day), 0)}`
                : `Записей в этот день: ${dayBookingsCount}`}
            </span>
          </div>
        </div>

        <div className="adm-cal-toolbar-right">
          <label className="adm-cal-date-input">
            <CalendarDays size={16} />
            <input
              type="date"
              value={anchorDate}
              aria-label="Перейти к дате"
              onChange={(event) => {
                if (event.target.value) setAnchorDate(event.target.value);
              }}
            />
          </label>

          <div className="adm-segmented" role="tablist" aria-label="Режим календаря">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'week'}
              className={mode === 'week' ? 'is-active' : ''}
              onClick={() => setMode('week')}
            >
              Неделя
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'day'}
              className={mode === 'day' ? 'is-active' : ''}
              onClick={() => setMode('day')}
            >
              День
            </button>
          </div>
        </div>
      </div>

      <div className="adm-cal-legend">
        {LEGEND_ITEMS.map((status) => (
          <span key={status} className={`adm-cal-legend-item adm-cal-legend-item--${status}`}>
            <i aria-hidden="true" />
            {STATUS_LABELS[status]}
          </span>
        ))}
        <span className="adm-cal-legend-hint">Часовой пояс: Астана (UTC+5) · шаг записи 30 минут</span>
      </div>

      <div className="adm-card adm-cal-card">
        {masters.length === 0 ? (
          <div className="adm-empty">
            <span className="adm-empty-icon">
              <CalendarDays size={26} />
            </span>
            <strong>Нет мастеров для отображения расписания</strong>
            <p>Добавьте мастеров и настройте их график — календарь заполнится автоматически.</p>
          </div>
        ) : mode === 'week' ? (
          <div className="adm-cal-scroll">
            <div
              className="adm-cal adm-cal--week"
              style={{ gridTemplateColumns: `72px repeat(7, minmax(132px, 1fr))` }}
            >
              <div className="adm-cal-corner">Время</div>
              {weekDays.map((day) => {
                const count = weekBookingsCount(day);
                return (
                  <div className={`adm-cal-dayhead ${day === today ? 'is-today' : ''}`} key={day}>
                    <span>{WEEKDAYS_FULL[getDayIndex(day)]}</span>
                    <strong>
                      {formatDayNumber(day)} {formatMonthShort(day)}
                    </strong>
                    <small>{count > 0 ? `${count} записей` : 'нет записей'}</small>
                  </div>
                );
              })}

              {hours.map((hour) => (
                <Fragment key={hour}>
                  <div className="adm-cal-time">{String(hour).padStart(2, '0')}:00</div>
                  {weekDays.map((day) => {
                    const items = cellBookings(day, hour, null);
                    const canAdd = canAddAt(day, hour);
                    return (
                      <div
                        key={`${day}-${hour}`}
                        className={`adm-cal-cell ${day === today ? 'is-today' : ''} ${canAdd ? 'is-clickable' : ''}`}
                        onClick={(event) => {
                          if (event.target === event.currentTarget) addFromCell(day, hour);
                        }}
                      >
                        {items.map((booking) => renderChip(booking, true))}
                        {canAdd && items.length < 2 && (
                          <button
                            type="button"
                            className="adm-cal-add"
                            aria-label={`Создать запись: ${formatDateWithWeekday(day)}, ${String(hour).padStart(2, '0')}:00`}
                            title="Создать запись"
                            onClick={(event) => {
                              event.stopPropagation();
                              addFromCell(day, hour);
                            }}
                          >
                            <Plus size={14} />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </Fragment>
              ))}
            </div>
          </div>
        ) : (
          <div className="adm-cal-scroll">
            <div
              className="adm-cal adm-cal--day"
              style={{ gridTemplateColumns: `72px repeat(${masters.length}, minmax(200px, 1fr))` }}
            >
              <div className="adm-cal-corner">Время</div>
              {masters.map((master) => {
                const schedule = getScheduleForDate(master, anchorDate);
                const count = bookings.filter(
                  (booking) =>
                    booking.masterId === master.id &&
                    booking.date === anchorDate &&
                    booking.status !== 'cancelled',
                ).length;
                return (
                  <div className={`adm-cal-dayhead adm-cal-masterhead ${schedule.enabled ? '' : 'is-off'}`} key={master.id}>
                    <div className="adm-cal-masterhead-top">
                      <Avatar name={master.name} size="sm" />
                      <div>
                        <strong>{master.name}</strong>
                        <span>{master.role}</span>
                      </div>
                    </div>
                    <small>
                      {schedule.enabled
                        ? `${schedule.start}–${schedule.end} · ${count > 0 ? `${count} записей` : 'свободно'}`
                        : 'Выходной'}
                    </small>
                  </div>
                );
              })}

              {hours.map((hour) => (
                <Fragment key={hour}>
                  <div className="adm-cal-time">{String(hour).padStart(2, '0')}:00</div>
                  {masters.map((master) => {
                    const schedule = getScheduleForDate(master, anchorDate);
                    const items = cellBookings(anchorDate, hour, master.id);
                    const canAdd = canAddAt(anchorDate, hour) && schedule.enabled;
                    return (
                      <div
                        key={`${master.id}-${hour}`}
                        className={`adm-cal-cell ${schedule.enabled ? '' : 'is-off'} ${canAdd ? 'is-clickable' : ''}`}
                        onClick={(event) => {
                          if (event.target === event.currentTarget) addFromCell(anchorDate, hour, master.id);
                        }}
                      >
                        {items.map((booking) => renderChip(booking, false))}
                        {canAdd && items.length < 2 && (
                          <button
                            type="button"
                            className="adm-cal-add"
                            aria-label={`Создать запись к мастеру ${master.name}: ${formatDateWithWeekday(anchorDate)}, ${String(hour).padStart(2, '0')}:00`}
                            title={`Создать запись к мастеру ${master.name} на ${String(hour).padStart(2, '0')}:00`}
                            onClick={(event) => {
                              event.stopPropagation();
                              addFromCell(anchorDate, hour, master.id);
                            }}
                          >
                            <Plus size={14} />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </Fragment>
              ))}
            </div>
          </div>
        )}

        {masters.length > 0 && (
          <footer className="adm-cal-foot">
            <span>
              {mode === 'week' ? `Неделя ${formatWeekRange(weekStart)}` : formatDateFullWithWeekday(anchorDate)}
            </span>
            <span>
              Рабочие часы: {String(hours[0]).padStart(2, '0')}:00–
              {minutesToTime((hours[hours.length - 1] + 1) * 60)} · шаг записи 30 минут
            </span>
          </footer>
        )}
      </div>

      {selectedBooking && (
        <BookingDetailsModal booking={selectedBooking} onClose={() => setDetailsId(null)} />
      )}
    </div>
  );
}
