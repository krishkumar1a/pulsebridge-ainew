import React from 'react';
import { AlertTriangle, Hospital } from 'lucide-react';
import { MedicationScheduleItem, TacticalResource } from '../../types/triage';

interface MedsRoutesTabProps {
  medications: MedicationScheduleItem[];
  tacticalResources: TacticalResource[];
}

/** Displays medication conflict guardrails alongside nearby care facilities and route statuses. */
export const MedsRoutesTab: React.FC<MedsRoutesTabProps> = ({
  medications,
  tacticalResources,
}) => (
  <div id="panel-meds" role="tabpanel" aria-labelledby="tab-meds">
    <div className="section-label">
      <span>Medication Schedule & Drug-Interaction Guardrails</span>
    </div>
    <div className="med-grid" style={{ marginBottom: 18 }}>
      {medications.map((med, idx) => (
        <div key={idx} className={`med-card ${med.warning ? 'has-warning' : ''}`}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, marginBottom: 6 }}>
            <strong style={{ fontSize: '0.89rem' }}>{med.name}</strong>
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.68rem',
                textTransform: 'uppercase',
                padding: '2px 7px',
                borderRadius: 6,
                background: 'rgba(34,211,238,0.12)',
                color: 'var(--cyan)',
              }}
            >
              {med.timing.replace('_', ' ')}
            </span>
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: 6 }}>
            Dose: <strong>{med.dose}</strong> · {med.purpose}
          </div>
          {med.warning && (
            <div
              style={{
                marginTop: 8,
                padding: '7px 9px',
                borderRadius: 8,
                background: 'rgba(239, 68, 68, 0.14)',
                color: '#fecaca',
                fontSize: '0.75rem',
                display: 'flex',
                gap: 6,
              }}
            >
              <AlertTriangle size={14} aria-hidden="true" style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{med.warning}</span>
            </div>
          )}
          {med.conflictWith && (
            <div style={{ marginTop: 6, fontSize: '0.71rem', fontFamily: 'var(--font-mono)', color: '#fbbf24' }}>
              Conflict: {med.conflictWith}
            </div>
          )}
        </div>
      ))}
    </div>

    <div className="section-label">
      <span>Nearest Care Facilities, Shelters & Route Status</span>
    </div>
    <div style={{ display: 'grid', gap: 9 }}>
      {tacticalResources.map((res, i) => {
        const badgeColor =
          res.status === 'clear' ? '#34d399' : res.status === 'caution' ? '#fbbf24' : '#f87171';
        return (
          <div
            key={i}
            style={{
              padding: '12px 14px',
              borderRadius: 12,
              background: 'rgba(8, 13, 24, 0.8)',
              border: '1px solid var(--border-subtle)',
              display: 'flex',
              justifyContent: 'space-between',
              gap: 12,
              alignItems: 'center',
              flexWrap: 'wrap',
            }}
          >
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <Hospital size={17} color={badgeColor} aria-hidden="true" style={{ marginTop: 2 }} />
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.86rem' }}>{res.name}</div>
                <div style={{ fontSize: '0.77rem', color: 'var(--text-secondary)', marginTop: 3 }}>
                  {res.note}
                </div>
              </div>
            </div>
            <div style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontSize: '0.74rem' }}>
              <div style={{ color: badgeColor, fontWeight: 700, textTransform: 'uppercase' }}>
                {res.status} · {res.eta}
              </div>
              <div style={{ color: 'var(--text-muted)' }}>{res.distance}</div>
            </div>
          </div>
        );
      })}
    </div>
  </div>
);
