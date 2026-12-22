import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type {
  AppData,
  Booking,
  BookingInput,
  BookingStatus,
  Master,
  Service,
  Settings,
} from '../types';
import { generateSeedData } from '../data/seed';
import {
  DB_STORAGE_KEY,
  loadDB,
  parseDB,
  saveDB,
} from '../lib/storage';
import { isSlotAvailable } from '../lib/booking';
import { nowLocalISO, todayISO } from '../lib/date';
import { isValidPhone } from '../lib/format';

export type AddBookingResult = { ok: true; booking: Booking } | { ok: false; error: string };

interface AppStoreValue {
  data: AppData;
  services: Service[];
  masters: Master[];
  bookings: Booking[];
  settings: Settings;
  addBooking: (input: BookingInput) => AddBookingResult;
  updateBookingStatus: (id: string, status: BookingStatus, note?: string) => boolean;
  addService: (input: Omit<Service, 'id'>) => Service;
  updateService: (id: string, patch: Partial<Omit<Service, 'id'>>) => void;
  deleteService: (id: string) => void;
  addMaster: (input: Omit<Master, 'id'>) => Master;
  updateMaster: (id: string, patch: Partial<Omit<Master, 'id'>>) => void;
  deleteMaster: (id: string) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  resetDemo: () => void;
}

const AppStoreContext = createContext<AppStoreValue | null>(null);

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function getInitialData(): AppData {
  return loadDB() ?? generateSeedData();
}

const STATUS_NOTES: Record<BookingStatus, string> = {
  pending: 'Запись возвращена в ожидание',
  confirmed: 'Запись подтверждена администратором',
  completed: 'Визит завершён',
  cancelled: 'Запись отменена',
};

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(getInitialData);
  const dataRef = useRef<AppData>(data);

  const commit = useCallback((next: AppData) => {
    dataRef.current = next;
    setData(next);
    saveDB(next);
  }, []);

  // Сохраняем начальные данные (в том числе сгенерированные при первом запуске).
  useEffect(() => {
    saveDB(dataRef.current);
  }, []);

  // Синхронизация между вкладками: изменения в админ-панели сразу видны на сайте.
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== DB_STORAGE_KEY || !event.newValue) return;
      const parsed = parseDB(event.newValue);
      if (parsed) {
        dataRef.current = parsed;
        setData(parsed);
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const addBooking = useCallback(
    (input: BookingInput): AddBookingResult => {
      const current = dataRef.current;
      const clientName = input.clientName.trim();
      const phone = input.phone.trim();
      const comment = input.comment?.trim() || undefined;

      if (clientName.length < 2) return { ok: false, error: 'Укажите имя клиента (минимум 2 символа).' };
      if (!isValidPhone(phone)) return { ok: false, error: 'Укажите корректный номер телефона в формате +7 (7XX) XXX-XX-XX.' };

      const service = current.services.find((item) => item.id === input.serviceId);
      if (!service) return { ok: false, error: 'Услуга не найдена. Обновите страницу и выберите услугу снова.' };
      if (input.source === 'online' && !service.isActive) {
        return { ok: false, error: 'Эта услуга временно недоступна для онлайн-записи.' };
      }

      const master = current.masters.find((item) => item.id === input.masterId);
      if (!master) return { ok: false, error: 'Мастер не найден. Выберите другого мастера.' };
      if (input.source === 'online' && !master.onlineEnabled) {
        return { ok: false, error: 'Этот мастер временно не принимает онлайн-записи.' };
      }

      if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date)) return { ok: false, error: 'Выберите дату визита.' };
      if (input.date < todayISO()) return { ok: false, error: 'Нельзя записаться на прошедшую дату.' };
      if (!/^\d{2}:\d{2}$/.test(input.time)) return { ok: false, error: 'Выберите время визита.' };

      const available = isSlotAvailable({
        master,
        date: input.date,
        time: input.time,
        duration: service.duration,
        bookings: current.bookings,
      });
      if (!available) {
        return { ok: false, error: 'Это время уже занято или недоступно. Пожалуйста, выберите другой слот.' };
      }

      const now = nowLocalISO();
      const id = `VS-${current.nextBookingNumber}`;
      const isAdmin = input.source === 'admin';
      const status: BookingStatus = isAdmin ? 'confirmed' : 'pending';
      const history = isAdmin
        ? [
            { status: 'pending' as const, at: now, note: 'Запись создана администратором' },
            { status: 'confirmed' as const, at: now, note: 'Подтверждена администратором' },
          ]
        : [{ status: 'pending' as const, at: now, note: 'Заявка создана на сайте' }];

      const booking: Booking = {
        id,
        clientName,
        phone,
        serviceId: service.id,
        serviceName: service.name,
        price: service.price,
        duration: service.duration,
        masterId: master.id,
        masterName: master.name,
        date: input.date,
        time: input.time,
        status,
        comment,
        source: input.source,
        createdAt: now,
        history,
      };

      commit({
        ...current,
        bookings: [...current.bookings, booking],
        nextBookingNumber: current.nextBookingNumber + 1,
      });
      return { ok: true, booking };
    },
    [commit],
  );

  const updateBookingStatus = useCallback(
    (id: string, status: BookingStatus, note?: string): boolean => {
      const current = dataRef.current;
      const target = current.bookings.find((booking) => booking.id === id);
      if (!target || target.status === status) return false;

      const updated: Booking = {
        ...target,
        status,
        history: [...target.history, { status, at: nowLocalISO(), note: note ?? STATUS_NOTES[status] }],
      };
      commit({
        ...current,
        bookings: current.bookings.map((booking) => (booking.id === id ? updated : booking)),
      });
      return true;
    },
    [commit],
  );

  const addService = useCallback(
    (input: Omit<Service, 'id'>): Service => {
      const service: Service = { ...input, id: makeId('srv') };
      const current = dataRef.current;
      commit({ ...current, services: [...current.services, service] });
      return service;
    },
    [commit],
  );

  const updateService = useCallback(
    (id: string, patch: Partial<Omit<Service, 'id'>>) => {
      const current = dataRef.current;
      commit({
        ...current,
        services: current.services.map((service) => (service.id === id ? { ...service, ...patch } : service)),
      });
    },
    [commit],
  );

  const deleteService = useCallback(
    (id: string) => {
      const current = dataRef.current;
      commit({ ...current, services: current.services.filter((service) => service.id !== id) });
    },
    [commit],
  );

  const addMaster = useCallback(
    (input: Omit<Master, 'id'>): Master => {
      const master: Master = { ...input, id: makeId('master') };
      const current = dataRef.current;
      commit({ ...current, masters: [...current.masters, master] });
      return master;
    },
    [commit],
  );

  const updateMaster = useCallback(
    (id: string, patch: Partial<Omit<Master, 'id'>>) => {
      const current = dataRef.current;
      commit({
        ...current,
        masters: current.masters.map((master) => (master.id === id ? { ...master, ...patch } : master)),
      });
    },
    [commit],
  );

  const deleteMaster = useCallback(
    (id: string) => {
      const current = dataRef.current;
      commit({ ...current, masters: current.masters.filter((master) => master.id !== id) });
    },
    [commit],
  );

  const updateSettings = useCallback(
    (patch: Partial<Settings>) => {
      const current = dataRef.current;
      commit({ ...current, settings: { ...current.settings, ...patch } });
    },
    [commit],
  );

  const resetDemo = useCallback(() => {
    commit(generateSeedData());
  }, [commit]);

  const value = useMemo<AppStoreValue>(
    () => ({
      data,
      services: data.services,
      masters: data.masters,
      bookings: data.bookings,
      settings: data.settings,
      addBooking,
      updateBookingStatus,
      addService,
      updateService,
      deleteService,
      addMaster,
      updateMaster,
      deleteMaster,
      updateSettings,
      resetDemo,
    }),
    [
      data,
      addBooking,
      updateBookingStatus,
      addService,
      updateService,
      deleteService,
      addMaster,
      updateMaster,
      deleteMaster,
      updateSettings,
      resetDemo,
    ],
  );

  return <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>;
}

export function useStore(): AppStoreValue {
  const context = useContext(AppStoreContext);
  if (!context) throw new Error('useStore must be used within AppStoreProvider');
  return context;
}
