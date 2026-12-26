import { Check } from 'lucide-react';
import type { PlanId, StorefrontConfig, StorefrontState } from '../types';

interface Props {
  storefront: StorefrontConfig;
  state: StorefrontState;
  onSelectPlan: (plan: PlanId) => void;
  onChangeCycle: (cycle: 'monthly' | 'annual') => void;
}

export function BillingView({ storefront, state, onSelectPlan, onChangeCycle }: Props) {
  const activePlan: PlanId = state.activePlan ?? 'clinic';
  const cycle = state.billingCycle ?? 'monthly';
  const annual = cycle === 'annual';
  const peopleCount = state.items.filter((i) => i.category === 'person').length;
  const assetCount = state.items.filter((i) => i.category === 'asset').length;

  const isArch = storefront.id === 'architecture';

  const tiers: {
    id: PlanId;
    name: string;
    desc: string;
    mo: number;
    yr: number;
    features: string[];
  }[] = isArch
    ? [
        {
          id: 'starter',
          name: 'Studio',
          desc: 'Small practices & solo principals',
          mo: 69,
          yr: 58,
          features: ['Up to 5 architects / subs', 'Up to 3 state COAs', 'Magic broker upload links', 'AI date reading'],
        },
        {
          id: 'clinic',
          name: 'Firm',
          desc: 'Multi-state A&E firm sweet spot',
          mo: 129,
          yr: 108,
          features: ['Up to 15 architects / subs', 'Unlimited state COAs & W-9s', 'E&O + COI tracking', '1-Click RFP / Bid Packet'],
        },
        {
          id: 'multi-site',
          name: 'Multi-State',
          desc: 'Regional & multi-office firms',
          mo: 219,
          yr: 183,
          features: ['Unlimited staff & sub-consultants', 'Unlimited state registrations', 'Cross-office dashboard', 'Priority onboarding & import'],
        },
      ]
    : [
        {
          id: 'starter',
          name: 'Starter',
          desc: 'Solo operators & boutique studios',
          mo: 59,
          yr: 49,
          features: ['1 location', 'Up to 5 staff / 1099s', 'Up to 10 devices & permits', 'Magic upload links + AI OCR'],
        },
        {
          id: 'clinic',
          name: 'Clinic',
          desc: 'Independent Med Spa sweet spot',
          mo: 99,
          yr: 83,
          features: ['1 location', 'Up to 15 staff / 1099s', 'Unlimited devices & permits', '1-Click Audit Packet export'],
        },
        {
          id: 'multi-site',
          name: 'Multi-Site',
          desc: 'Groups & regional brands',
          mo: 179,
          yr: 149,
          features: ['Up to 3 locations (+$49/extra)', 'Unlimited staff & devices', 'Cross-location dashboard', 'Priority onboarding & import'],
        },
      ];

  return (
    <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="card card-pad" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--muted)' }}>
            Size-Band Usage
          </div>
          <div style={{ fontSize: 16, fontWeight: 600, marginTop: 2 }}>
            {state.orgName} — <span className="tabular">{peopleCount}</span> {storefront.personLabel.toLowerCase()} · <span className="tabular">{assetCount}</span> {storefront.assetLabel.toLowerCase()}
          </div>
        </div>
        <div className="pill-group">
          <button className={`pill-tab ${!annual ? 'active' : ''}`} onClick={() => onChangeCycle('monthly')}>Monthly</button>
          <button className={`pill-tab ${annual ? 'active' : ''}`} onClick={() => onChangeCycle('annual')}>Annual (2 mo free)</button>
        </div>
      </div>

      <div className="grid-3">
        {tiers.map((t) => {
          const isCurrent = activePlan === t.id;
          return (
            <div
              key={t.id}
              className="card card-pad"
              style={{
                border: isCurrent ? '2px solid var(--accent)' : '1px solid var(--border)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 16,
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ fontSize: 15, fontWeight: 700 }}>{t.name}</div>
                  {isCurrent && <span className="badge badge-pending">Current Plan</span>}
                </div>
                <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>{t.desc}</div>
                <div style={{ margin: '14px 0' }}>
                  <span className="tabular" style={{ fontSize: 34, fontWeight: 600, letterSpacing: '-0.03em' }}>
                    ${annual ? t.yr : t.mo}
                  </span>
                  <span style={{ fontSize: 12.5, color: 'var(--muted)' }}> / month</span>
                </div>
                <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {t.features.map((f) => (
                    <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5 }}>
                      <Check size={14} color="var(--teal)" />
                      <span>{f}</span>
                    </div>
                  ))}
                </div>
              </div>
              <button
                className={`btn ${isCurrent ? '' : 'btn-primary'}`}
                style={{ width: '100%', justifyContent: 'center' }}
                disabled={isCurrent}
                onClick={() => onSelectPlan(t.id)}
              >
                {isCurrent ? 'Active Subscription' : `Switch to ${t.name}`}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
