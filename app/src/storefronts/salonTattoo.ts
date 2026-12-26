import type { StorefrontConfig } from '../types';
import { offsetDaysISO } from '../utils/status';

export const salonTattooConfig: StorefrontConfig = {
  id: 'salon-tattoo',
  label: 'Salons / Tattoo',
  personLabel: 'Stylists & Artists',
  assetLabel: 'Studio Permits',
  tagline: 'Booth-Rental Salons, Barbershops & Tattoo Studios',
  defaultState: {
    orgName: 'Northside Collective Studio',
    location: 'Nashville, TN',
    items: [
      { id: 'st-1', name: 'Devon Alvarez', role: 'Booth Renter · Tattoo Artist', email: 'devon@northside.example', category: 'person', isContractor: true },
      { id: 'st-2', name: 'Priya Nair', role: 'Senior Stylist · Chair 3', email: 'priya@northside.example', category: 'person', isContractor: true },
      { id: 'st-3', name: 'Main Studio', role: 'Health Dept Permit', email: 'owner@northside.example', category: 'asset' },
    ],
    templates: [
      { id: 'st-t1', name: 'State Cosmetology / Artist License', category: 'person', renewalCycle: 'Every 2 years', enabled: true },
      { id: 'st-t2', name: 'Booth-Renter Liability COI', category: 'person', renewalCycle: 'Annual', enabled: true },
      { id: 'st-t3', name: 'Bloodborne Pathogens Cert', category: 'person', renewalCycle: 'Annual', enabled: true },
      { id: 'st-t4', name: 'Studio Health Inspection Permit', category: 'asset', renewalCycle: 'Annual', enabled: true },
    ],
    records: [
      { id: 'sr1', itemId: 'st-1', requirementName: 'Bloodborne Pathogens Cert', expiresAt: offsetDaysISO(9), fileName: 'Alvarez_BBP_2026.pdf' },
      { id: 'sr2', itemId: 'st-2', requirementName: 'Booth-Renter Liability COI', expiresAt: offsetDaysISO(210), fileName: 'Nair_COI_2027.pdf' },
      { id: 'sr3', itemId: 'st-3', requirementName: 'Studio Health Inspection Permit', expiresAt: offsetDaysISO(160), fileName: 'TN_Health_Permit.pdf' },
    ],
    activity: [
      { id: 'sa1', timestamp: 'Today', message: 'Switched workspace preset to Salons / Tattoo.', type: 'system' },
    ],
    reminders: { days30: true, days14: true, days7: true, days1: true, weeklyOverdue: true, ccOwnerAt7Days: true },
  },
};
