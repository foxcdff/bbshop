import type { Booking, Settings } from '../types';
import { formatDurationLabel } from './date';

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

function toIcsUtc(date: Date): string {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Скачивает событие в формате .ics (Астана, UTC+5). */
export function downloadBookingIcs(booking: Booking, settings: Settings): void {
  const start = new Date(`${booking.date}T${booking.time}:00+05:00`);
  const end = new Date(start.getTime() + booking.duration * 60_000);
  const stamp = new Date();
  const location = `${settings.city}, ${settings.address}`;
  const description = [
    `Барбершоп «${settings.name}»`,
    `Мастер: ${booking.masterName}`,
    `Услуга: ${booking.serviceName} (${formatDurationLabel(booking.duration)})`,
    `Стоимость: ${booking.price} ₸`,
    `Телефон: ${settings.phone}`,
  ].join('\n');

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//VASH SAIT//Barbershop Demo//RU',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${booking.id}-${booking.date}-${booking.time.replace(':', '')}@vashsait.demo`,
    `DTSTAMP:${toIcsUtc(stamp)}`,
    `DTSTART:${toIcsUtc(start)}`,
    `DTEND:${toIcsUtc(end)}`,
    `SUMMARY:${escapeIcsText(`${booking.serviceName} — ${settings.name}`)}`,
    `LOCATION:${escapeIcsText(location)}`,
    `DESCRIPTION:${escapeIcsText(description)}`,
    'BEGIN:VALARM',
    'TRIGGER:-PT60M',
    'ACTION:DISPLAY',
    'DESCRIPTION:Напоминание о визите в барбершоп',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  triggerDownload(
    new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' }),
    `zapis-${booking.id}.ics`,
  );
}

function escapeCsv(value: string | number): string {
  const stringValue = String(value ?? '');
  if (/[";\r\n]/.test(stringValue)) return `"${stringValue.replace(/"/g, '""')}"`;
  return stringValue;
}

/** Экспорт записей в CSV, который корректно открывается в Excel. */
export function downloadBookingsCsv(bookings: Booking[]): void {
  const headers = [
    'Номер',
    'Клиент',
    'Телефон',
    'Услуга',
    'Мастер',
    'Дата',
    'Время',
    'Длительность (мин)',
    'Стоимость (₸)',
    'Статус',
    'Источник',
    'Комментарий',
    'Создана',
  ];
  const statusLabels: Record<Booking['status'], string> = {
    pending: 'Ожидает подтверждения',
    confirmed: 'Подтверждена',
    completed: 'Выполнена',
    cancelled: 'Отменена',
  };
  const rows = bookings.map((booking) => [
    booking.id,
    booking.clientName,
    booking.phone,
    booking.serviceName,
    booking.masterName,
    booking.date,
    booking.time,
    booking.duration,
    booking.price,
    statusLabels[booking.status],
    booking.source === 'online' ? 'Онлайн-запись' : 'Админ-панель',
    booking.comment ?? '',
    booking.createdAt.replace('T', ' ').slice(0, 16),
  ]);

  const csv = [headers, ...rows].map((row) => row.map(escapeCsv).join(';')).join('\r\n');
  triggerDownload(new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' }), 'zapisi-barbershop.csv');
}
