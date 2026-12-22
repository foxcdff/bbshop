import type { Booking, BookingStatus, DaySchedule, Master } from '../types';
import { getDayIndex, timeToMinutes } from './date';

export const SLOT_STEP_MINUTES = 30;

export const STATUS_LABELS: Record<BookingStatus, string> = {
  pending: 'Ожидает подтверждения',
  confirmed: 'Подтверждена',
  completed: 'Выполнена',
  cancelled: 'Отменена',
};

export const STATUS_SHORT_LABELS: Record<BookingStatus, string> = {
  pending: 'Ожидает',
  confirmed: 'Подтверждена',
  completed: 'Выполнена',
  cancelled: 'Отменена',
};

export const STATUS_ORDER: BookingStatus[] = ['pending', 'confirmed', 'completed', 'cancelled'];

export const ACTIVE_STATUSES: BookingStatus[] = ['pending', 'confirmed', 'completed'];

export function isActiveStatus(status: BookingStatus): boolean {
  return status !== 'cancelled';
}

export function getScheduleForDate(master: Master, dateISO: string): DaySchedule {
  return master.schedule[getDayIndex(dateISO)] ?? { enabled: false, start: '10:00', end: '22:00' };
}

export function isMasterWorking(master: Master, dateISO: string): boolean {
  return getScheduleForDate(master, dateISO).enabled;
}

export function timeRangesOverlap(startA: number, durationA: number, startB: number, durationB: number): boolean {
  return startA < startB + durationB && startB < startA + durationA;
}

interface SlotCheckParams {
  master: Master;
  date: string;
  time: string;
  duration: number;
  bookings: Booking[];
  ignoreBookingId?: string;
}

/** Проверяет, что слот входит в смену мастера и не пересекается с активными записями. */
export function isSlotAvailable({ master, date, time, duration, bookings, ignoreBookingId }: SlotCheckParams): boolean {
  if (duration <= 0) return false;
  const schedule = getScheduleForDate(master, date);
  if (!schedule.enabled) return false;

  const start = timeToMinutes(time);
  const shiftStart = timeToMinutes(schedule.start);
  const shiftEnd = timeToMinutes(schedule.end);
  if (start < shiftStart || start + duration > shiftEnd) return false;

  return !bookings.some(
    (booking) =>
      booking.id !== ignoreBookingId &&
      booking.masterId === master.id &&
      booking.date === date &&
      booking.status !== 'cancelled' &&
      timeRangesOverlap(start, duration, timeToMinutes(booking.time), booking.duration),
  );
}

export interface SlotInfo {
  time: string;
  available: boolean;
}

/**
 * Все слоты мастера на выбранную дату с шагом 30 минут.
 * Слот считается доступным, если услуга целиком помещается в смену и не пересекается с другими записями.
 */
export function getDaySlots(
  master: Master,
  dateISO: string,
  duration: number,
  bookings: Booking[],
  ignoreBookingId?: string,
): SlotInfo[] {
  const schedule = getScheduleForDate(master, dateISO);
  if (!schedule.enabled || duration <= 0) return [];

  const shiftStart = timeToMinutes(schedule.start);
  const shiftEnd = timeToMinutes(schedule.end);
  const slots: SlotInfo[] = [];

  for (let cursor = shiftStart; cursor + duration <= shiftEnd; cursor += SLOT_STEP_MINUTES) {
    const hours = Math.floor(cursor / 60);
    const minutes = cursor % 60;
    const time = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
    slots.push({
      time,
      available: isSlotAvailable({ master, date: dateISO, time, duration, bookings, ignoreBookingId }),
    });
  }

  return slots;
}

/** Количество активных записей мастера на дату. */
export function getMasterDayLoad(masterId: string, dateISO: string, bookings: Booking[]): { count: number; minutes: number } {
  const dayBookings = bookings.filter(
    (booking) => booking.masterId === masterId && booking.date === dateISO && booking.status !== 'cancelled',
  );
  return {
    count: dayBookings.length,
    minutes: dayBookings.reduce((sum, booking) => sum + booking.duration, 0),
  };
}

/** Сортировка записей по дате и времени. */
export function compareBookingsByDateTime(a: Booking, b: Booking): number {
  if (a.date !== b.date) return a.date < b.date ? -1 : 1;
  return timeToMinutes(a.time) - timeToMinutes(b.time);
}
