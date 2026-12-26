import { Send, Trash2 } from 'lucide-react';
import type { ReminderSettings, StorefrontState } from '../types';
import { getRecordStatus } from '../utils/status';

interface Props {
  state: StorefrontState;
  onToggleReminder: (key: keyof ReminderSettings) => void;
  onRunBatchReminders: () => void;
  onClearActivity: () => void;
}

const RULES: { key: keyof ReminderSettings; label: string; desc: string }[] = [
  { key: 'days30', label: '30 days before expiration', desc: 'First friendly heads-up with magic upload link.' },
  { key: 'days14', label: '14 days before expiration', desc: 'Second nudge with direct phone-upload shortcut.' },
  { key: 'days7', label: '7 days before expiration', desc: 'Urgent reminder sent to the provider or vendor.' },
  { key: 'days1', label: '1 day before expiration', desc: 'Final warning before status switches to Expired.' },
  { key: 'weeklyOverdue', label: 'Weekly overdue follow-up', desc: 'Repeats every 7 days until a renewal is approved.' },
  { key: 'ccOwnerAt7Days', label: 'CC owner at 7 days out', desc: 'Escalates overdue risk automatically to management.' },
];

const DOT_COLOR: Record<string, string> = {
  reminder: 'var(--bar-soon)',
  upload: 'var(--bar-pending)',
  approval: 'var(--bar-valid)',
  export: 'var(--ink)',
  system: 'var(--muted)',
};

export function RemindersView({ state, onToggleReminder, onRunBatchReminders, onClearActivity }: Props) {
  const dueCount = state.records.filter((r) => {
    const s = getRecordStatus(r);
    return s === 'expired' || s === 'soon';
  }).length;

  return (
    <div className="grid-2 fade-in">
      <div className="card">
        <div className="card-head">
          <div>
            <h3>Automated Reminder Cadence</h3>
            <div style={{ fontSize: 12, color: 'var(--muted)' }}>
              {dueCount} record{dueCount === 1 ? '' : 's'} currently due or overdue
            </div>
          </div>
          <button
            className="btn btn-sm btn-primary"
            onClick={onRunBatchReminders}
            disabled={dueCount === 0}
            style={{ opacity: dueCount === 0 ? 0.5 : 1 }}
          >
            <Send size={13} /> Run Due Check ({dueCount})
          </button>
        </div>
        <div style={{ padding: '6px 20px 14px' }}>
          {RULES.map((r, i) => (
            <div
              key={r.key}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 14,
                padding: '13px 0',
                borderBottom: i === RULES.length - 1 ? 0 : '1px solid var(--table-row-border)',
              }}
            >
              <div>
                <div style={{ fontWeight: 600, fontSize: 13 }}>{r.label}</div>
                <div style={{ fontSize: 12, color: 'var(--muted)' }}>{r.desc}</div>
              </div>
              <button
                className={`switch ${state.reminders[r.key] ? 'on' : ''}`}
                aria-label={`Toggle ${r.label}`}
                onClick={() => onToggleReminder(r.key)}
              />
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="card-head">
          <div>
            <h3>Audit Activity Log</h3>
            <div style={{ fontSize: 12, color: 'var(--muted)' }}>Timestamped history of alerts, uploads &amp; approvals</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span className="badge badge-neutral">{state.activity.length} events</span>
            {state.activity.length > 0 && (
              <button className="btn btn-sm btn-ghost" onClick={onClearActivity} title="Clear log">
                <Trash2 size={13} />
              </button>
            )}
          </div>
        </div>
        <div style={{ padding: '8px 20px 16px', maxHeight: 420, overflowY: 'auto' }}>
          {state.activity.length === 0 ? (
            <div style={{ padding: '28px 0', textAlign: 'center', color: 'var(--muted)', fontSize: 12.5 }}>
              No activity logged yet. Send a reminder or run a due check to record events.
            </div>
          ) : (
            state.activity.map((ev, i) => (
              <div
                key={ev.id}
                style={{
                  display: 'flex',
                  gap: 12,
                  padding: '11px 0',
                  borderBottom: i === state.activity.length - 1 ? 0 : '1px solid var(--table-row-border)',
                  fontSize: 12.5,
                }}
              >
                <span
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    background: DOT_COLOR[ev.type] ?? 'var(--muted)',
                    marginTop: 5,
                    flexShrink: 0,
                  }}
                />
                <div>
                  <div style={{ color: 'var(--ink)', lineHeight: 1.4 }}>{ev.message}</div>
                  <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 2 }}>{ev.timestamp}</div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
