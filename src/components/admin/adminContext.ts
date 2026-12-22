import { useOutletContext } from 'react-router-dom';

export interface NewBookingPrefill {
  date?: string;
  time?: string;
  masterId?: string;
  serviceId?: string;
}

export interface AdminOutletContext {
  openNewBooking: (prefill?: NewBookingPrefill) => void;
}

export function useAdminOutlet(): AdminOutletContext {
  return useOutletContext<AdminOutletContext>();
}
