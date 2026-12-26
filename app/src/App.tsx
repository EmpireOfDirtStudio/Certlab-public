import { useEffect, useState } from 'react';
import { Menu, RotateCcw, Moon, Sun, Eye } from 'lucide-react';
import type {
  ComplianceRecord,
  ItemCategory,
  PlanId,
  ReminderSettings,
  StorefrontId,
  StorefrontState,
  TrackedItem,
} from './types';
import { STOREFRONTS } from './storefronts';
import { loadStorefrontState, resetStorefrontState, saveStorefrontState } from './data/storage';
import { getRecordStatus } from './utils/status';
import { exportAuditPacketCSV, exportAuditPacketHTML } from './utils/auditExport';
import { Sidebar, type NavTab } from './components/Sidebar';
import { Toast } from './components/Toast';
import { DashboardView } from './views/DashboardView';
import { DirectoryView } from './views/DirectoryView';
import { TemplatesView } from './views/TemplatesView';
import { RemindersView } from './views/RemindersView';
import { BillingView } from './views/BillingView';
import { MagicUploadView } from './views/MagicUploadView';

const TAB_TITLES: Record<NavTab, { title: string; subtitle: string }> = {
  dashboard: { title: 'Compliance Overview', subtitle: 'Live expiration tracking, renewals, and audit packet exports.' },
  directory: { title: 'Directory', subtitle: 'Manage providers, 1099 contractors, devices, and facility records.' },
  templates: { title: 'Preset Checklists', subtitle: 'Customize starter requirement packs for this storefront.' },
  reminders: { title: 'Reminders & Activity Log', subtitle: 'Automated chasing cadence and audit trail.' },
  billing: { title: 'Plan & Billing', subtitle: 'Flat size-band pricing — no per-provider surprise fees.' },
};

type ThemeMode = 'light' | 'dark';
type ColorBlindMode = 'none' | 'rg-safe' | 'by-safe';

export function App() {
  const [storefrontId, setStorefrontId] = useState<StorefrontId>('med-spa');
  const [state, setState] = useState<StorefrontState>(() => loadStorefrontState('med-spa'));
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [magicRecordId, setMagicRecordId] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      return localStorage.getItem('certguard_theme') === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });
  const [colorBlind, setColorBlind] = useState<ColorBlindMode>(() => {
    try {
      const v = localStorage.getItem('certguard_colorblind');
      return v === 'rg-safe' || v === 'by-safe' ? v : 'none';
    } catch {
      return 'none';
    }
  });

  const storefront = STOREFRONTS[storefrontId];

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem('certguard_theme', theme); } catch { /* ignore */ }
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('data-colorblind', colorBlind);
    try { localStorage.setItem('certguard_colorblind', colorBlind); } catch { /* ignore */ }
  }, [colorBlind]);

  useEffect(() => {
    saveStorefrontState(storefrontId, state);
  }, [storefrontId, state]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  const notify = (message: string) => setToast(message);

  const addActivity = (prev: StorefrontState, message: string, type: StorefrontState['activity'][number]['type']) => ({
    ...prev,
    activity: [
      { id: 'act-' + Date.now(), timestamp: 'Just now', message, type },
      ...prev.activity,
    ],
  });

  const handleChangeStorefront = (id: StorefrontId) => {
    setStorefrontId(id);
    setState(loadStorefrontState(id));
    setMagicRecordId(null);
    setActiveTab('dashboard');
    notify(`Switched storefront preset to ${STOREFRONTS[id].label}.`);
  };

  const handleSendReminder = (rec: ComplianceRecord) => {
    const item = state.items.find((i) => i.id === rec.itemId);
    setState((prev) =>
      addActivity(
        {
          ...prev,
          records: prev.records.map((r) => (r.id === rec.id ? { ...r, lastRemindedAt: 'Just now' } : r)),
        },
        `Sent magic upload reminder to ${item?.name ?? 'contact'} (${rec.requirementName}).`,
        'reminder'
      )
    );
    notify(`Magic link reminder sent to ${item?.email ?? 'contact'}.`);
  };

  const handleSubmitRenewal = (recordId: string, fileName: string, newExpiresAt: string) => {
    setState((prev) => {
      const rec = prev.records.find((r) => r.id === recordId);
      const item = prev.items.find((i) => i.id === rec?.itemId);
      return addActivity(
        {
          ...prev,
          records: prev.records.map((r) =>
            r.id === recordId
              ? { ...r, pendingReview: true, pendingFileName: fileName, pendingDate: newExpiresAt }
              : r
          ),
        },
        `Renewal uploaded via magic link for ${item?.name ?? 'record'} (${fileName}).`,
        'upload'
      );
    });
  };

  const handleApprovePending = (recordId: string) => {
    setState((prev) => {
      const rec = prev.records.find((r) => r.id === recordId);
      const item = prev.items.find((i) => i.id === rec?.itemId);
      return addActivity(
        {
          ...prev,
          records: prev.records.map((r) =>
            r.id === recordId
              ? {
                  ...r,
                  expiresAt: r.pendingDate ?? r.expiresAt,
                  fileName: r.pendingFileName ?? r.fileName,
                  pendingReview: false,
                  pendingDate: undefined,
                  pendingFileName: undefined,
                  uploadedAt: 'Just now',
                }
              : r
          ),
        },
        `Approved renewal for ${item?.name ?? 'record'} (${rec?.requirementName}).`,
        'approval'
      );
    });
    notify('Renewal approved and added to the Audit Packet.');
  };

  const handleRejectPending = (recordId: string) => {
    setState((prev) => ({
      ...prev,
      records: prev.records.map((r) =>
        r.id === recordId ? { ...r, pendingReview: false, pendingDate: undefined, pendingFileName: undefined } : r
      ),
    }));
    notify('Upload rejected — original document retained.');
  };

  const handleAddRecord = (itemId: string, requirementName: string, expiresAt: string, fileName?: string) => {
    const newRec: ComplianceRecord = {
      id: 'rec-' + Date.now(),
      itemId,
      requirementName,
      expiresAt,
      fileName: fileName || `${requirementName.replace(/\s+/g, '_')}.pdf`,
    };
    setState((prev) =>
      addActivity({ ...prev, records: [newRec, ...prev.records] }, `Added record: ${requirementName}.`, 'system')
    );
    notify('Compliance record added.');
  };

  const handleUpdateRecordDate = (recordId: string, expiresAt: string) => {
    setState((prev) => {
      const rec = prev.records.find((r) => r.id === recordId);
      return addActivity(
        {
          ...prev,
          records: prev.records.map((r) => (r.id === recordId ? { ...r, expiresAt } : r)),
        },
        `Updated expiration date for ${rec?.requirementName ?? 'record'} to ${expiresAt}.`,
        'system'
      );
    });
    notify('Expiration date updated.');
  };

  const handleDeleteRecord = (recordId: string) => {
    setState((prev) => {
      const rec = prev.records.find((r) => r.id === recordId);
      return addActivity(
        { ...prev, records: prev.records.filter((r) => r.id !== recordId) },
        `Deleted record: ${rec?.requirementName ?? 'record'}.`,
        'system'
      );
    });
    notify('Record deleted.');
  };

  const handleCopyMagicLink = (recordId: string) => {
    const url = `${window.location.origin}/?upload=${encodeURIComponent(recordId)}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).catch(() => {});
    }
    notify('Magic upload link copied to clipboard.');
  };

  const handleAddItem = (item: Omit<TrackedItem, 'id'>) => {
    const newItem: TrackedItem = { ...item, id: 'it-' + Date.now() };
    setState((prev) =>
      addActivity({ ...prev, items: [newItem, ...prev.items] }, `Added ${item.name} to directory.`, 'system')
    );
    notify(`${item.name} added to directory.`);
  };

  const handleUpdateItem = (updated: TrackedItem) => {
    setState((prev) =>
      addActivity(
        { ...prev, items: prev.items.map((i) => (i.id === updated.id ? updated : i)) },
        `Updated directory entry: ${updated.name}.`,
        'system'
      )
    );
    notify(`${updated.name} updated.`);
  };

  const handleDeleteItem = (itemId: string) => {
    setState((prev) => ({
      ...prev,
      items: prev.items.filter((i) => i.id !== itemId),
      records: prev.records.filter((r) => r.itemId !== itemId),
    }));
    notify('Removed from directory.');
  };

  const handleToggleTemplate = (id: string) => {
    setState((prev) => ({
      ...prev,
      templates: prev.templates.map((t) => (t.id === id ? { ...t, enabled: !t.enabled } : t)),
    }));
  };

  const handleAddTemplate = (name: string, category: ItemCategory, renewalCycle: string) => {
    setState((prev) => ({
      ...prev,
      templates: [...prev.templates, { id: 'tpl-' + Date.now(), name, category, renewalCycle, enabled: true }],
    }));
    notify(`Added "${name}" to checklist.`);
  };

  const handleDeleteTemplate = (id: string) => {
    setState((prev) => ({
      ...prev,
      templates: prev.templates.filter((t) => t.id !== id),
    }));
    notify('Requirement removed from checklist.');
  };

  const handleToggleReminder = (key: keyof ReminderSettings) => {
    setState((prev) => ({
      ...prev,
      reminders: { ...prev.reminders, [key]: !prev.reminders[key] },
    }));
  };

  const handleRunBatchReminders = () => {
    const due = state.records.filter((r) => {
      const s = getRecordStatus(r);
      return s === 'expired' || s === 'soon';
    });
    if (due.length === 0) return;
    setState((prev) =>
      addActivity(
        {
          ...prev,
          records: prev.records.map((r) =>
            due.some((d) => d.id === r.id) ? { ...r, lastRemindedAt: 'Just now' } : r
          ),
        },
        `Batch reminder run queued ${due.length} alert${due.length === 1 ? '' : 's'} for due/expired records.`,
        'reminder'
      )
    );
    notify(`Sent ${due.length} reminder${due.length === 1 ? '' : 's'}.`);
  };

  const handleClearActivity = () => {
    setState((prev) => ({ ...prev, activity: [] }));
    notify('Activity log cleared.');
  };

  const handleSelectPlan = (plan: PlanId) => {
    setState((prev) =>
      addActivity({ ...prev, activePlan: plan }, `Switched subscription plan to ${plan}.`, 'system')
    );
    notify(`Switched to ${plan} plan.`);
  };

  const handleChangeCycle = (cycle: 'monthly' | 'annual') => {
    setState((prev) => ({ ...prev, billingCycle: cycle }));
  };

  const handleExportHTML = () => {
    exportAuditPacketHTML(state);
    setState((prev) => addActivity(prev, 'Exported printable HTML Audit Packet.', 'export'));
    notify('Audit Packet downloaded (open & Print → Save as PDF).');
  };

  const handleExportCSV = () => {
    exportAuditPacketCSV(state);
    setState((prev) => addActivity(prev, 'Exported CSV compliance ledger.', 'export'));
    notify('CSV ledger downloaded.');
  };

  const handleResetDemo = () => {
    const fresh = resetStorefrontState(storefrontId);
    setState(fresh);
    notify('Demo data reset to defaults.');
  };

  // No-login standalone Magic Link view
  if (magicRecordId) {
    const rec = state.records.find((r) => r.id === magicRecordId);
    if (rec) {
      const item = state.items.find((i) => i.id === rec.itemId);
      return (
        <MagicUploadView
          orgName={state.orgName}
          record={rec}
          item={item}
          onSubmitRenewal={handleSubmitRenewal}
          onBack={() => setMagicRecordId(null)}
        />
      );
    }
  }

  const expiredCount = state.records.filter((r) => getRecordStatus(r) === 'expired').length;
  const pendingCount = state.records.filter((r) => getRecordStatus(r) === 'pending').length;
  const staffCount = state.items.filter((i) => i.category === 'person').length;
  const header = TAB_TITLES[activeTab];

  return (
    <div className="app-layout">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        storefront={storefront}
        onChangeStorefront={handleChangeStorefront}
        activePlan={state.activePlan ?? 'clinic'}
        staffCount={staffCount}
        expiredCount={expiredCount}
        pendingCount={pendingCount}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="main-area">
        <header className="topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button
              className="btn btn-sm mobile-menu-btn"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={16} />
            </button>
            <div className="topbar-title">
              <h1>{header.title}</h1>
              <p>
                {state.orgName} · {state.location} — {header.subtitle}
              </p>
            </div>
          </div>

          <div className="topbar-actions">
            <span className="status-chip">
              <span className="status-chip-dot" />
              {storefront.label} Preset
            </span>

            <label
              className="btn btn-sm"
              style={{ gap: 6, paddingLeft: 9, paddingRight: 6 }}
              title="Color-blind safe palette"
            >
              <Eye size={13} />
              <select
                aria-label="Color-blind palette"
                value={colorBlind}
                onChange={(e) => setColorBlind(e.target.value as ColorBlindMode)}
                style={{
                  border: 0,
                  background: 'transparent',
                  color: 'var(--ink)',
                  fontSize: 12,
                  fontWeight: 500,
                  cursor: 'pointer',
                  outline: 'none',
                }}
              >
                <option value="none" style={{ color: '#0f172a', background: '#fff' }}>Standard Colors</option>
                <option value="rg-safe" style={{ color: '#0f172a', background: '#fff' }}>Red-Green Safe</option>
                <option value="by-safe" style={{ color: '#0f172a', background: '#fff' }}>Blue-Yellow Safe</option>
              </select>
            </label>

            <button
              className="btn btn-sm"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
              {theme === 'dark' ? 'Light' : 'Dark'}
            </button>

            <button className="btn btn-sm btn-ghost" onClick={handleResetDemo} title="Reset demo data">
              <RotateCcw size={13} /> Reset Demo
            </button>
          </div>
        </header>

        <main className="content">
          {activeTab === 'dashboard' && (
            <DashboardView
              state={state}
              onSendReminder={handleSendReminder}
              onOpenMagicLink={(id) => setMagicRecordId(id)}
              onCopyMagicLink={handleCopyMagicLink}
              onApprovePending={handleApprovePending}
              onRejectPending={handleRejectPending}
              onAddRecord={handleAddRecord}
              onUpdateRecordDate={handleUpdateRecordDate}
              onDeleteRecord={handleDeleteRecord}
              onExportHTML={handleExportHTML}
              onExportCSV={handleExportCSV}
            />
          )}
          {activeTab === 'directory' && (
            <DirectoryView
              storefront={storefront}
              state={state}
              onAddItem={handleAddItem}
              onUpdateItem={handleUpdateItem}
              onDeleteItem={handleDeleteItem}
            />
          )}
          {activeTab === 'templates' && (
            <TemplatesView
              storefront={storefront}
              state={state}
              onToggleTemplate={handleToggleTemplate}
              onAddTemplate={handleAddTemplate}
              onDeleteTemplate={handleDeleteTemplate}
            />
          )}
          {activeTab === 'reminders' && (
            <RemindersView
              state={state}
              onToggleReminder={handleToggleReminder}
              onRunBatchReminders={handleRunBatchReminders}
              onClearActivity={handleClearActivity}
            />
          )}
          {activeTab === 'billing' && (
            <BillingView
              storefront={storefront}
              state={state}
              onSelectPlan={handleSelectPlan}
              onChangeCycle={handleChangeCycle}
            />
          )}
        </main>
      </div>

      <Toast message={toast} onClose={() => setToast(null)} />
    </div>
  );
}
export default App;
