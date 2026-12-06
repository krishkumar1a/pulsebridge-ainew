import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { VerificationEvidence } from '../../types/triage';

interface AuditTabProps {
  verificationTrail: VerificationEvidence[];
}

/** Displays source-grounded evidence attribution for every extracted clinical claim. */
export const AuditTab: React.FC<AuditTabProps> = ({ verificationTrail }) => (
  <div id="panel-audit" role="tabpanel" aria-labelledby="tab-audit">
    <div className="section-label">
      <span>Anti-Hallucination Source Attribution Trail</span>
    </div>
    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 0, marginBottom: 12 }}>
      Every clinical alert and instruction is mapped back to its exact origin in your voice note, uploaded image, or text dump.
    </p>
    <div style={{ display: 'grid', gap: 10 }}>
      {verificationTrail.map((item, idx) => {
        const color =
          item.confidence === 'verified'
            ? '#34d399'
            : item.confidence === 'inferred'
            ? '#38bdf8'
            : '#fbbf24';
        return (
          <div
            key={idx}
            style={{
              padding: '12px 14px',
              borderRadius: 12,
              background: 'rgba(8, 13, 24, 0.82)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'center', marginBottom: 5 }}>
              <strong style={{ fontSize: '0.86rem', display: 'flex', alignItems: 'center', gap: 6 }}>
                <CheckCircle2 size={15} color={color} aria-hidden="true" />
                {item.claim}
              </strong>
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.68rem',
                  textTransform: 'uppercase',
                  color,
                  padding: '2px 8px',
                  borderRadius: 999,
                  border: `1px solid ${color}55`,
                }}
              >
                {item.confidence.replace('_', ' ')}
              </span>
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>
              Evidence: {item.sourceInput}
            </div>
          </div>
        );
      })}
    </div>
  </div>
);
