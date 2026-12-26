import type { RecordStatus } from '../types';

interface Props {
  status: RecordStatus;
  daysLeft?: number;
}

export function StatusBadge({ status, daysLeft }: Props) {
  if (status === 'pending') {
    return (
      <span className="badge badge-pending">
        <span className="badge-dot" />
        Pending Review
      </span>
    );
  }
  if (status === 'expired') {
    const label = typeof daysLeft === 'number' && daysLeft < 0 ? `Expired (${Math.abs(daysLeft)}d)` : 'Expired';
    return (
      <span className="badge badge-expired">
        <span className="badge-dot" />
        {label}
      </span>
    );
  }
  if (status === 'soon') {
    const label = typeof daysLeft === 'number' ? `${daysLeft}d left` : 'Due Soon';
    return (
      <span className="badge badge-soon">
        <span className="badge-dot" />
        {label}
      </span>
    );
  }
  return (
    <span className="badge badge-valid">
      <span className="badge-dot" />
      Valid
    </span>
  );
}
