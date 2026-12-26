import type { StorefrontConfig } from '../types';
import { offsetDaysISO } from '../utils/status';

export const architectureConfig: StorefrontConfig = {
  id: 'architecture',
  label: 'Architecture / A&E',
  personLabel: 'Architects & Subs',
  assetLabel: 'States & Firm COAs',
  tagline: 'Multi-State Architecture & Engineering Firms',
  defaultState: {
    orgName: 'Alder & Crane Architects',
    location: 'Chicago, IL',
    items: [
      { id: 'ar-1', name: 'Marcus Hale, AIA', role: 'Principal Architect · NCARB', email: 'm.hale@aldercrane.example', category: 'person' },
      { id: 'ar-2', name: 'Nadia Okafor, RA', role: 'Project Architect', email: 'n.okafor@aldercrane.example', category: 'person' },
      { id: 'ar-3', name: 'Apex Structural Eng.', role: 'Sub-Consultant · Structural', email: 'certs@apexstruct.example', category: 'person', isContractor: true },
      { id: 'ar-4', name: 'Lakefront MEP Group', role: 'Sub-Consultant · MEP', email: 'admin@lakefrontmep.example', category: 'person', isContractor: true },
      { id: 'ar-5', name: 'Illinois Firm Entity', role: 'Design Firm License', email: 'ops@aldercrane.example', category: 'asset' },
      { id: 'ar-6', name: 'Wisconsin State COA', role: 'Certificate of Authorization', email: 'ops@aldercrane.example', category: 'asset' },
    ],
    templates: [
      { id: 'at1', name: 'State Architect License', category: 'person', renewalCycle: 'Every 2 years', enabled: true },
      { id: 'at2', name: 'AIA / HSW Continuing Ed', category: 'person', renewalCycle: 'Annual', enabled: true },
      { id: 'at3', name: 'E&O Professional Liability', category: 'person', renewalCycle: 'Annual', enabled: true },
      { id: 'at4', name: 'Commercial General Liability COI', category: 'person', renewalCycle: 'Annual', enabled: true },
      { id: 'at5', name: 'Sub-Consultant W-9 & Agreement', category: 'person', renewalCycle: 'Annual', enabled: true },
      { id: 'at6', name: 'Firm Certificate of Authorization', category: 'asset', renewalCycle: 'Every 2 years', enabled: true },
      { id: 'at7', name: 'State Business Registration', category: 'asset', renewalCycle: 'Annual', enabled: true },
    ],
    records: [
      { id: 'ar-r1', itemId: 'ar-3', requirementName: 'E&O Professional Liability', expiresAt: offsetDaysISO(-4), fileName: 'ApexStruct_EO_2025.pdf', lastRemindedAt: '1 day ago' },
      { id: 'ar-r2', itemId: 'ar-6', requirementName: 'Firm Certificate of Authorization', expiresAt: offsetDaysISO(18), fileName: 'WI_COA_AlderCrane.pdf', lastRemindedAt: '4 days ago' },
      { id: 'ar-r3', itemId: 'ar-2', requirementName: 'AIA / HSW Continuing Ed', expiresAt: offsetDaysISO(27), fileName: 'Okafor_HSW_Log_2026.pdf' },
      { id: 'ar-r4', itemId: 'ar-1', requirementName: 'State Architect License', expiresAt: offsetDaysISO(340), fileName: 'Hale_IL_Architect_2027.pdf' },
      { id: 'ar-r5', itemId: 'ar-4', requirementName: 'Commercial General Liability COI', expiresAt: offsetDaysISO(192), fileName: 'LakefrontMEP_ACORD25.pdf' },
      { id: 'ar-r6', itemId: 'ar-4', requirementName: 'Sub-Consultant W-9 & Agreement', expiresAt: offsetDaysISO(265), fileName: 'LakefrontMEP_W9_Signed.pdf' },
      { id: 'ar-r7', itemId: 'ar-5', requirementName: 'State Business Registration', expiresAt: offsetDaysISO(155), fileName: 'IL_Firm_Reg_2027.pdf' },
    ],
    activity: [
      { id: 'aa1', timestamp: '3 hours ago', message: 'Automated overdue notice sent to Apex Structural Eng. (E&O Liability).', type: 'reminder' },
      { id: 'aa2', timestamp: 'Yesterday', message: 'Wisconsin State COA flagged 18 days from expiration.', type: 'system' },
      { id: 'aa3', timestamp: '4 days ago', message: 'Approved Lakefront MEP Group — ACORD 25 COI.', type: 'approval' },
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
