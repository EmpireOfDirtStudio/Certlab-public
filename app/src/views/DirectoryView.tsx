import { useMemo, useState } from 'react';
import { Plus, Trash2, Mail, X, Search, Pencil } from 'lucide-react';
import type { ItemCategory, StorefrontConfig, StorefrontState, TrackedItem } from '../types';
import { getInitials, getRecordStatus } from '../utils/status';

interface Props {
  storefront: StorefrontConfig;
  state: StorefrontState;
  onAddItem: (item: Omit<TrackedItem, 'id'>) => void;
  onUpdateItem: (item: TrackedItem) => void;
  onDeleteItem: (itemId: string) => void;
}

export function DirectoryView({ storefront, state, onAddItem, onUpdateItem, onDeleteItem }: Props) {
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<'all' | ItemCategory>('all');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState<ItemCategory>('person');
  const [isContractor, setIsContractor] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.items.filter((it) => {
      if (catFilter !== 'all' && it.category !== catFilter) return false;
      if (!q) return true;
      return (
        it.name.toLowerCase().includes(q) ||
        it.role.toLowerCase().includes(q) ||
        it.email.toLowerCase().includes(q)
      );
    });
  }, [state.items, search, catFilter]);

  const openAdd = () => {
    setEditingId(null);
    setName('');
    setRole('');
    setEmail('');
    setCategory('person');
    setIsContractor(false);
    setShowModal(true);
  };

  const openEdit = (it: TrackedItem) => {
    setEditingId(it.id);
    setName(it.name);
    setRole(it.role);
    setEmail(it.email);
    setCategory(it.category);
    setIsContractor(Boolean(it.isContractor));
    setShowModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    if (editingId) {
      onUpdateItem({
        id: editingId,
        name: name.trim(),
        role: role.trim() || 'Team Member',
        email: email.trim(),
        category,
        isContractor: category === 'person' ? isContractor : false,
      });
    } else {
      onAddItem({
        name: name.trim(),
        role: role.trim() || 'Team Member',
        email: email.trim(),
        category,
        isContractor: category === 'person' ? isContractor : false,
      });
    }
    setShowModal(false);
  };

  return (
    <div className="card fade-in">
      <div className="card-head">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <div className="search-wrap">
            <Search size={14} />
            <input
              className="input"
              type="text"
              placeholder="Search name, role, or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="pill-group">
            <button className={`pill-tab ${catFilter === 'all' ? 'active' : ''}`} onClick={() => setCatFilter('all')}>All ({state.items.length})</button>
            <button className={`pill-tab ${catFilter === 'person' ? 'active' : ''}`} onClick={() => setCatFilter('person')}>{storefront.personLabel}</button>
            <button className={`pill-tab ${catFilter === 'asset' ? 'active' : ''}`} onClick={() => setCatFilter('asset')}>{storefront.assetLabel}</button>
          </div>
        </div>
        <button className="btn btn-primary btn-sm" onClick={openAdd}>
          <Plus size={14} /> Add New
        </button>
      </div>

      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Type</th>
              <th>Contact Email</th>
              <th>Tracked Docs</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', padding: 36, color: 'var(--muted)' }}>
                  No matching entries found.
                </td>
              </tr>
            ) : (
              filtered.map((item, idx) => {
                const recs = state.records.filter((r) => r.itemId === item.id);
                const bad = recs.filter((r) => getRecordStatus(r) === 'expired').length;
                return (
                  <tr key={item.id}>
                    <td>
                      <div className="entity-cell">
                        <span className={`avatar ${item.category === 'asset' ? 'asset' : `tone-${idx % 4}`}`}>
                          {getInitials(item.name)}
                        </span>
                        <div>
                          <div className="entity-name">{item.name}</div>
                          <div className="entity-role">{item.role}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="badge badge-neutral">
                        {item.category === 'asset' ? storefront.assetLabel : item.isContractor ? '1099 / Sub' : 'Internal'}
                      </span>
                    </td>
                    <td style={{ color: 'var(--ink-2)', fontSize: 12.5 }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <Mail size={13} color="var(--muted)" />
                        {item.email}
                      </span>
                    </td>
                    <td>
                      <span className="tabular">{recs.length} docs</span>
                      {bad > 0 && (
                        <span className="badge badge-expired" style={{ marginLeft: 8 }}>
                          {bad} expired
                        </span>
                      )}
                    </td>
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <button
                        className="btn btn-sm btn-ghost"
                        onClick={() => openEdit(item)}
                        title="Edit entry"
                        aria-label={`Edit ${item.name}`}
                      >
                        <Pencil size={13} /> Edit
                      </button>
                      <button
                        className="btn btn-sm btn-danger-ghost"
                        onClick={() => onDeleteItem(item.id)}
                        title="Remove from directory"
                        aria-label={`Delete ${item.name}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-backdrop" onClick={() => setShowModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="card-head">
              <h3>{editingId ? 'Edit Directory Entry' : 'Add Person or Asset'}</h3>
              <button className="btn btn-sm btn-ghost" onClick={() => setShowModal(false)}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="field">
                  <label>Category</label>
                  <select className="select" value={category} onChange={(e) => setCategory(e.target.value as ItemCategory)}>
                    <option value="person">{storefront.personLabel}</option>
                    <option value="asset">{storefront.assetLabel}</option>
                  </select>
                </div>
                <div className="field">
                  <label>Name</label>
                  <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., Alex Morgan, RN" required />
                </div>
                <div className="field">
                  <label>Role / Description</label>
                  <input className="input" value={role} onChange={(e) => setRole(e.target.value)} placeholder="e.g., Part-Time Injector / Structural Sub" />
                </div>
                <div className="field">
                  <label>Notification Email</label>
                  <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="contact@company.com" required />
                </div>
                {category === 'person' && (
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5 }}>
                    <input type="checkbox" checked={isContractor} onChange={(e) => setIsContractor(e.target.checked)} />
                    Independent 1099 / outside sub-consultant
                  </label>
                )}
              </div>
              <div className="modal-foot">
                <button type="button" className="btn" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editingId ? 'Save Changes' : 'Add to Directory'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
