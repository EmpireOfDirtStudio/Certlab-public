import { useMemo, useState } from 'react';
import {
  Search,
  Send,
  ExternalLink,
  Check,
  X,
  FileText,
  Download,
  Plus,
  AlertTriangle,
  Clock,
  ShieldCheck,
  Eye,
  Copy,
  Trash2,
} from 'lucide-react';
import type { ComplianceRecord, RecordStatus, StorefrontState } from '../types';
import {
  computeComplianceScore,
  daysUntil,
  formatShortDate,
  getInitials,
  getRecordStatus,
} from '../utils/status';
import { ScoreRing } from '../components/ScoreRing';
import { StatusBadge } from '../components/StatusBadge';

interface Props {
  state: StorefrontState;
  onSendReminder: (record: ComplianceRecord) => void;
  onOpenMagicLink: (recordId: string) => void;
  onCopyMagicLink: (recordId: string) => void;
  onApprovePending: (recordId: string) => void;
  onRejectPending: (recordId: string) => void;
  onAddRecord: (itemId: string, requirementName: string, expiresAt: string, fileName?: string) => void;
  onUpdateRecordDate: (recordId: string, expiresAt: string) => void;
  onDeleteRecord: (recordId: string) => void;
  onExportHTML: () => void;
  onExportCSV: () => void;
}

export function DashboardView({
  state,
  onSendReminder,
  onOpenMagicLink,
  onCopyMagicLink,
  onApprovePending,
  onRejectPending,
  onAddRecord,
  onUpdateRecordDate,
  onDeleteRecord,
  onExportHTML,
  onExportCSV,
}: Props) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | RecordStatus>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [previewRecId, setPreviewRecId] = useState<string | null>(null);
  const [newItemId, setNewItemId] = useState(state.items[0]?.id ?? '');
  const [newReq, setNewReq] = useState(state.templates.find((t) => t.enabled)?.name ?? '');
  const [newDate, setNewDate] = useState('');
  const [newFile, setNewFile] = useState('');

  const counts = useMemo(() => {
    let expired = 0;
    let soon = 0;
    let valid = 0;
    let pending = 0;
    state.records.forEach((r) => {
      const s = getRecordStatus(r);
      if (s === 'expired') expired++;
      else if (s === 'soon') soon++;
      else if (s === 'pending') pending++;
      else valid++;
    });
    return { expired, soon, valid, pending };
  }, [state.records]);

  const total = Math.max(1, state.records.length);
  const score = useMemo(() => computeComplianceScore(state.records), [state.records]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.records
      .map((rec) => {
        const item = state.items.find((i) => i.id === rec.itemId);
        const status = getRecordStatus(rec);
        const days = daysUntil(rec.expiresAt);
        return { rec, item, status, days };
      })
      .filter(({ rec, item, status }) => {
        if (filter !== 'all' && status !== filter) return false;
        if (!q) return true;
        return (
          (item?.name.toLowerCase().includes(q) ?? false) ||
          rec.requirementName.toLowerCase().includes(q) ||
          (rec.fileName?.toLowerCase().includes(q) ?? false)
        );
      })
      .sort((a, b) => {
        const order: Record<RecordStatus, number> = { pending: 0, expired: 1, soon: 2, valid: 3 };
        if (order[a.status] !== order[b.status]) return order[a.status] - order[b.status];
        return a.days - b.days;
      });
  }, [state.records, state.items, search, filter]);

  const previewRec = previewRecId ? state.records.find((r) => r.id === previewRecId) : null;
  const previewItem = previewRec ? state.items.find((i) => i.id === previewRec.itemId) : undefined;
  const previewStatus = previewRec ? getRecordStatus(previewRec) : 'valid';
  const previewDays = previewRec ? daysUntil(previewRec.expiresAt) : 0;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemId || !newReq || !newDate) return;
    onAddRecord(newItemId, newReq, newDate, newFile || undefined);
    setShowAddModal(false);
    setNewDate('');
    setNewFile('');
  };

  return (
    <div className="fade-in">
      {/* KPI Strip */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div>
            <div className="kpi-label">Audit Readiness</div>
            <div className="kpi-value tabular">{score}%</div>
            <div className="kpi-sub">{state.records.length} tracked records</div>
          </div>
          <ScoreRing score={score} />
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Expired</div>
            <div className="kpi-value tabular" style={{ color: counts.expired > 0 ? 'var(--red)' : 'var(--ink)' }}>
              {counts.expired}
            </div>
            <div className="kpi-sub">{counts.expired > 0 ? 'Immediate follow-up' : 'All clear today'}</div>
          </div>
          <div className="kpi-icon-box" style={{ background: counts.expired > 0 ? 'var(--red-soft)' : 'var(--teal-soft)', color: counts.expired > 0 ? 'var(--red)' : 'var(--teal)' }}>
            <AlertTriangle size={17} />
          </div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Due ≤ 30 Days</div>
            <div className="kpi-value tabular" style={{ color: counts.soon > 0 ? 'var(--amber)' : 'var(--ink)' }}>
              {counts.soon}
            </div>
            <div className="kpi-sub">Auto-reminders active</div>
          </div>
          <div className="kpi-icon-box" style={{ background: 'var(--amber-soft)', color: 'var(--amber)' }}>
            <Clock size={17} />
          </div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Valid On File</div>
            <div className="kpi-value tabular" style={{ color: 'var(--teal)' }}>
              {counts.valid}
              {counts.pending > 0 && (
                <span style={{ fontSize: 13, color: 'var(--accent)', marginLeft: 7, fontWeight: 600 }}>
                  +{counts.pending} review
                </span>
              )}
            </div>
            <div className="kpi-sub">Verified &amp; audit-ready</div>
          </div>
          <div className="kpi-icon-box" style={{ background: 'var(--teal-soft)', color: 'var(--teal)' }}>
            <ShieldCheck size={17} />
          </div>
        </div>
      </div>

      {/* Compliance Health Breakdown Bar */}
      <div className="health-strip">
        <div className="health-bar-track">
          <div className="health-seg" style={{ width: `${(counts.valid / total) * 100}%`, background: 'var(--bar-valid)' }} />
          <div className="health-seg" style={{ width: `${(counts.pending / total) * 100}%`, background: 'var(--bar-pending)' }} />
          <div className="health-seg" style={{ width: `${(counts.soon / total) * 100}%`, background: 'var(--bar-soon)' }} />
          <div className="health-seg" style={{ width: `${(counts.expired / total) * 100}%`, background: 'var(--bar-expired)' }} />
        </div>
        <div className="health-legend">
          <div className="legend-items">
            <span className="legend-item"><span className="legend-dot" style={{ background: 'var(--bar-valid)' }} />Valid ({counts.valid})</span>
            <span className="legend-item"><span className="legend-dot" style={{ background: 'var(--bar-pending)' }} />Pending Review ({counts.pending})</span>
            <span className="legend-item"><span className="legend-dot" style={{ background: 'var(--bar-soon)' }} />Due ≤30d ({counts.soon})</span>
            <span className="legend-item"><span className="legend-dot" style={{ background: 'var(--bar-expired)' }} />Expired ({counts.expired})</span>
          </div>
          <span style={{ fontSize: 11, fontWeight: 500 }}>Non-patient business records only</span>
        </div>
      </div>

      {/* Main Compliance Table Card */}
      <div className="card">
        <div className="card-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <div className="search-wrap">
              <Search size={14} />
              <input
                className="input"
                type="text"
                placeholder="Search person, asset, or doc..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="pill-group" role="tablist" aria-label="Status filter">
              {(['all', 'pending', 'expired', 'soon', 'valid'] as const).map((st) => (
                <button
                  key={st}
                  className={`pill-tab ${filter === st ? 'active' : ''}`}
                  onClick={() => setFilter(st)}
                >
                  {st === 'all' ? 'All' : st === 'soon' ? 'Due ≤30d' : st.charAt(0).toUpperCase() + st.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <button className="btn btn-sm" onClick={() => setShowAddModal(true)}>
              <Plus size={14} /> Add Record
            </button>
            <button className="btn btn-sm" onClick={onExportCSV}>
              <Download size={14} /> CSV
            </button>
            <button className="btn btn-sm btn-primary" onClick={onExportHTML}>
              <Download size={14} /> Export Audit Packet
            </button>
          </div>
        </div>

        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Person / Asset</th>
                <th>Requirement</th>
                <th>Expiration</th>
                <th>Status</th>
                <th>On-File Document</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: 40, color: 'var(--muted)' }}>
                    No compliance records match your current search or filter.
                  </td>
                </tr>
              ) : (
                filtered.map(({ rec, item, status, days }, idx) => (
                  <tr key={rec.id}>
                    <td>
                      <div className="entity-cell">
                        <span className={`avatar ${item?.category === 'asset' ? 'asset' : `tone-${idx % 4}`}`}>
                          {getInitials(item?.name ?? '?')}
                        </span>
                        <div>
                          <div className="entity-name">{item?.name ?? 'Unknown'}</div>
                          <div className="entity-role">{item?.role}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ fontWeight: 500 }}>{rec.requirementName}</td>
                    <td className="tabular">
                      {status === 'pending' && rec.pendingDate ? (
                        <div>
                          <div style={{ fontWeight: 600, color: 'var(--accent)' }}>
                            {formatShortDate(rec.pendingDate)}
                          </div>
                          <div style={{ fontSize: 11, color: 'var(--muted)' }}>
                            Was {formatShortDate(rec.expiresAt)}
                          </div>
                        </div>
                      ) : (
                        formatShortDate(rec.expiresAt)
                      )}
                    </td>
                    <td>
                      <StatusBadge status={status} daysLeft={days} />
                    </td>
                    <td>
                      <button className="doc-link" onClick={() => setPreviewRecId(rec.id)}>
                        <FileText size={13} />
                        <span>
                          {status === 'pending' && rec.pendingFileName
                            ? rec.pendingFileName
                            : rec.fileName ?? '—'}
                        </span>
                      </button>
                    </td>
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      {status === 'pending' ? (
                        <div style={{ display: 'inline-flex', gap: 6 }}>
                          <button className="btn btn-sm btn-primary" onClick={() => onApprovePending(rec.id)}>
                            <Check size={13} /> Approve
                          </button>
                          <button className="btn btn-sm btn-danger-ghost" onClick={() => onRejectPending(rec.id)}>
                            <X size={13} />
                          </button>
                        </div>
                      ) : (
                        <div style={{ display: 'inline-flex', gap: 4 }}>
                          <button
                            className="btn btn-sm btn-ghost"
                            onClick={() => setPreviewRecId(rec.id)}
                            title="Inspect document details"
                          >
                            <Eye size={13} />
                          </button>
                          <button
                            className="btn btn-sm btn-ghost"
                            onClick={() => onOpenMagicLink(rec.id)}
                            title="Open no-login mobile upload link"
                          >
                            <ExternalLink size={13} /> Magic Link
                          </button>
                          <button className="btn btn-sm" onClick={() => onSendReminder(rec)}>
                            <Send size={13} /> Remind
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Document Preview Slide-Over Drawer */}
      {previewRec && (
        <div className="drawer-backdrop" onClick={() => setPreviewRecId(null)}>
          <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
            <div className="card-head">
              <div>
                <h3 style={{ fontSize: 15 }}>Record Details</h3>
                <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{state.orgName}</div>
              </div>
              <button className="btn btn-sm btn-ghost" onClick={() => setPreviewRecId(null)}>
                <X size={16} />
              </button>
            </div>

            <div style={{ padding: 20, flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div className="doc-preview-box">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--muted)' }}>
                    Document Preview
                  </span>
                  <StatusBadge status={previewStatus} daysLeft={previewDays} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, margin: '18px 0' }}>
                  <div className="preview-line" style={{ width: '78%' }} />
                  <div className="preview-line" style={{ width: '92%' }} />
                  <div className="preview-line" style={{ width: '64%' }} />
                  <div className="preview-line" style={{ width: '86%' }} />
                </div>
                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--ink)' }}>
                  {previewRec.pendingFileName ?? previewRec.fileName ?? 'No file attached'}
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: 10, borderBottom: '1px solid var(--border)' }}>
                  <span style={{ color: 'var(--muted)' }}>Person / Asset</span>
                  <strong>{previewItem?.name ?? 'Unknown'}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: 10, borderBottom: '1px solid var(--border)' }}>
                  <span style={{ color: 'var(--muted)' }}>Requirement</span>
                  <strong>{previewRec.requirementName}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 10, borderBottom: '1px solid var(--border)' }}>
                  <span style={{ color: 'var(--muted)' }}>Expiration Date</span>
                  <input
                    className="input tabular"
                    type="date"
                    style={{ padding: '4px 8px', fontSize: 12.5, fontWeight: 600 }}
                    value={previewRec.expiresAt}
                    onChange={(e) => {
                      if (e.target.value) onUpdateRecordDate(previewRec.id, e.target.value);
                    }}
                    aria-label="Edit expiration date"
                  />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: 10, borderBottom: '1px solid var(--border)' }}>
                  <span style={{ color: 'var(--muted)' }}>Contact Email</span>
                  <span>{previewItem?.email ?? '—'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: 10, borderBottom: '1px solid var(--border)' }}>
                  <span style={{ color: 'var(--muted)' }}>Last Reminded</span>
                  <span>{previewRec.lastRemindedAt ?? 'Not yet sent'}</span>
                </div>
                <div style={{ display: 'flex', gap: 8, paddingTop: 4 }}>
                  <button
                    className="btn btn-sm"
                    style={{ flex: 1, justifyContent: 'center' }}
                    onClick={() => onCopyMagicLink(previewRec.id)}
                  >
                    <Copy size={13} /> Copy Magic Link
                  </button>
                  <button
                    className="btn btn-sm btn-danger-ghost"
                    onClick={() => {
                      onDeleteRecord(previewRec.id);
                      setPreviewRecId(null);
                    }}
                    title="Delete record"
                  >
                    <Trash2 size={13} /> Delete
                  </button>
                </div>
              </div>
            </div>

            <div className="modal-foot" style={{ justifyContent: 'space-between' }}>
              <button
                className="btn"
                onClick={() => {
                  onOpenMagicLink(previewRec.id);
                  setPreviewRecId(null);
                }}
              >
                <ExternalLink size={14} /> Open Magic Link
              </button>
              <button
                className="btn btn-primary"
                onClick={() => {
                  onSendReminder(previewRec);
                  setPreviewRecId(null);
                }}
              >
                <Send size={14} /> Send Reminder
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Record Modal */}
      {showAddModal && (
        <div className="modal-backdrop" onClick={() => setShowAddModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="card-head">
              <h3>Add Compliance Record</h3>
              <button className="btn btn-sm btn-ghost" onClick={() => setShowAddModal(false)}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleCreate}>
              <div className="modal-body">
                <div className="field">
                  <label>Person / Asset</label>
                  <select className="select" value={newItemId} onChange={(e) => setNewItemId(e.target.value)} required>
                    {state.items.map((it) => (
                      <option key={it.id} value={it.id}>
                        {it.name} — {it.role}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label>Requirement Name</label>
                  <input
                    className="input"
                    list="template-suggestions"
                    value={newReq}
                    onChange={(e) => setNewReq(e.target.value)}
                    placeholder="e.g., Malpractice Insurance (COI)"
                    required
                  />
                  <datalist id="template-suggestions">
                    {state.templates.map((t) => (
                      <option key={t.id} value={t.name} />
                    ))}
                  </datalist>
                </div>
                <div className="field">
                  <label>Expiration Date</label>
                  <input
                    className="input"
                    type="date"
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    required
                  />
                </div>
                <div className="field">
                  <label>Document Filename (optional)</label>
                  <input
                    className="input"
                    type="text"
                    value={newFile}
                    onChange={(e) => setNewFile(e.target.value)}
                    placeholder="e.g., License_2027.pdf"
                  />
                </div>
              </div>
              <div className="modal-foot">
                <button type="button" className="btn" onClick={() => setShowAddModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
