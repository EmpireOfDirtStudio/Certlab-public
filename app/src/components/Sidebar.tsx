import {
  ShieldCheck,
  LayoutDashboard,
  Users,
  ClipboardList,
  Bell,
  CreditCard,
  X,
} from 'lucide-react';
import type { StorefrontConfig, StorefrontId } from '../types';
import { STOREFRONT_LIST } from '../storefronts';

export type NavTab = 'dashboard' | 'directory' | 'templates' | 'reminders' | 'billing';

interface Props {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  storefront: StorefrontConfig;
  onChangeStorefront: (id: StorefrontId) => void;
  staffCount: number;
  expiredCount: number;
  pendingCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  activeTab,
  onSelectTab,
  storefront,
  onChangeStorefront,
  staffCount,
  expiredCount,
  pendingCount,
  mobileOpen,
  onCloseMobile,
}: Props) {
  const nav = (tab: NavTab) => {
    onSelectTab(tab);
    onCloseMobile();
  };

  const seatLimit = 15;
  const pct = Math.min(100, Math.round((staffCount / seatLimit) * 100));

  return (
    <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
      <div className="brand-row" style={{ justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div className="brand-logo">
            <ShieldCheck size={17} />
          </div>
          <div>
            <div className="brand-title">CertGuard</div>
            <div className="brand-sub">Compliance Desk</div>
          </div>
        </div>
        {mobileOpen && (
          <button
            onClick={onCloseMobile}
            aria-label="Close menu"
            style={{ background: 'transparent', border: 0, color: '#94a3b8', cursor: 'pointer' }}
          >
            <X size={18} />
          </button>
        )}
      </div>

      <div className="store-switcher">
        <label htmlFor="sf-select">Storefront Preset</label>
        <select
          id="sf-select"
          value={storefront.id}
          onChange={(e) => onChangeStorefront(e.target.value as StorefrontId)}
        >
          {STOREFRONT_LIST.map((sf) => (
            <option key={sf.id} value={sf.id}>
              {sf.label}
            </option>
          ))}
        </select>
      </div>

      <div className="nav-section-label">Workspace</div>

      <button className={`nav-btn ${activeTab === 'dashboard' ? 'active' : ''}`} onClick={() => nav('dashboard')}>
        <span className="nav-btn-left">
          <LayoutDashboard size={16} />
          Overview
        </span>
        {(expiredCount > 0 || pendingCount > 0) && (
          <span className={`nav-badge ${expiredCount > 0 ? 'warn' : ''}`}>
            {expiredCount + pendingCount}
          </span>
        )}
      </button>

      <button className={`nav-btn ${activeTab === 'directory' ? 'active' : ''}`} onClick={() => nav('directory')}>
        <span className="nav-btn-left">
          <Users size={16} />
          {storefront.personLabel}
        </span>
      </button>

      <button className={`nav-btn ${activeTab === 'templates' ? 'active' : ''}`} onClick={() => nav('templates')}>
        <span className="nav-btn-left">
          <ClipboardList size={16} />
          Preset Checklists
        </span>
      </button>

      <button className={`nav-btn ${activeTab === 'reminders' ? 'active' : ''}`} onClick={() => nav('reminders')}>
        <span className="nav-btn-left">
          <Bell size={16} />
          Reminders &amp; Log
        </span>
      </button>

      <div className="nav-section-label" style={{ marginTop: 18 }}>Account</div>

      <button className={`nav-btn ${activeTab === 'billing' ? 'active' : ''}`} onClick={() => nav('billing')}>
        <span className="nav-btn-left">
          <CreditCard size={16} />
          Plan &amp; Billing
        </span>
      </button>

      <div className="sidebar-footer">
        <div style={{ display: 'flex', justifyContent: 'space-between', color: '#e2e8f0', fontWeight: 600 }}>
          <span>Clinic Plan</span>
          <span className="tabular">{staffCount} / {seatLimit}</span>
        </div>
        <div className="usage-bar">
          <div className="usage-fill" style={{ width: `${pct}%` }} />
        </div>
        <div style={{ marginTop: 8, fontSize: 10.5 }}>Zero patient data · Non-HIPAA</div>
      </div>
    </aside>
  );
}
