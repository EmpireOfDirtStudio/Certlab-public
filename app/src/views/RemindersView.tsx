import type { ReminderSettings, StorefrontState } from '../types';

interface Props {
  state: StorefrontState;
  onToggleReminder: (key: keyof ReminderSettings) => void;
}

const RULES: { key: keyof ReminderSettings; label: string; desc: string }[] = [
  { key: 'days30', label: '30 days before expiration', desc: 'First friendly heads-up with magic upload link.' },
  { key: 'days14', label: '14 days before expiration', desc: 'Second nudge with direct phone-upload shortcut.' },
  { key: 'days7', label: '7 days before expiration', desc: 'Urgent reminder sent to the provider or vendor.' },
  { key: 'days1', label: '1 day before expiration', desc: 'Final warning before status switches to Expired.' },
  { key: 'weeklyOverdue', label: 'Weekly overdue follow-up', desc: 'Repeats every 7 days until a renewal is approved.' },
  { key: 'ccOwnerAt7Days', label: 'CC clinic owner at 7 days out', desc: 'Escalates overdue risk automatically to management.' },
];

export function RemindersView({ state, onToggleReminder }: Props) {
  return (
    <div className="grid-2">
      <div className="card">
        <div className="card-head">
          <h3>Automated Reminder Cadence</h3>
        </div>
        <div style={{ padding: '6px 20px 14px' }}>
          {RULES.map((r) => (
            <div
              key={r.key}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 14,
                padding: '13px 0',
                borderBottom: '1px solid #eef2f6',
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
          <h3>Recent Activity Log</h3>
          <span className="badge badge-neutral">{state.activity.length} events</span>
        </div>
        <div style={{ padding: '8px 20px 16px' }}>
          {state.activity.map((ev) => (
            <div
              key={ev.id}
              style={{
                padding: '11px 0',
                borderBottom: '1px solid #eef2f6',
                fontSize: 12.5,
              }}
            >
              <div style={{ color: 'var(--ink)' }}>{ev.message}</div>
              <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 2 }}>{ev.timestamp}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
