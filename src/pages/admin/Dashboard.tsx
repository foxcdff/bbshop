import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Area,
  Bar,
  CartesianGrid,
  ComposedChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowUpRight,
  CalendarCheck,
  CalendarClock,
  CalendarDays,
  CalendarX,
  CheckCheck,
  Clock,
  UserRound,
  Wallet,
} from 'lucide-react';
import { useStore } from '../../store/AppStore';
import {
  addDaysISO,
  formatDateLong,
  formatDateShort,
  formatDateWithWeekday,
  formatDayNumber,
  formatDurationLabel,
  formatTimeRange,
  getDayIndex,
  timeToMinutes,
  todayISO,
  WEEKDAYS_SHORT,
} from '../../lib/date';
import { formatCompactPrice, formatPrice, initials } from '../../lib/format';
import { compareBookingsByDateTime, getMasterDayLoad, getScheduleForDate } from '../../lib/booking';
import { Avatar } from '../../components/admin/Avatar';
import { StatusBadge } from '../../components/admin/StatusBadge';
import { BookingDetailsModal } from '../../components/admin/BookingDetailsModal';

interface WeekPoint {
  date: string;
  label: string;
  bookings: number;
  revenue: number;
}

function ChartTooltip({ active, payload }: { active?: boolean; payload?: Array<{ payload?: WeekPoint }> }) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0]?.payload;
  if (!point) return null;
  return (
    <div className="adm-chart-tooltip">
      <strong>{formatDateWithWeekday(point.date)}</strong>
      <div>
        <span>
          <i className="adm-chart-dot adm-chart-dot--bar" /> Записей
        </span>
        <b>{point.bookings}</b>
      </div>
      <div>
        <span>
          <i className="adm-chart-dot adm-chart-dot--area" /> Выручка
        </span>
        <b>{formatPrice(point.revenue)}</b>
      </div>
    </div>
  );
}

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 5) return 'Доброй ночи';
  if (hour < 12) return 'Доброе утро';
  if (hour < 18) return 'Добрый день';
  return 'Добрый вечер';
}

export function Dashboard() {
  const { bookings, masters, services } = useStore();
  const [detailsId, setDetailsId] = useState<string | null>(null);

  const today = todayISO();

  const stats = useMemo(() => {
    const todayBookings = bookings.filter((booking) => booking.date === today);
    const activeToday = todayBookings.filter((booking) => booking.status !== 'cancelled');
    const pending = bookings.filter((booking) => booking.status === 'pending');
    const confirmed = bookings.filter((booking) => booking.status === 'confirmed');
    const completed = bookings.filter((booking) => booking.status === 'completed');
    const cancelled = bookings.filter((booking) => booking.status === 'cancelled');
    const revenueToday = todayBookings
      .filter((booking) => booking.status === 'completed')
      .reduce((sum, booking) => sum + booking.price, 0);

    return {
      todayTotal: todayBookings.length,
      todayActive: activeToday.length,
      todayCompleted: todayBookings.filter((booking) => booking.status === 'completed').length,
      todayCancelled: todayBookings.filter((booking) => booking.status === 'cancelled').length,
      pending,
      confirmed,
      completed,
      cancelled,
      revenueToday,
    };
  }, [bookings, today]);

  const chartData = useMemo<WeekPoint[]>(
    () =>
      Array.from({ length: 7 }, (_, index) => {
        const date = addDaysISO(today, index - 6);
        const dayBookings = bookings.filter((booking) => booking.date === date);
        return {
          date,
          label: `${WEEKDAYS_SHORT[getDayIndex(date)]}, ${formatDayNumber(date)}`,
          bookings: dayBookings.filter((booking) => booking.status !== 'cancelled').length,
          revenue: dayBookings
            .filter((booking) => booking.status === 'completed')
            .reduce((sum, booking) => sum + booking.price, 0),
        };
      }),
    [bookings, today],
  );

  const weekTotals = useMemo(() => {
    const weekDates = new Set(chartData.map((point) => point.date));
    return {
      bookings: chartData.reduce((sum, point) => sum + point.bookings, 0),
      revenue: chartData.reduce((sum, point) => sum + point.revenue, 0),
      completedCount: bookings.filter(
        (booking) => booking.status === 'completed' && weekDates.has(booking.date),
      ).length,
    };
  }, [bookings, chartData]);

  const upcoming = useMemo(
    () =>
      bookings
        .filter((booking) => booking.status === 'pending' || booking.status === 'confirmed')
        .filter((booking) => booking.date >= today)
        .sort(compareBookingsByDateTime)
        .slice(0, 6),
    [bookings, today],
  );

  const masterLoads = useMemo(
    () =>
      masters.map((master) => {
        const schedule = getScheduleForDate(master, today);
        const shiftMinutes = schedule.enabled
          ? Math.max(0, timeToMinutes(schedule.end) - timeToMinutes(schedule.start))
          : 0;
        const load = getMasterDayLoad(master.id, today, bookings);
        const percent = shiftMinutes > 0 ? Math.min(100, Math.round((load.minutes / shiftMinutes) * 100)) : 0;
        return { master, schedule, shiftMinutes, ...load, percent };
      }),
    [bookings, masters, today],
  );

  const selectedBooking = detailsId ? bookings.find((booking) => booking.id === detailsId) ?? null : null;
  const activeServices = services.filter((service) => service.isActive).length;

  const kpis = [
    {
      label: 'Записей сегодня',
      value: String(stats.todayTotal),
      hint: `выполнено ${stats.todayCompleted} · отменено ${stats.todayCancelled}`,
      icon: CalendarDays,
      tone: 'indigo',
    },
    {
      label: 'Ожидают подтверждения',
      value: String(stats.pending.length),
      hint: stats.pending.length > 0 ? 'Требуют вашего решения' : 'Все заявки обработаны',
      icon: CalendarClock,
      tone: 'amber',
    },
    {
      label: 'Подтверждённые',
      value: String(stats.confirmed.length),
      hint: 'Запланированные визиты',
      icon: CalendarCheck,
      tone: 'sky',
    },
    {
      label: 'Завершённые',
      value: String(stats.completed.length),
      hint: 'Визиты за всё время',
      icon: CheckCheck,
      tone: 'emerald',
    },
    {
      label: 'Отменённые',
      value: String(stats.cancelled.length),
      hint: 'Отклонённые и отменённые',
      icon: CalendarX,
      tone: 'rose',
    },
    {
      label: 'Выручка за день',
      value: formatPrice(stats.revenueToday),
      hint: 'По выполненным визитам за сегодня',
      icon: Wallet,
      tone: 'gold',
      wide: true,
    },
  ];

  return (
    <div className="adm-page">
      <section className="adm-hero">
        <div>
          <h2 className="adm-hero-title">{greeting()}!</h2>
          <p className="adm-hero-text">
            Сегодня {formatDateLong(today)}. На сегодня записано {stats.todayActive}{' '}
            {stats.todayActive === 1 ? 'клиент' : stats.todayActive >= 2 && stats.todayActive <= 4 ? 'клиента' : 'клиентов'}
            {stats.pending.length > 0
              ? `, ${stats.pending.length} ${stats.pending.length === 1 ? 'заявка ожидает' : 'заявок ожидают'} подтверждения.`
              : ', все заявки обработаны.'}
          </p>
        </div>
        <div className="adm-hero-actions">
          <Link to="/admin/bookings" className="adm-btn adm-btn--outline">
            Все записи
            <ArrowUpRight size={16} />
          </Link>
        </div>
      </section>

      <section className="adm-kpi-grid" aria-label="Ключевые показатели">
        {kpis.map(({ label, value, hint, icon: Icon, tone, wide }) => (
          <article className={`adm-kpi adm-kpi--${tone} ${wide ? 'adm-kpi--wide' : ''}`} key={label}>
            <div className="adm-kpi-top">
              <span className="adm-kpi-icon">
                <Icon size={20} strokeWidth={1.9} />
              </span>
              <span className="adm-kpi-label">{label}</span>
            </div>
            <strong className="adm-kpi-value">{value}</strong>
            <span className="adm-kpi-hint">{hint}</span>
          </article>
        ))}
      </section>

      <section className="adm-dash-grid">
        <article className="adm-card adm-chart-card">
          <header className="adm-card-head">
            <div>
              <h3>Записи и выручка за неделю</h3>
              <p>Последние 7 дней · выручка считается по выполненным визитам</p>
            </div>
            <div className="adm-chart-legend">
              <span>
                <i className="adm-chart-dot adm-chart-dot--bar" /> Записи
              </span>
              <span>
                <i className="adm-chart-dot adm-chart-dot--area" /> Выручка
              </span>
            </div>
          </header>

          <div className="adm-chart-totals">
            <div>
              <span>Записей за 7 дней</span>
              <strong>{weekTotals.bookings}</strong>
            </div>
            <div>
              <span>Выручка за 7 дней</span>
              <strong>{formatPrice(weekTotals.revenue)}</strong>
            </div>
            <div>
              <span>Выполнено за 7 дней</span>
              <strong>{weekTotals.completedCount}</strong>
            </div>
          </div>

          <div className="adm-chart-wrap">
            <ResponsiveContainer width="100%" height={300}>
              <ComposedChart data={chartData} margin={{ top: 12, right: 4, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="dashRevenueFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#10b981" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 6" vertical={false} stroke="#e8edf5" />
                <XAxis
                  dataKey="label"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 12, fill: '#64748b' }}
                  dy={8}
                />
                <YAxis
                  yAxisId="left"
                  allowDecimals={false}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 12, fill: '#94a3b8' }}
                  width={34}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  tickFormatter={(value) => formatCompactPrice(Number(value))}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 12, fill: '#94a3b8' }}
                  width={58}
                />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(79, 70, 229, 0.05)' }} />
                <Bar
                  yAxisId="left"
                  dataKey="bookings"
                  name="Записи"
                  fill="#4f46e5"
                  radius={[7, 7, 2, 2]}
                  barSize={26}
                />
                <Area
                  yAxisId="right"
                  type="monotone"
                  dataKey="revenue"
                  name="Выручка"
                  stroke="#10b981"
                  strokeWidth={2.5}
                  fill="url(#dashRevenueFill)"
                  dot={{ r: 3.5, fill: '#10b981', strokeWidth: 2, stroke: '#ffffff' }}
                  activeDot={{ r: 5.5 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="adm-card adm-upcoming-card">
          <header className="adm-card-head">
            <div>
              <h3>Ближайшие записи</h3>
              <p>Подтверждённые и ожидающие визиты</p>
            </div>
            <Link to="/admin/bookings" className="adm-link">
              Все
            </Link>
          </header>

          {upcoming.length === 0 ? (
            <div className="adm-empty adm-empty--compact">
              <span className="adm-empty-icon">
                <CalendarDays size={22} />
              </span>
              <strong>Записей пока нет</strong>
              <p>Новые заявки с сайта или созданные вручную появятся здесь.</p>
            </div>
          ) : (
            <ul className="adm-upcoming-list">
              {upcoming.map((booking) => (
                <li key={booking.id}>
                  <button type="button" className="adm-upcoming-item" onClick={() => setDetailsId(booking.id)}>
                    <span className="adm-upcoming-date">
                      <strong>{booking.time}</strong>
                      <small>
                        {booking.date === today ? 'Сегодня' : formatDateShort(booking.date)}
                      </small>
                    </span>
                    <span className="adm-upcoming-main">
                      <span className="adm-upcoming-client">
                        <Avatar name={booking.clientName} size="sm" />
                        <strong>{booking.clientName}</strong>
                      </span>
                      <span className="adm-upcoming-service">
                        {booking.serviceName} · {booking.masterName}
                      </span>
                    </span>
                    <StatusBadge status={booking.status} short />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </article>
      </section>

      <section className="adm-card adm-load-card">
        <header className="adm-card-head">
          <div>
            <h3>Загрузка мастеров сегодня</h3>
            <p>
              {activeServices > 0
                ? `Активных услуг на сайте: ${activeServices} · смена и записи на ${formatDateShort(today)}`
                : 'Добавьте услуги, чтобы клиенты могли записаться онлайн'}
            </p>
          </div>
          <Link to="/admin/masters" className="adm-link">
            Управлять мастерами
          </Link>
        </header>

        {masterLoads.length === 0 ? (
          <div className="adm-empty adm-empty--compact">
            <span className="adm-empty-icon">
              <UserRound size={22} />
            </span>
            <strong>Мастеров пока нет</strong>
            <p>Добавьте первого мастера и настройте его график работы.</p>
          </div>
        ) : (
          <div className="adm-load-grid">
            {masterLoads.map(({ master, schedule, count, minutes, percent }) => (
              <div className="adm-load-item" key={master.id}>
                <div className="adm-load-head">
                  <Avatar name={master.name} size="md" />
                  <div className="adm-load-copy">
                    <strong>{master.name}</strong>
                    <span>
                      {schedule.enabled
                        ? `${schedule.start}–${schedule.end} · ${count} ${count === 1 ? 'запись' : count >= 2 && count <= 4 ? 'записи' : 'записей'}`
                        : 'Выходной сегодня'}
                    </span>
                  </div>
                  <span className="adm-load-percent">{schedule.enabled ? `${percent}%` : '—'}</span>
                </div>
                <div className="adm-load-bar" aria-hidden="true">
                  <span style={{ width: `${percent}%` }} />
                </div>
                <div className="adm-load-foot">
                  <span>
                    <Clock size={13} /> Занято {formatDurationLabel(minutes)}
                  </span>
                  <span>
                    {schedule.enabled
                      ? `Смена ${formatDurationLabel(Math.max(0, timeToMinutes(schedule.end) - timeToMinutes(schedule.start)))}`
                      : 'Нет смены'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {selectedBooking && (
        <BookingDetailsModal booking={selectedBooking} onClose={() => setDetailsId(null)} />
      )}
    </div>
  );
}
