import type { ComplianceRecord, RecordStatus } from '../types';

export function daysUntil(dateStr: string): number {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const target = new Date(dateStr + 'T00:00:00');
  const diff = target.getTime() - now.getTime();
  return Math.round(diff / (1000 * 60 * 60 * 24));
}

export function getRecordStatus(rec: ComplianceRecord): RecordStatus {
  if (rec.pendingReview) return 'pending';
  const d = daysUntil(rec.expiresAt);
  if (d < 0) return 'expired';
  if (d <= 30) return 'soon';
  return 'valid';
}

export function formatShortDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
}

export function getInitials(name: string): string {
  const cleaned = name.replace(/^(Dr\.\s*)/i, '');
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '??';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function computeComplianceScore(records: ComplianceRecord[]): number {
  if (records.length === 0) return 100;
  const good = records.filter((r) => {
    const s = getRecordStatus(r);
    return s === 'valid' || s === 'soon' || s === 'pending';
  }).length;
  return Math.round((good / records.length) * 100);
}

export function offsetDaysISO(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}
