import type { StorefrontConfig } from '../types';
import { offsetDaysISO } from '../utils/status';

export const dentalVetConfig: StorefrontConfig = {
  id: 'dental-vet',
  label: 'Dental / Vet / Chiro',
  personLabel: 'Providers & Staff',
  assetLabel: 'Imaging & Facility',
  tagline: 'Independent Dental, Vet & Chiropractic Clinics',
  defaultState: {
    orgName: 'Oakridge Dental Group',
    location: 'Denver, CO',
    items: [
      { id: 'dv-1', name: 'Dr. Hannah Cho', role: 'DDS · Owner', email: 'h.cho@oakridge.example', category: 'person' },
      { id: 'dv-2', name: 'Marcus Reed, RDH', role: 'Dental Hygienist', email: 'm.reed@oakridge.example', category: 'person' },
      { id: 'dv-3', name: 'Panoramic X-Ray Unit', role: 'Room 1 Imaging', email: 'admin@oakridge.example', category: 'asset' },
      { id: 'dv-4', name: 'Autoclave Sterilizer', role: 'Central Sterile', email: 'admin@oakridge.example', category: 'asset' },
    ],
    templates: [
      { id: 'dt1', name: 'State Dental / Vet License', category: 'person', renewalCycle: 'Every 2 years', enabled: true },
      { id: 'dt2', name: 'DEA Registration', category: 'person', renewalCycle: 'Every 3 years', enabled: true },
      { id: 'dt3', name: 'Malpractice Policy', category: 'person', renewalCycle: 'Annual', enabled: true },
      { id: 'dt4', name: 'X-Ray Radiation Inspection', category: 'asset', renewalCycle: 'Annual', enabled: true },
      { id: 'dt5', name: 'Autoclave Spore Test Log', category: 'asset', renewalCycle: 'Monthly / Annual', enabled: true },
    ],
    records: [
      { id: 'dr1', itemId: 'dv-3', requirementName: 'X-Ray Radiation Inspection', expiresAt: offsetDaysISO(12), fileName: 'XRay_Cert_CO_2026.pdf' },
      { id: 'dr2', itemId: 'dv-1', requirementName: 'State Dental / Vet License', expiresAt: offsetDaysISO(280), fileName: 'Cho_DDS_CO.pdf' },
      { id: 'dr3', itemId: 'dv-2', requirementName: 'Malpractice Policy', expiresAt: offsetDaysISO(-2), fileName: 'Reed_Policy_2025.pdf' },
      { id: 'dr4', itemId: 'dv-4', requirementName: 'Autoclave Spore Test Log', expiresAt: offsetDaysISO(95), fileName: 'Autoclave_Log_Q4.pdf' },
    ],
    activity: [
      { id: 'da1', timestamp: 'Today', message: 'Switched workspace preset to Dental / Vet / Chiro.', type: 'system' },
    ],
    reminders: { days30: true, days14: true, days7: true, days1: true, weeklyOverdue: true, ccOwnerAt7Days: true },
  },
};
