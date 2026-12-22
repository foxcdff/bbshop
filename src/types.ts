export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export interface DaySchedule {
  enabled: boolean;
  start: string;
  end: string;
}

export interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  duration: number;
  category: string;
  image: string;
  isActive: boolean;
  badge?: string;
}

export interface Master {
  id: string;
  name: string;
  role: string;
  experience: number;
  bio: string;
  photo: string;
  specialties: string[];
  schedule: DaySchedule[];
  onlineEnabled: boolean;
}

export interface BookingHistoryEvent {
  status: BookingStatus;
  at: string;
  note?: string;
}

export interface Booking {
  id: string;
  clientName: string;
  phone: string;
  serviceId: string;
  serviceName: string;
  price: number;
  duration: number;
  masterId: string;
  masterName: string;
  date: string;
  time: string;
  status: BookingStatus;
  comment?: string;
  source: 'online' | 'admin';
  createdAt: string;
  history: BookingHistoryEvent[];
}

export interface Settings {
  name: string;
  tagline: string;
  phone: string;
  whatsapp: string;
  instagram: string;
  email: string;
  address: string;
  city: string;
  workingHours: DaySchedule[];
}

export interface AppData {
  version: number;
  services: Service[];
  masters: Master[];
  bookings: Booking[];
  settings: Settings;
  nextBookingNumber: number;
}

export interface BookingInput {
  clientName: string;
  phone: string;
  serviceId: string;
  masterId: string;
  date: string;
  time: string;
  comment?: string;
  source: 'online' | 'admin';
}

export interface BookingPreset {
  serviceId?: string;
  masterId?: string;
  nonce: number;
}
