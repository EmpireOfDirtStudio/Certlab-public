import { useRef, useState } from 'react';
import { ShieldCheck, Upload, ArrowLeft, CheckCircle2 } from 'lucide-react';
import type { ComplianceRecord, TrackedItem } from '../types';
import { offsetDaysISO } from '../utils/status';

interface Props {
  orgName: string;
  record: ComplianceRecord;
  item: TrackedItem | undefined;
  onSubmitRenewal: (recordId: string, fileName: string, newExpiresAt: string) => void;
  onBack: () => void;
}

export function MagicUploadView({ orgName, record, item, onSubmitRenewal, onBack }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState<string>('');
  const [detectedDate, setDetectedDate] = useState<string>(offsetDaysISO(365));
  const [confirmed, setConfirmed] = useState(true);
  const [submitted, setSubmitted] = useState(false);

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    setFileName(file.name);
    // V1 simulated AI date extraction (replace with real OCR/Vision API in production)
    setDetectedDate(offsetDaysISO(365));
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const dropped = e.dataTransfer.files?.[0];
    if (dropped) handleFile(dropped);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fileName || !detectedDate || !confirmed) return;
    onSubmitRenewal(record.id, fileName, detectedDate);
    setSubmitted(true);
  };

  return (
    <div className="magic-shell">
      <div className="magic-card">
        <div style={{ padding: '18px 22px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="brand-logo" style={{ width: 28, height: 28 }}>
              <ShieldCheck size={15} />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 13.5 }}>{orgName}</div>
              <div style={{ fontSize: 11, color: 'var(--muted)' }}>Secure upload · No password required</div>
            </div>
          </div>
          <button className="btn btn-sm btn-ghost" onClick={onBack}>
            <ArrowLeft size={14} /> Exit
          </button>
        </div>

        <div style={{ padding: 22 }}>
          {submitted ? (
            <div style={{ textAlign: 'center', padding: '16px 0' }}>
              <CheckCircle2 size={44} color="#0f766e" style={{ margin: '0 auto 12px' }} />
              <h2 style={{ margin: '0 0 6px', fontSize: 18 }}>Renewal Submitted</h2>
              <p style={{ margin: '0 0 18px', fontSize: 13, color: 'var(--muted)' }}>
                <strong>{fileName}</strong> has been sent to {orgName} for 1-click approval. You're all set.
              </p>
              <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={onBack}>
                Back to Admin Dashboard
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <div style={{ fontSize: 17, fontWeight: 700 }}>Upload Renewal</div>
                <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--muted)' }}>
                  Hi <strong>{item?.name ?? 'there'}</strong> — please upload your current{' '}
                  <strong>{record.requirementName}</strong>.
                </p>
              </div>

              <div
                className="dropzone"
                onClick={() => fileRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
              >
                <Upload size={22} color="#2155cd" style={{ margin: '0 auto 8px' }} />
                {fileName ? (
                  <div>
                    <div style={{ fontWeight: 600, color: 'var(--accent)', fontSize: 13 }}>{fileName}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--muted)', marginTop: 2 }}>Tap to replace file</div>
                  </div>
                ) : (
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>Tap to take a photo or choose PDF</div>
                    <div style={{ fontSize: 11.5, color: 'var(--muted)', marginTop: 2 }}>PDF, JPG, or PNG</div>
                  </div>
                )}
                <input
                  ref={fileRef}
                  type="file"
                  accept=".pdf,image/*"
                  style={{ display: 'none' }}
                  onChange={(e) => handleFile(e.target.files?.[0])}
                />
              </div>

              {fileName && (
                <div style={{ background: 'var(--accent-soft)', border: '1px solid #c7d9fb', borderRadius: 10, padding: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginBottom: 6 }}>
                    <span style={{ fontWeight: 700, color: 'var(--accent)' }}>AI Detected Expiration (Simulated)</span>
                    <span style={{ fontWeight: 700, color: 'var(--teal)' }}>98% match</span>
                  </div>
                  <input
                    className="input"
                    type="date"
                    style={{ width: '100%', fontWeight: 600 }}
                    value={detectedDate}
                    onChange={(e) => setDetectedDate(e.target.value)}
                    required
                  />
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, marginTop: 10, color: 'var(--ink-2)' }}>
                    <input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} />
                    I confirm this expiration date is accurate
                  </label>
                </div>
              )}

              <button
                type="submit"
                className="btn btn-primary"
                disabled={!fileName || !confirmed}
                style={{ width: '100%', justifyContent: 'center', padding: 11, opacity: !fileName || !confirmed ? 0.5 : 1 }}
              >
                Submit for Approval
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
