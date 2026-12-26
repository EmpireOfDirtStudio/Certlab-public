import { CheckCircle2, X } from 'lucide-react';

interface Props {
  message: string | null;
  onClose: () => void;
}

export function Toast({ message, onClose }: Props) {
  if (!message) return null;
  return (
    <div className="toast" role="status">
      <CheckCircle2 size={16} color="#2dd4bf" />
      <span>{message}</span>
      <button
        onClick={onClose}
        aria-label="Dismiss notification"
        style={{ background: 'transparent', border: 0, color: '#94a3b8', cursor: 'pointer', padding: 0, display: 'flex' }}
      >
        <X size={14} />
      </button>
    </div>
  );
}
