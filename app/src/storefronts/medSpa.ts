import type { StorefrontConfig } from '../types';
import { offsetDaysISO } from '../utils/status';

export const medSpaConfig: StorefrontConfig = {
  id: 'med-spa',
  label: 'Med Spas',
  personLabel: 'Staff & 1099s',
  assetLabel: 'Devices & Facility',
  tagline: 'Independent Med Spas & Aesthetic Clinics',
  defaultState: {
    orgName: 'Aura Med Spa',
    location: 'Austin, TX',
    items: [
      { id: 'sp-1', name: 'Sarah Patel, RN', role: 'Aesthetic Injector · 1099', email: 'sarah.patel@auramedspa.example', category: 'person', isContractor: true },
      { id: 'sp-2', name: 'Dr. Maya Lin', role: 'Medical Director · MD', email: 'maya.lin@auramedspa.example', category: 'person' },
      { id: 'sp-3', name: 'Elena Brooks', role: 'Lead Esthetician', email: 'elena.brooks@auramedspa.example', category: 'person' },
      { id: 'sp-4', name: 'Jordan Lee, NP', role: 'Nurse Practitioner', email: 'jordan.lee@auramedspa.example', category: 'person' },
      { id: 'sp-5', name: 'Laser Room 2', role: 'Candela GentleMax Pro', email: 'ops@auramedspa.example', category: 'asset' },
      { id: 'sp-6', name: 'Main Clinic', role: 'Suite 210 Facility', email: 'ops@auramedspa.example', category: 'asset' },
    ],
    templates: [
      { id: 't1', name: 'State Professional License', category: 'person', renewalCycle: 'Every 2 years', enabled: true },
      { id: 't2', name: 'Malpractice Insurance (COI)', category: 'person', renewalCycle: 'Annual', enabled: true },
      { id: 't3', name: 'DEA Registration', category: 'person', renewalCycle: 'Every 3 years', enabled: true },
      { id: 't4', name: 'CPR / BLS / ACLS Certification', category: 'person', renewalCycle: 'Every 2 years', enabled: true },
      { id: 't5', name: 'Medical Director Agreement', category: 'person', renewalCycle: 'Annual', enabled: true },
      { id: 't6', name: 'Bloodborne & OSHA Training', category: 'person', renewalCycle: 'Annual', enabled: true },
      { id: 't7', name: 'Device Annual Calibration', category: 'asset', renewalCycle: 'Annual', enabled: true },
      { id: 't8', name: 'State Laser Registration', category: 'asset', renewalCycle: 'Annual', enabled: true },
      { id: 't9', name: 'Clinic Business / Health Permit', category: 'asset', renewalCycle: 'Annual', enabled: true },
    ],
    records: [
      { id: 'r1', itemId: 'sp-1', requirementName: 'Malpractice Insurance (COI)', expiresAt: offsetDaysISO(-6), fileName: 'Patel_Malpractice_2025.pdf', lastRemindedAt: '2 days ago' },
      { id: 'r2', itemId: 'sp-2', requirementName: 'DEA Registration', expiresAt: offsetDaysISO(15), fileName: 'Lin_DEA_Reg_2027.pdf', lastRemindedAt: '5 days ago' },
      { id: 'r3', itemId: 'sp-5', requirementName: 'Device Annual Calibration', expiresAt: offsetDaysISO(24), fileName: 'Candela_Calib_2026.pdf' },
      { id: 'r4', itemId: 'sp-3', requirementName: 'State Professional License', expiresAt: offsetDaysISO(320), fileName: 'Brooks_TX_Esth_2027.pdf' },
      { id: 'r5', itemId: 'sp-2', requirementName: 'Medical Director Agreement', expiresAt: offsetDaysISO(210), fileName: 'MedDir_Agreement_Signed.pdf' },
      { id: 'r6', itemId: 'sp-4', requirementName: 'CPR / BLS / ACLS Certification', expiresAt: offsetDaysISO(180), fileName: 'Lee_BLS_AHA.pdf' },
      { id: 'r7', itemId: 'sp-4', requirementName: 'State Professional License', expiresAt: offsetDaysISO(412), fileName: 'Lee_NP_License.pdf' },
      { id: 'r8', itemId: 'sp-6', requirementName: 'Clinic Business / Health Permit', expiresAt: offsetDaysISO(145), fileName: 'Austin_Health_Permit.pdf' },
    ],
    activity: [
      { id: 'a1', timestamp: '2 hours ago', message: 'Automated overdue notice sent to Sarah Patel, RN (Malpractice COI).', type: 'reminder' },
      { id: 'a2', timestamp: 'Yesterday', message: 'Dr. Maya Lin opened her DEA renewal magic link on mobile.', type: 'system' },
      { id: 'a3', timestamp: '3 days ago', message: 'Approved Jordan Lee, NP — CPR / BLS certification.', type: 'approval' },
    ],
    reminders: {
      days30: true,
      days14: true,
      days7: true,
      days1: true,
      weeklyOverdue: true,
      ccOwnerAt7Days: true,
    },
  },
};
