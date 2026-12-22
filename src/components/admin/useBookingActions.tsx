import { useCallback } from 'react';
import type { Booking, BookingStatus } from '../../types';
import { useStore } from '../../store/AppStore';
import { useUi } from '../../store/UiContext';
import { formatDateWithWeekday } from '../../lib/date';

export function useBookingActions() {
  const { updateBookingStatus } = useStore();
  const { toast, confirm } = useUi();

  const changeStatus = useCallback(
    async (booking: Booking, nextStatus: BookingStatus) => {
      if (booking.status === nextStatus) return;

      if (nextStatus === 'cancelled') {
        const isPending = booking.status === 'pending';
        const confirmed = await confirm({
          title: isPending ? 'Отклонить запись?' : 'Отменить запись?',
          message: (
            <>
              <strong>
                {booking.clientName} · {booking.serviceName}
              </strong>
              <br />
              {formatDateWithWeekday(booking.date)}, {booking.time} · мастер {booking.masterName}
              <br />
              <br />
              {isPending
                ? 'Заявка будет отклонена, а время освободится для других клиентов.'
                : 'Запись будет отменена, а время освободится для других клиентов.'}
            </>
          ),
          confirmLabel: isPending ? 'Отклонить' : 'Отменить запись',
          cancelLabel: 'Оставить',
          tone: 'danger',
        });
        if (!confirmed) return;
      }

      const changed = updateBookingStatus(booking.id, nextStatus);
      if (!changed) return;

      const messages: Record<BookingStatus, string> = {
        pending: 'Запись возвращена в ожидание',
        confirmed: 'Запись подтверждена',
        completed: 'Визит отмечен как выполненный',
        cancelled: booking.status === 'pending' ? 'Заявка отклонена' : 'Запись отменена',
      };
      toast(`${booking.id}: ${messages[nextStatus]}`, nextStatus === 'cancelled' ? 'info' : 'success');
    },
    [confirm, toast, updateBookingStatus],
  );

  return { changeStatus };
}
