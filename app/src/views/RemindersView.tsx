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

const DOT_COLOR: Record<string, string> = {
  reminder: 'var(--bar-soon)',
  upload: 'var(--bar-pending)',
  approval: 'var(--bar-valid)',
  export: 'var(--ink)',
  system: 'var(--muted)',
};

export function RemindersView({ state, onToggleReminder }: Props) {
  return (
    <div className="grid-2 fade-in">
      <div className="card">
        <div className="card-head">
          <div>
            <h3>Automated Reminder Cadence</h3>
            <div style={{ fontSize: 12, color: 'var(--muted)' }}>
              Email-first chasing with one-tap renewal links
            </div>
          </div>
          <span className="badge badge-valid">Active</span>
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
                borderBottom: i === RULES.length - 1 ? 0 : '1px solid #eef2f6',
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
          <span className="badge badge-neutral">{state.activity.length} events</span>
        </div>
        <div style={{ padding: '12px 20px 16px' }}>
          {state.activity.map((ev, i) => (
            <div
              key={ev.id}
              style={{
                display: 'flex',
                gap: 12,
                padding: '11px 0',
                borderBottom: i === state.activity.length - 1 ? 0 : '1px solid #eef2f6',
                fontSize: 12.5,
              }}
            >
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: DOT_COLOR[ev.type] ?? '#64748b',
                  marginTop: 5,
                  flexShrink: 0,
                }}
              />
              <div>
                <div style={{ color: 'var(--ink)', lineHeight: 1.4 }}>{ev.message}</div>
                <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 2 }}>{ev.timestamp}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
