import { useState } from 'react';
import { Plus, Trash2, Mail, X } from 'lucide-react';
import type { ItemCategory, StorefrontConfig, StorefrontState, TrackedItem } from '../types';
import { getInitials, getRecordStatus } from '../utils/status';

interface Props {
  storefront: StorefrontConfig;
  state: StorefrontState;
  onAddItem: (item: Omit<TrackedItem, 'id'>) => void;
  onDeleteItem: (itemId: string) => void;
}

export function DirectoryView({ storefront, state, onAddItem, onDeleteItem }: Props) {
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState<ItemCategory>('person');
  const [isContractor, setIsContractor] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    onAddItem({ name: name.trim(), role: role.trim() || 'Team Member', email: email.trim(), category, isContractor });
    setName('');
    setRole('');
    setEmail('');
    setIsContractor(false);
    setShowAdd(false);
  };

  return (
    <div className="card">
      <div className="card-head">
        <div>
          <h3>{storefront.personLabel} &amp; {storefront.assetLabel}</h3>
          <div style={{ fontSize: 12, color: 'var(--muted)' }}>
            {state.items.length} tracked entities in {state.orgName}
          </div>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => setShowAdd(true)}>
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
              <th style={{ textAlign: 'right' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {state.items.map((item) => {
              const recs = state.records.filter((r) => r.itemId === item.id);
              const bad = recs.filter((r) => getRecordStatus(r) === 'expired').length;
              return (
                <tr key={item.id}>
                  <td>
                    <div className="entity-cell">
                      <span className={`avatar ${item.category === 'asset' ? 'asset' : ''}`}>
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
                      {item.category === 'asset' ? 'Asset / Facility' : item.isContractor ? '1099 Contractor' : 'Staff'}
                    </span>
                  </td>
                  <td style={{ color: 'var(--ink-2)', fontSize: 12.5 }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <Mail size={13} color="#64748b" />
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
                  <td style={{ textAlign: 'right' }}>
                    <button
                      className="btn btn-sm btn-danger-ghost"
                      onClick={() => onDeleteItem(item.id)}
                      title="Remove from directory"
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {showAdd && (
        <div className="modal-backdrop" onClick={() => setShowAdd(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="card-head">
              <h3>Add Person or Asset</h3>
              <button className="btn btn-sm btn-ghost" onClick={() => setShowAdd(false)}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="field">
                  <label>Category</label>
                  <select className="select" value={category} onChange={(e) => setCategory(e.target.value as ItemCategory)}>
                    <option value="person">Person (Staff / Provider / 1099)</option>
                    <option value="asset">Asset / Device / Facility</option>
                  </select>
                </div>
                <div className="field">
                  <label>Name</label>
                  <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., Alex Morgan, RN" required />
                </div>
                <div className="field">
                  <label>Role / Description</label>
                  <input className="input" value={role} onChange={(e) => setRole(e.target.value)} placeholder="e.g., Part-Time Injector" />
                </div>
                <div className="field">
                  <label>Notification Email</label>
                  <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="alex@clinic.com" required />
                </div>
                {category === 'person' && (
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5 }}>
                    <input type="checkbox" checked={isContractor} onChange={(e) => setIsContractor(e.target.checked)} />
                    Independent 1099 contractor
                  </label>
                )}
              </div>
              <div className="modal-foot">
                <button type="button" className="btn" onClick={() => setShowAdd(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Add to Directory</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
