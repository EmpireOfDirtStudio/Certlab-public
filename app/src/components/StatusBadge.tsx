import { Check, Clock, AlertTriangle, Sparkles } from 'lucide-react';
import type { RecordStatus } from '../types';

interface Props {
  status: RecordStatus;
  daysLeft?: number;
}

export function StatusBadge({ status, daysLeft }: Props) {
  if (status === 'pending') {
    return (
      <span className="badge badge-pending">
        <Sparkles size={11} />
        Pending Review
      </span>
    );
  }
  if (status === 'expired') {
    const label = typeof daysLeft === 'number' && daysLeft < 0 ? `Expired (${Math.abs(daysLeft)}d)` : 'Expired';
    return (
      <span className="badge badge-expired">
        <AlertTriangle size={11} />
        {label}
      </span>
    );
  }
  if (status === 'soon') {
    const label = typeof daysLeft === 'number' ? `${daysLeft}d left` : 'Due Soon';
    return (
      <span className="badge badge-soon">
        <Clock size={11} />
        {label}
      </span>
    );
  }
  return (
    <span className="badge badge-valid">
      <Check size={11} strokeWidth={2.8} />
      Valid
    </span>
  );
}
