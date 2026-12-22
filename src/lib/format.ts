import type { DaySchedule } from '../types';
import { WEEKDAYS_SHORT } from './date';

const NBSP = '\u00A0';

/** 5000 → «5 000 ₸» */
export function formatPrice(value: number): string {
  const rounded = Math.round(Number.isFinite(value) ? value : 0);
  const withSeparators = String(Math.abs(rounded)).replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
  return `${rounded < 0 ? '−' : ''}${withSeparators}${NBSP}₸`;
}

/** Короткая запись для осей графика: 25000 → «25 тыс.». */
export function formatCompactPrice(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1).replace('.0', '')} млн`;
  if (value >= 1000) return `${Math.round(value / 1000)} тыс.`;
  return String(value);
}

export function normalizePhoneDigits(raw: string): string {
  let digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  if (digits[0] === '8') digits = `7${digits.slice(1)}`;
  if (digits[0] !== '7') digits = `7${digits}`;
  return digits.slice(0, 11);
}

/** Маска казахстанского номера: +7 (700) 123-45-67 */
export function formatPhoneInput(raw: string): string {
  const digits = normalizePhoneDigits(raw);
  if (!digits) return '';
  let result = '+7';
  if (digits.length > 1) result += ` (${digits.slice(1, 4)}`;
  if (digits.length >= 5) result += `) ${digits.slice(4, 7)}`;
  if (digits.length >= 8) result += `-${digits.slice(7, 9)}`;
  if (digits.length >= 10) result += `-${digits.slice(9, 11)}`;
  return result;
}

export function isValidPhone(raw: string): boolean {
  const digits = normalizePhoneDigits(raw);
  return /^7[67]\d{9}$/.test(digits);
}

export function phoneHref(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  return `tel:+${digits}`;
}

export function whatsappHref(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  return `https://wa.me/${digits}`;
}

export function instagramHref(raw: string): string {
  const value = raw.trim();
  if (/^https?:\/\//i.test(value)) return value;
  const handle = value.replace(/^@/, '').replace(/\/+$/, '');
  return `https://instagram.com/${handle}`;
}

export function instagramLabel(raw: string): string {
  const value = raw.trim();
  if (/^https?:\/\//i.test(value)) return value.replace(/^https?:\/\/(www\.)?instagram\.com\//i, '@').replace(/\/+$/, '');
  return value.startsWith('@') ? value : `@${value}`;
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] || name;
}

/** Группирует одинаковые дни графика: Пн–Сб: 10:00–22:00, Вс: выходной */
export function formatWorkingHours(hours: DaySchedule[]): string {
  const parts: string[] = [];
  let index = 0;
  while (index < hours.length) {
    const current = hours[index];
    const signature = (day: DaySchedule) => (day.enabled ? `${day.start}-${day.end}` : 'off');
    let end = index;
    while (end + 1 < hours.length && signature(hours[end + 1]) === signature(current)) end += 1;
    const dayLabel = index === end ? WEEKDAYS_SHORT[index] : `${WEEKDAYS_SHORT[index]}–${WEEKDAYS_SHORT[end]}`;
    parts.push(`${dayLabel}: ${current.enabled ? `${current.start}–${current.end}` : 'выходной'}`);
    index = end + 1;
  }
  return parts.join(' · ');
}

/** Строки графика для блока контактов. */
export function workingHoursRows(hours: DaySchedule[]): { days: string; time: string }[] {
  const rows: { days: string; time: string }[] = [];
  let index = 0;
  while (index < hours.length) {
    const current = hours[index];
    const signature = (day: DaySchedule) => (day.enabled ? `${day.start}-${day.end}` : 'off');
    let end = index;
    while (end + 1 < hours.length && signature(hours[end + 1]) === signature(current)) end += 1;
    const days = index === end ? WEEKDAYS_SHORT[index] : `${WEEKDAYS_SHORT[index]}–${WEEKDAYS_SHORT[end]}`;
    rows.push({ days, time: current.enabled ? `${current.start}–${current.end}` : 'Выходной' });
    index = end + 1;
  }
  return rows;
}

export function isEmailValid(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

export function isInstagramValid(value: string): boolean {
  const trimmed = value.trim();
  if (/^https?:\/\/(www\.)?instagram\.com\/[\w.]+\/?$/i.test(trimmed)) return true;
  return /^@?[\w.]{2,30}$/.test(trimmed);
}

export function isWhatsappValid(value: string): boolean {
  const digits = value.replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 15;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
