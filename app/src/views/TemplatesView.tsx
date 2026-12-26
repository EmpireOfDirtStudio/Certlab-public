import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { ItemCategory, StorefrontConfig, StorefrontState } from '../types';

interface Props {
  storefront: StorefrontConfig;
  state: StorefrontState;
  onToggleTemplate: (id: string) => void;
  onAddTemplate: (name: string, category: ItemCategory, renewalCycle: string) => void;
  onDeleteTemplate: (id: string) => void;
}

export function TemplatesView({ storefront, state, onToggleTemplate, onAddTemplate, onDeleteTemplate }: Props) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<ItemCategory>('person');
  const [cycle, setCycle] = useState('Annual');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAddTemplate(name.trim(), category, cycle);
    setName('');
  };

  return (
    <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="card">
        <div className="card-head">
          <div>
            <h3>{storefront.label} Starter Checklist</h3>
            <div style={{ fontSize: 12, color: 'var(--muted)' }}>
              Toggle requirements on/off or remove items—same shared engine, tailored to this vertical.
            </div>
          </div>
          <span className="badge badge-pending">
            {state.templates.filter((t) => t.enabled).length} active
          </span>
        </div>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Requirement</th>
                <th>Applies To</th>
                <th>Typical Cycle</th>
                <th style={{ textAlign: 'right' }}>Enabled</th>
                <th style={{ textAlign: 'right' }}>Remove</th>
              </tr>
            </thead>
            <tbody>
              {state.templates.map((t) => (
                <tr key={t.id}>
                  <td style={{ fontWeight: 600 }}>{t.name}</td>
                  <td>
                    <span className="badge badge-neutral">
                      {t.category === 'asset' ? storefront.assetLabel : storefront.personLabel}
                    </span>
                  </td>
                  <td style={{ color: 'var(--muted)', fontSize: 12.5 }}>{t.renewalCycle}</td>
                  <td style={{ textAlign: 'right' }}>
                    <button
                      className={`switch ${t.enabled ? 'on' : ''}`}
                      aria-label={`Toggle ${t.name}`}
                      onClick={() => onToggleTemplate(t.id)}
                    />
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <button
                      className="btn btn-sm btn-danger-ghost"
                      onClick={() => onDeleteTemplate(t.id)}
                      title={`Remove ${t.name}`}
                      aria-label={`Remove ${t.name}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card card-pad">
        <h3 style={{ margin: '0 0 12px', fontSize: 14 }}>Add Custom Requirement</h3>
        <form onSubmit={handleAdd} style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <input
            className="input"
            style={{ flex: '1 1 240px' }}
            placeholder="e.g., Laser Safety Officer (LSO) Certificate"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <select className="select" value={category} onChange={(e) => setCategory(e.target.value as ItemCategory)}>
            <option value="person">{storefront.personLabel}</option>
            <option value="asset">{storefront.assetLabel}</option>
          </select>
          <select className="select" value={cycle} onChange={(e) => setCycle(e.target.value)}>
            <option>Annual</option>
            <option>Every 2 years</option>
            <option>Every 3 years</option>
            <option>Quarterly</option>
          </select>
          <button type="submit" className="btn btn-primary">
            <Plus size={14} /> Add Requirement
          </button>
        </form>
      </div>
    </div>
  );
}
