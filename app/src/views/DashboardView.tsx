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
  onApprovePending: (recordId: string) => void;
  onRejectPending: (recordId: string) => void;
  onAddRecord: (itemId: string, requirementName: string, expiresAt: string, fileName?: string) => void;
  onExportHTML: () => void;
  onExportCSV: () => void;
}

export function DashboardView({
  state,
  onSendReminder,
  onOpenMagicLink,
  onApprovePending,
  onRejectPending,
  onAddRecord,
  onExportHTML,
  onExportCSV,
}: Props) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | RecordStatus>('all');
  const [showAddModal, setShowAddModal] = useState(false);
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

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemId || !newReq || !newDate) return;
    onAddRecord(newItemId, newReq, newDate, newFile || undefined);
    setShowAddModal(false);
    setNewDate('');
    setNewFile('');
  };

  return (
    <div>
      {/* KPI Strip */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div>
            <div className="kpi-label">Audit Score</div>
            <div className="kpi-value tabular">{score}%</div>
            <div style={{ fontSize: 11.5, color: 'var(--muted)', marginTop: 2 }}>
              {state.records.length} tracked records
            </div>
          </div>
          <ScoreRing score={score} />
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Expired</div>
            <div className="kpi-value tabular" style={{ color: counts.expired > 0 ? 'var(--red)' : 'var(--ink)' }}>
              {counts.expired}
            </div>
            <div style={{ fontSize: 11.5, color: 'var(--muted)', marginTop: 2 }}>Needs immediate upload</div>
          </div>
          <span className={`badge ${counts.expired > 0 ? 'badge-expired' : 'badge-valid'}`}>
            {counts.expired > 0 ? 'Action' : 'Clear'}
          </span>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Due ≤ 30 Days</div>
            <div className="kpi-value tabular" style={{ color: counts.soon > 0 ? 'var(--amber)' : 'var(--ink)' }}>
              {counts.soon}
            </div>
            <div style={{ fontSize: 11.5, color: 'var(--muted)', marginTop: 2 }}>Auto-chasing active</div>
          </div>
          <span className="badge badge-soon">Upcoming</span>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Valid / Review</div>
            <div className="kpi-value tabular" style={{ color: 'var(--teal)' }}>
              {counts.valid}
              {counts.pending > 0 && (
                <span style={{ fontSize: 14, color: 'var(--accent)', marginLeft: 6 }}>
                  +{counts.pending} rev
                </span>
              )}
            </div>
            <div style={{ fontSize: 11.5, color: 'var(--muted)', marginTop: 2 }}>Audit-ready on file</div>
          </div>
          <span className="badge badge-valid">Ready</span>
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
                <th>Document</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: 36, color: 'var(--muted)' }}>
                    No compliance records match your filter.
                  </td>
                </tr>
              ) : (
                filtered.map(({ rec, item, status, days }) => (
                  <tr key={rec.id}>
                    <td>
                      <div className="entity-cell">
                        <span className={`avatar ${item?.category === 'asset' ? 'asset' : ''}`}>
                          {getInitials(item?.name ?? '?')}
                        </span>
                        <div>
                          <div className="entity-name">{item?.name ?? 'Unknown'}</div>
                          <div className="entity-role">{item?.role}</div>
                        </div>
                      </div>
                    </td>
                    <td>{rec.requirementName}</td>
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
                    <td style={{ fontSize: 12, color: 'var(--ink-2)' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                        <FileText size={13} color="#64748b" />
                        {status === 'pending' && rec.pendingFileName
                          ? rec.pendingFileName
                          : rec.fileName ?? '—'}
                      </span>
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
                        <div style={{ display: 'inline-flex', gap: 6 }}>
                          <button
                            className="btn btn-sm btn-ghost"
                            onClick={() => onOpenMagicLink(rec.id)}
                            title="Open no-login mobile upload link"
                          >
                            <ExternalLink size={13} /> Magic Link
                          </button>
                          <button
                            className="btn btn-sm"
                            onClick={() => onSendReminder(rec)}
                          >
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
