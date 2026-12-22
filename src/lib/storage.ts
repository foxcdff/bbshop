import type { AppData } from '../types';
import { DB_VERSION } from '../data/seed';

export const DB_STORAGE_KEY = 'vash-sait-barbershop-db-v1';
export const ADMIN_AUTH_KEY = 'vash-sait-barbershop-admin-auth';

function isAppData(value: unknown): value is AppData {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<AppData>;
  return (
    candidate.version === DB_VERSION &&
    Array.isArray(candidate.services) &&
    Array.isArray(candidate.masters) &&
    Array.isArray(candidate.bookings) &&
    typeof candidate.nextBookingNumber === 'number' &&
    !!candidate.settings &&
    typeof candidate.settings === 'object' &&
    Array.isArray(candidate.settings.workingHours)
  );
}

export function parseDB(raw: string | null): AppData | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    return isAppData(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function loadDB(): AppData | null {
  try {
    return parseDB(window.localStorage.getItem(DB_STORAGE_KEY));
  } catch {
    return null;
  }
}

export function saveDB(data: AppData): void {
  try {
    window.localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Хранилище может быть недоступно (приватный режим, переполнение) — демо продолжит работать в памяти.
  }
}

export function clearDB(): void {
  try {
    window.localStorage.removeItem(DB_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function loadAdminAuth(): boolean {
  try {
    return window.localStorage.getItem(ADMIN_AUTH_KEY) === '1';
  } catch {
    return false;
  }
}

export function saveAdminAuth(isAuthenticated: boolean): void {
  try {
    if (isAuthenticated) window.localStorage.setItem(ADMIN_AUTH_KEY, '1');
    else window.localStorage.removeItem(ADMIN_AUTH_KEY);
  } catch {
    // ignore
  }
}
