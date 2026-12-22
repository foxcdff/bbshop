import type { BookingStatus } from '../../types';
import { STATUS_LABELS, STATUS_SHORT_LABELS } from '../../lib/booking';

interface StatusBadgeProps {
  status: BookingStatus;
  short?: boolean;
}

export function StatusBadge({ status, short = false }: StatusBadgeProps) {
  const label = short ? STATUS_SHORT_LABELS[status] : STATUS_LABELS[status];
  return (
    <span className={`status-badge status-badge--${status}`} title={STATUS_LABELS[status]}>
      <i aria-hidden="true" />
      {label}
    </span>
  );
}
