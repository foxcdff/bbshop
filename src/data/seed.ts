import type {
  AppData,
  Booking,
  BookingHistoryEvent,
  BookingStatus,
  DaySchedule,
  Master,
  Service,
  Settings,
} from '../types';
import {
  addDaysISO,
  addMinutesToDateTimeLocal,
  addMinutesToTime,
  pad2,
  toISODate,
  toLocalISOString,
} from '../lib/date';
import { getDaySlots, isMasterWorking, isSlotAvailable } from '../lib/booking';

export const DB_VERSION = 1;

type ScheduleConfig = { enabled: boolean; start?: string; end?: string };

function makeSchedule(config: ScheduleConfig[]): DaySchedule[] {
  return config.map((day) => ({
    enabled: day.enabled,
    start: day.start ?? '10:00',
    end: day.end ?? '22:00',
  }));
}

export const SEED_SERVICES: Service[] = [
  {
    id: 'haircut',
    name: 'Мужская стрижка',
    description:
      'Индивидуальный подбор формы, работа ножницами и машинкой, финальная укладка и советы по домашнему уходу.',
    price: 5000,
    duration: 60,
    category: 'Стрижки',
    image: '/images/service-haircut.jpg',
    isActive: true,
  },
  {
    id: 'machine-cut',
    name: 'Стрижка машинкой',
    description:
      'Чёткий градиент или классическая длина одним размером. Быстро, аккуратно и без лишних деталей.',
    price: 3000,
    duration: 30,
    category: 'Стрижки',
    image: '/images/service-machine.jpg',
    isActive: true,
  },
  {
    id: 'beard',
    name: 'Моделирование бороды',
    description:
      'Коррекция формы с учётом черт лица, работа опасной бритвой и уходовое масло в финале.',
    price: 3500,
    duration: 45,
    category: 'Борода',
    image: '/images/service-beard.jpg',
    isActive: true,
  },
  {
    id: 'combo',
    name: 'Стрижка + борода',
    description:
      'Комплексный образ за один визит: новая стрижка и моделирование бороды. Самый популярный выбор гостей.',
    price: 7000,
    duration: 90,
    category: 'Комплекс',
    image: '/images/service-combo.jpg',
    isActive: true,
    badge: 'Хит',
  },
  {
    id: 'kids',
    name: 'Детская стрижка',
    description:
      'Для юных джентльменов до 12 лет: спокойная атмосфера, любимый мультфильм и аккуратный результат.',
    price: 4000,
    duration: 45,
    category: 'Детям',
    image: '/images/service-kids.jpg',
    isActive: true,
  },
  {
    id: 'gray',
    name: 'Камуфляж седины',
    description:
      'Деликатное тонирование, которое скрывает седину и сохраняет естественный оттенок волос.',
    price: 4500,
    duration: 60,
    category: 'Уход',
    image: '/images/service-gray.jpg',
    isActive: true,
  },
  {
    id: 'royal-shave',
    name: 'Королевское бритьё',
    description:
      'Ритуал с горячим полотенцем, премиальной пеной, опасной бритвой и успокаивающим бальзамом.',
    price: 5000,
    duration: 60,
    category: 'Борода',
    image: '/images/service-royal.jpg',
    isActive: true,
  },
  {
    id: 'styling',
    name: 'Укладка волос',
    description:
      'Объём, текстура и надёжная фиксация на весь день с помощью профессиональных стайлинговых средств.',
    price: 2000,
    duration: 30,
    category: 'Уход',
    image: '/images/service-styling.jpg',
    isActive: true,
  },
];

export const SEED_MASTERS: Master[] = [
  {
    id: 'artem',
    name: 'Артём',
    role: 'Старший барбер',
    experience: 7,
    bio: 'Специализируется на классических формах и сложных переходах. Поможет найти стиль, который легко повторить дома.',
    photo: '/images/master-artem.jpg',
    specialties: ['Классические стрижки', 'Переходы', 'Опасная бритва'],
    schedule: makeSchedule([
      { enabled: true, start: '10:00', end: '22:00' },
      { enabled: true, start: '10:00', end: '22:00' },
      { enabled: true, start: '10:00', end: '22:00' },
      { enabled: true, start: '10:00', end: '22:00' },
      { enabled: true, start: '10:00', end: '22:00' },
      { enabled: true, start: '10:00', end: '22:00' },
      { enabled: false, start: '10:00', end: '22:00' },
    ]),
    onlineEnabled: true,
  },
  {
    id: 'daniil',
    name: 'Даниил',
    role: 'Барбер',
    experience: 4,
    bio: 'Мастер текстурных стрижек и работы с бородой. Внимателен к деталям и любит смелые, но практичные решения.',
    photo: '/images/master-daniil.jpg',
    specialties: ['Текстурные стрижки', 'Моделирование бороды', 'Укладка'],
    schedule: makeSchedule([
      { enabled: false, start: '11:00', end: '21:00' },
      { enabled: true, start: '11:00', end: '21:00' },
      { enabled: true, start: '11:00', end: '21:00' },
      { enabled: true, start: '11:00', end: '21:00' },
      { enabled: true, start: '11:00', end: '21:00' },
      { enabled: true, start: '11:00', end: '21:00' },
      { enabled: true, start: '11:00', end: '21:00' },
    ]),
    onlineEnabled: true,
  },
  {
    id: 'maxim',
    name: 'Максим',
    role: 'Барбер',
    experience: 3,
    bio: 'Современные мужские стрижки, уход за волосами и камуфляж седины. Сделает образ актуальным и ухоженным.',
    photo: '/images/master-maxim.jpg',
    specialties: ['Современные стрижки', 'Камуфляж седины', 'Укладка'],
    schedule: makeSchedule([
      { enabled: true, start: '10:00', end: '20:00' },
      { enabled: true, start: '10:00', end: '20:00' },
      { enabled: false, start: '10:00', end: '20:00' },
      { enabled: true, start: '10:00', end: '20:00' },
      { enabled: true, start: '10:00', end: '20:00' },
      { enabled: true, start: '12:00', end: '20:00' },
      { enabled: true, start: '12:00', end: '20:00' },
    ]),
    onlineEnabled: true,
  },
];

export const SEED_SETTINGS: Settings = {
  name: 'ВАШ САЙТ',
  tagline: 'Место, где начинается ваш стиль',
  phone: '+7 (700) 123-45-67',
  whatsapp: '77001234567',
  instagram: 'vash_sait_barbershop',
  email: 'hello@vashsait.demo',
  address: 'ул. Достык, 12, 2 этаж',
  city: 'Астана',
  workingHours: makeSchedule([
    { enabled: true, start: '10:00', end: '22:00' },
    { enabled: true, start: '10:00', end: '22:00' },
    { enabled: true, start: '10:00', end: '22:00' },
    { enabled: true, start: '10:00', end: '22:00' },
    { enabled: true, start: '10:00', end: '22:00' },
    { enabled: true, start: '10:00', end: '22:00' },
    { enabled: true, start: '11:00', end: '20:00' },
  ]),
};

const CLIENT_NAMES = [
  'Алихан Сапаров',
  'Тимур Жумабеков',
  'Ерасыл Нурланов',
  'Дамир Ахметов',
  'Руслан Бектурганов',
  'Арман Искаков',
  'Санжар Оспанов',
  'Азамат Куанышев',
  'Бекзат Муратов',
  'Мадияр Сеитов',
  'Егор Волков',
  'Ильяс Рахимов',
  'Аслан Дюсенов',
  'Виктор Ким',
  'Ринат Смагулов',
  'Дархан Абилов',
  'Кайрат Ускенбаев',
  'Мирас Жаксыбеков',
  'Олжас Толеубаев',
  'Сергей Попов',
  'Алексей Морозов',
  'Ануар Байжанов',
  'Жандос Ермеков',
  'Нурлан Сагитов',
];

function seedPhone(index: number): string {
  const codes = ['701', '702', '705', '707', '747', '771', '775', '777'];
  const code = codes[index % codes.length];
  const base = String(1345800 + index * 1739).padStart(7, '0');
  return `+7 (${code}) ${base.slice(0, 3)}-${base.slice(3, 5)}-${base.slice(5, 7)}`;
}

function cloneSettings(settings: Settings): Settings {
  return { ...settings, workingHours: settings.workingHours.map((day) => ({ ...day })) };
}

function cloneServices(services: Service[]): Service[] {
  return services.map((service) => ({ ...service }));
}

function cloneMasters(masters: Master[]): Master[] {
  return masters.map((master) => ({
    ...master,
    specialties: [...master.specialties],
    schedule: master.schedule.map((day) => ({ ...day })),
  }));
}

/**
 * Генерирует демонстрационные данные относительно текущей даты:
 * прошлые визиты — для графика выручки, записи на сегодня — для дашборда,
 * будущие записи — для календаря и списка заявок.
 */
export function generateSeedData(now: Date = new Date()): AppData {
  const services = cloneServices(SEED_SERVICES);
  const masters = cloneMasters(SEED_MASTERS);
  const settings = cloneSettings(SEED_SETTINGS);

  const today = toISODate(now);
  const bookings: Booking[] = [];
  let sequence = 1041;
  let clientCursor = 0;

  const serviceById = new Map(services.map((service) => [service.id, service]));

  const nextClient = () => {
    const index = clientCursor % CLIENT_NAMES.length;
    clientCursor += 1;
    return { clientName: CLIENT_NAMES[index], phone: seedPhone(index) };
  };

  const createdAtBeforeNow = (minutesAgo: number) =>
    toLocalISOString(new Date(now.getTime() - minutesAgo * 60_000));

  const createdAtForPast = (dayOffset: number, masterIndex: number, salt: number) => {
    const date = addDaysISO(today, dayOffset - 2);
    const abs = Math.abs(dayOffset);
    const hour = 10 + ((abs * 3 + masterIndex * 2 + salt * 5) % 10);
    const minute = (masterIndex * 17 + salt * 23 + abs * 11) % 60;
    return `${date}T${pad2(hour)}:${pad2(minute)}:00`;
  };

  function addSeedBooking(
    masterIndex: number,
    date: string,
    serviceId: string,
    time: string,
    status: BookingStatus,
    createdAt: string,
    comment?: string,
  ): Booking | null {
    const master = masters[masterIndex];
    const service = serviceById.get(serviceId);
    if (!master || !service) return null;
    if (!isMasterWorking(master, date)) return null;
    if (!isSlotAvailable({ master, date, time, duration: service.duration, bookings })) return null;

    const client = nextClient();
    const endTime = addMinutesToTime(time, service.duration);
    const completedAt = `${date}T${endTime}:00`;

    const history: BookingHistoryEvent[] = [
      { status: 'pending', at: createdAt, note: 'Заявка создана на сайте' },
    ];

    if (status === 'confirmed' || status === 'completed') {
      history.push({
        status: 'confirmed',
        at: addMinutesToDateTimeLocal(createdAt, 25),
        note: 'Запись подтверждена администратором',
      });
    }
    if (status === 'completed') {
      history.push({ status: 'completed', at: completedAt, note: 'Визит завершён' });
    }
    if (status === 'cancelled') {
      history.push({
        status: 'cancelled',
        at: addMinutesToDateTimeLocal(createdAt, 85),
        note: 'Клиент попросил перенести визит',
      });
    }

    const booking: Booking = {
      id: `VS-${sequence}`,
      clientName: client.clientName,
      phone: client.phone,
      serviceId: service.id,
      serviceName: service.name,
      price: service.price,
      duration: service.duration,
      masterId: master.id,
      masterName: master.name,
      date,
      time,
      status,
      comment,
      source: 'online',
      createdAt,
      history,
    };
    sequence += 1;
    bookings.push(booking);
    return booking;
  }

  function bookAt(
    dayOffset: number,
    masterIndex: number,
    serviceId: string,
    status: BookingStatus,
    ratio: number,
    createdAt: string,
    comment?: string,
  ): Booking | null {
    const date = addDaysISO(today, dayOffset);
    const master = masters[masterIndex];
    const service = serviceById.get(serviceId);
    if (!master || !service) return null;

    const availableSlots = getDaySlots(master, date, service.duration, bookings).filter((slot) => slot.available);
    if (!availableSlots.length) return null;

    const index = Math.min(
      availableSlots.length - 1,
      Math.max(0, Math.round((availableSlots.length - 1) * ratio)),
    );
    return addSeedBooking(masterIndex, date, serviceId, availableSlots[index].time, status, createdAt, comment);
  }

  /* ---------- Прошлые 6 дней: завершённые визиты и отмены ---------- */
  const completedServices = [
    'combo',
    'haircut',
    'beard',
    'royal-shave',
    'haircut',
    'combo',
    'gray',
    'machine-cut',
    'combo',
    'haircut',
  ];
  const secondServices = [
    'beard',
    'machine-cut',
    'styling',
    'gray',
    'kids',
    'royal-shave',
    'haircut',
    'beard',
    'machine-cut',
    'styling',
  ];
  const comments = [
    'Первый раз у вас. Хочу более короткие боковые зоны.',
    'Записался по рекомендации друга.',
    'Пожалуйста, без сильной укладки — люблю естественность.',
    'Важно сохранить длину сверху.',
  ];

  for (let offset = -6; offset <= -1; offset += 1) {
    const abs = Math.abs(offset);
    for (let masterIndex = 0; masterIndex < masters.length; masterIndex += 1) {
      const firstService = completedServices[(abs * 2 + masterIndex * 3) % completedServices.length];
      bookAt(
        offset,
        masterIndex,
        firstService,
        'completed',
        0.08 + ((abs + masterIndex) % 3) * 0.1,
        createdAtForPast(offset, masterIndex, 0),
        (abs + masterIndex) % 4 === 0 ? comments[(abs + masterIndex) % comments.length] : undefined,
      );

      if ((abs + masterIndex) % 3 !== 0) {
        const secondService = secondServices[(abs + masterIndex * 2) % secondServices.length];
        bookAt(
          offset,
          masterIndex,
          secondService,
          'completed',
          0.55 + ((abs + masterIndex) % 3) * 0.09,
          createdAtForPast(offset, masterIndex, 1),
        );
      }
    }

    if (abs % 2 === 0) {
      bookAt(-abs, 0, 'styling', 'cancelled', 0.92, createdAtForPast(offset, 0, 2));
    }
  }

  /* ---------- Сегодня: завершённые, подтверждённые, ожидающие и отмена ---------- */
  const todayCompleted = ['combo', 'haircut', 'combo'];
  const todayConfirmed = ['beard', 'combo', 'royal-shave'];
  const todayPending = ['machine-cut', 'kids', 'haircut'];
  const workingToday: number[] = [];

  for (let masterIndex = 0; masterIndex < masters.length; masterIndex += 1) {
    if (!isMasterWorking(masters[masterIndex], today)) continue;
    workingToday.push(masterIndex);

    bookAt(
      0,
      masterIndex,
      todayCompleted[masterIndex % todayCompleted.length],
      'completed',
      0.05,
      createdAtBeforeNow(60 * 26 + masterIndex * 45),
      masterIndex === 1 ? 'Пожалуйста, сделайте плавный переход на висках.' : undefined,
    );
    bookAt(
      0,
      masterIndex,
      todayConfirmed[masterIndex % todayConfirmed.length],
      'confirmed',
      0.4,
      createdAtBeforeNow(60 * 5 + masterIndex * 35),
    );
    bookAt(
      0,
      masterIndex,
      todayPending[masterIndex % todayPending.length],
      'pending',
      0.74,
      createdAtBeforeNow(48 + masterIndex * 19),
    );
  }

  if (workingToday.length > 0) {
    bookAt(0, workingToday[0], 'styling', 'cancelled', 0.94, createdAtBeforeNow(300), 'Клиент попросил перенести визит.');
  }

  /* ---------- Будущие 5 дней: подтверждённые и ожидающие заявки ---------- */
  const futureServices = [
    'haircut',
    'combo',
    'beard',
    'machine-cut',
    'royal-shave',
    'styling',
    'kids',
    'gray',
    'combo',
    'haircut',
  ];

  for (let offset = 1; offset <= 5; offset += 1) {
    for (let masterIndex = 0; masterIndex < masters.length; masterIndex += 1) {
      if ((offset * 2 + masterIndex) % 4 === 0) continue;

      const serviceId = futureServices[(offset * 3 + masterIndex * 2) % futureServices.length];
      const status: BookingStatus = (offset + masterIndex) % 2 === 0 ? 'confirmed' : 'pending';
      const ratio = 0.2 + ((offset * 3 + masterIndex * 2) % 5) * 0.13;
      bookAt(offset, masterIndex, serviceId, status, ratio, createdAtBeforeNow(60 * (4 + offset + masterIndex * 2)));

      if ((offset + masterIndex) % 3 === 0) {
        const extraServiceId = futureServices[(offset + masterIndex + 4) % futureServices.length];
        bookAt(
          offset,
          masterIndex,
          extraServiceId,
          offset === 1 ? 'confirmed' : 'pending',
          0.72,
          createdAtBeforeNow(110 + masterIndex * 25),
        );
      }
    }
  }

  return {
    version: DB_VERSION,
    services,
    masters,
    bookings,
    settings,
    nextBookingNumber: sequence,
  };
}
