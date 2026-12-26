export type StorefrontId = 'med-spa' | 'architecture' | 'dental-vet' | 'salon-tattoo';

export type ItemCategory = 'person' | 'asset';

export type RecordStatus = 'expired' | 'soon' | 'valid' | 'pending';

export interface RequirementTemplate {
  id: string;
  name: string;
  category: ItemCategory;
  renewalCycle: string;
  enabled: boolean;
}

export interface TrackedItem {
  id: string;
  name: string;
  role: string;
  email: string;
  category: ItemCategory;
  isContractor?: boolean;
}

export interface ComplianceRecord {
  id: string;
  itemId: string;
  requirementName: string;
  expiresAt: string; // YYYY-MM-DD
  fileName?: string;
  uploadedAt?: string;
  pendingReview?: boolean;
  pendingDate?: string;
  pendingFileName?: string;
  lastRemindedAt?: string;
}

export interface ActivityEvent {
  id: string;
  timestamp: string;
  message: string;
  type: 'reminder' | 'upload' | 'approval' | 'export' | 'system';
}

export type PlanId = 'starter' | 'clinic' | 'multi-site';

export interface ReminderSettings {
  days30: boolean;
  days14: boolean;
  days7: boolean;
  days1: boolean;
  weeklyOverdue: boolean;
  ccOwnerAt7Days: boolean;
}

export interface StorefrontState {
  orgName: string;
  location: string;
  activePlan?: PlanId;
  billingCycle?: 'monthly' | 'annual';
  items: TrackedItem[];
  templates: RequirementTemplate[];
  records: ComplianceRecord[];
  activity: ActivityEvent[];
  reminders: ReminderSettings;
}

export interface StorefrontConfig {
  id: StorefrontId;
  label: string;
  personLabel: string;
  assetLabel: string;
  tagline: string;
  defaultState: StorefrontState;
}
