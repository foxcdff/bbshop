export const WEEKDAYS_SHORT = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'] as const;
export const WEEKDAYS_FULL = [
  'Понедельник',
  'Вторник',
  'Среда',
  'Четверг',
  'Пятница',
  'Суббота',
  'Воскресенье',
] as const;
export const MONTHS_GENITIVE = [
  'января',
  'февраля',
  'марта',
  'апреля',
  'мая',
  'июня',
  'июля',
  'августа',
  'сентября',
  'октября',
  'ноября',
  'декабря',
] as const;
export const MONTHS_SHORT = [
  'янв',
  'фев',
  'мар',
  'апр',
  'май',
  'июн',
  'июл',
  'авг',
  'сен',
  'окт',
  'ноя',
  'дек',
] as const;

export function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

/** Локальная дата в формате YYYY-MM-DD (без сдвига часового пояса). */
export function toISODate(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function fromISODate(iso: string): Date {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(year, (month || 1) - 1, day || 1);
}

export function todayISO(): string {
  return toISODate(new Date());
}

export function addDaysISO(iso: string, days: number): string {
  const date = fromISODate(iso);
  date.setDate(date.getDate() + days);
  return toISODate(date);
}

/** Индекс дня недели: 0 — понедельник, 6 — воскресенье. */
export function getDayIndex(iso: string): number {
  return (fromISODate(iso).getDay() + 6) % 7;
}

export function startOfWeekISO(iso: string): string {
  return addDaysISO(iso, -getDayIndex(iso));
}

export function formatDateLong(iso: string): string {
  const date = fromISODate(iso);
  return `${date.getDate()} ${MONTHS_GENITIVE[date.getMonth()]} ${date.getFullYear()}`;
}

export function formatDateShort(iso: string): string {
  const date = fromISODate(iso);
  return `${date.getDate()} ${MONTHS_SHORT[date.getMonth()]}`;
}

export function formatDateWithWeekday(iso: string): string {
  return `${WEEKDAYS_SHORT[getDayIndex(iso)]}, ${formatDateShort(iso)}`;
}

export function formatDateFullWithWeekday(iso: string): string {
  const date = fromISODate(iso);
  return `${WEEKDAYS_FULL[getDayIndex(iso)]}, ${date.getDate()} ${MONTHS_GENITIVE[date.getMonth()]} ${date.getFullYear()}`;
}

export function formatDayNumber(iso: string): string {
  return String(fromISODate(iso).getDate());
}

export function formatMonthShort(iso: string): string {
  return MONTHS_SHORT[fromISODate(iso).getMonth()];
}

export function formatWeekRange(startISO: string): string {
  const endISO = addDaysISO(startISO, 6);
  const start = fromISODate(startISO);
  const end = fromISODate(endISO);
  if (start.getMonth() === end.getMonth()) {
    return `${start.getDate()}–${end.getDate()} ${MONTHS_GENITIVE[end.getMonth()]} ${end.getFullYear()}`;
  }
  return `${start.getDate()} ${MONTHS_GENITIVE[start.getMonth()]} — ${end.getDate()} ${MONTHS_GENITIVE[end.getMonth()]} ${end.getFullYear()}`;
}

/** Локальная дата-время в формате YYYY-MM-DDTHH:mm:ss. */
export function toLocalISOString(date: Date): string {
  return `${toISODate(date)}T${pad2(date.getHours())}:${pad2(date.getMinutes())}:${pad2(date.getSeconds())}`;
}

export function nowLocalISO(): string {
  return toLocalISOString(new Date());
}

export function addMinutesToDateTimeLocal(value: string, minutes: number): string {
  const date = new Date(value);
  date.setMinutes(date.getMinutes() + minutes);
  return toLocalISOString(date);
}

/** Красивое отображение локальной даты-времени: «22 дек, 14:30». */
export function formatDateTimeShort(value: string): string {
  if (!value) return '—';
  const [datePart, timePart = ''] = value.split('T');
  const time = timePart.slice(0, 5);
  return `${formatDateShort(datePart)}, ${time}`;
}

/** «22 декабря 2026, 14:30» */
export function formatDateTimeLong(value: string): string {
  if (!value) return '—';
  const [datePart, timePart = ''] = value.split('T');
  const time = timePart.slice(0, 5);
  return `${formatDateLong(datePart)}, ${time}`;
}

export function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return (hours || 0) * 60 + (minutes || 0);
}

export function minutesToTime(totalMinutes: number): string {
  const minutesInDay = 24 * 60;
  const normalized = ((totalMinutes % minutesInDay) + minutesInDay) % minutesInDay;
  return `${pad2(Math.floor(normalized / 60))}:${pad2(normalized % 60)}`;
}

export function addMinutesToTime(time: string, minutes: number): string {
  return minutesToTime(timeToMinutes(time) + minutes);
}

export function pluralize(count: number, forms: [string, string, string]): string {
  const abs = Math.abs(count) % 100;
  const lastDigit = abs % 10;
  if (abs > 10 && abs < 20) return forms[2];
  if (lastDigit > 1 && lastDigit < 5) return forms[1];
  if (lastDigit === 1) return forms[0];
  return forms[2];
}

export function yearsWord(count: number): string {
  return pluralize(count, ['год', 'года', 'лет']);
}

export function formatExperience(count: number): string {
  return `${count} ${yearsWord(count)} опыта`;
}

export function formatDurationLabel(minutes: number): string {
  if (minutes < 60) return `${minutes} мин`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (rest === 0) return `${hours} ч`;
  return `${hours} ч ${rest} мин`;
}

export function formatTimeRange(start: string, duration: number): string {
  return `${start}–${addMinutesToTime(start, duration)}`;
}
