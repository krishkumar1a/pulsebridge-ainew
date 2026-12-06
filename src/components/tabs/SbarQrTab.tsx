import React from 'react';
import { Copy } from 'lucide-react';
import { SbarHandoff } from '../../types/triage';

interface SbarQrTabProps {
  sbarHandoff: SbarHandoff;
  qrSvg: string;
  copiedSbar: boolean;
  onCopySbar: () => void;
}

/** Displays the structured SBAR paramedic handoff summary and offline scannable QR code. */
export const SbarQrTab: React.FC<SbarQrTabProps> = ({
  sbarHandoff,
  qrSvg,
  copiedSbar,
  onCopySbar,
}) => (
  <div id="panel-sbar" role="tabpanel" aria-labelledby="tab-sbar">
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
      <div className="section-label" style={{ marginBottom: 0 }}>
        <span>Paramedic / ER Doctor SBAR Handoff Card</span>
      </div>
      <button type="button" className="btn btn-sm btn-primary no-print" onClick={onCopySbar}>
        <Copy size={14} aria-hidden="true" />
        {copiedSbar ? 'Copied SBAR Summary!' : 'Copy SBAR Text'}
      </button>
    </div>

    <div className="sbar-grid">
      <div style={{ display: 'grid', gap: 9 }}>
        {[
          { label: 'S — SITUATION', value: sbarHandoff.situation },
          { label: 'B — BACKGROUND', value: sbarHandoff.background },
          { label: 'A — ASSESSMENT', value: sbarHandoff.assessment },
          { label: 'R — RECOMMENDATION', value: sbarHandoff.recommendation },
          {
            label: 'VITALS & RISKS',
            value: `${sbarHandoff.vitalsSummary} | Risks: ${sbarHandoff.allergiesOrRisks}`,
          },
        ].map((row) => (
          <div
            key={row.label}
            style={{
              padding: '10px 12px',
              borderRadius: 11,
              background: 'rgba(8, 13, 24, 0.85)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.69rem', fontWeight: 700, color: 'var(--cyan)', marginBottom: 4 }}>
              {row.label}
            </div>
            <div style={{ fontSize: '0.82rem', lineHeight: 1.45, color: 'var(--text-primary)' }}>
              {row.value}
            </div>
          </div>
        ))}
      </div>

      <div className="qr-box">
        {qrSvg ? (
          <div
            role="img"
            aria-label="Scannable SBAR Emergency QR Code"
            dangerouslySetInnerHTML={{ __html: qrSvg }}
          />
        ) : (
          <div style={{ width: 164, height: 164, display: 'grid', placeItems: 'center', fontSize: '0.75rem' }}>
            Generating QR...
          </div>
        )}
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.68rem', fontWeight: 700, marginTop: 6 }}>
          SCAN FOR OFFLINE SBAR
        </div>
        <div style={{ fontSize: '0.66rem', color: '#475569' }}>
          Zero-internet EMS handoff
        </div>
      </div>
    </div>
  </div>
);
