import React from 'react';
import { Clock, ShieldAlert, Timer } from 'lucide-react';
import { TriageActionPlan } from '../../types/triage';

interface ActionsTabProps {
  plan: TriageActionPlan;
  checkedSteps: Record<string, boolean>;
  onToggleStep: (stepId: string) => void;
  onStartTimer: (seconds: number, title: string) => void;
}

/** Displays prioritized life-saving steps, extracted lab/vital gauges, and red-flag triggers. */
export const ActionsTab: React.FC<ActionsTabProps> = ({
  plan,
  checkedSteps,
  onToggleStep,
  onStartTimer,
}) => (
  <div id="panel-actions" role="tabpanel" aria-labelledby="tab-actions">
    <div className="section-label">
      <span>Prioritized Life-Saving Checklist</span>
    </div>
    {plan.immediateSteps.map((step, idx) => {
      const done = !!checkedSteps[step.id];
      return (
        <div
          key={step.id}
          className={`step-card ${step.critical ? 'critical-step' : ''} ${done ? 'checked' : ''}`}
        >
          <input
            type="checkbox"
            checked={done}
            onChange={() => onToggleStep(step.id)}
            aria-label={`Mark step ${idx + 1} complete`}
            style={{ width: 18, height: 18, marginTop: 3, accentColor: '#22d3ee', cursor: 'pointer' }}
          />
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
              <strong style={{ fontSize: '0.9rem', textDecoration: done ? 'line-through' : 'none' }}>
                {idx + 1}. {step.title}
              </strong>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.7rem',
                    padding: '2px 7px',
                    borderRadius: 6,
                    background: step.critical ? 'var(--red-soft)' : 'rgba(148,163,184,0.12)',
                    color: step.critical ? '#fca5a5' : 'var(--text-secondary)',
                  }}
                >
                  <Clock size={11} aria-hidden="true" style={{ verticalAlign: '-1px', marginRight: 4 }} />
                  {step.timeframe}
                </span>
                {step.timerSeconds && (
                  <button
                    type="button"
                    className="btn btn-sm no-print"
                    style={{ padding: '2px 8px', fontSize: '0.7rem' }}
                    onClick={() => onStartTimer(step.timerSeconds ?? 300, step.title)}
                  >
                    <Timer size={11} aria-hidden="true" /> Start Timer
                  </button>
                )}
              </div>
            </div>
            <p style={{ margin: '5px 0 0', fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
              {step.detail}
            </p>
            <div className="evidence-badge">Source: {step.evidenceRef}</div>
          </div>
        </div>
      );
    })}

    {plan.labOrVitalAlerts.length > 0 && (
      <div style={{ marginTop: 16 }}>
        <div className="section-label">
          <span>Extracted Vitals, Labs & Hazard Telemetry</span>
        </div>
        <div style={{ display: 'grid', gap: 9 }}>
          {plan.labOrVitalAlerts.map((m) => {
            const barColor =
              m.status === 'critical'
                ? '#ef4444'
                : m.status === 'high' || m.status === 'low'
                ? '#f59e0b'
                : '#10b981';
            return (
              <div
                key={m.marker}
                style={{
                  padding: '11px 13px',
                  borderRadius: 12,
                  background: 'rgba(8, 13, 24, 0.78)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, fontSize: '0.83rem', marginBottom: 6 }}>
                  <strong>{m.marker}</strong>
                  <span style={{ fontFamily: 'var(--font-mono)', color: barColor, fontWeight: 700 }}>
                    {m.value} <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>({m.referenceRange})</span>
                  </span>
                </div>
                <div style={{ height: 6, borderRadius: 999, background: 'rgba(148,163,184,0.16)', overflow: 'hidden', marginBottom: 6 }}>
                  <div
                    style={{
                      width: `${Math.min(100, Math.max(8, m.numericPercent))}%`,
                      height: '100%',
                      background: barColor,
                      borderRadius: 999,
                    }}
                  />
                </div>
                <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>{m.explanation}</div>
              </div>
            );
          })}
        </div>
      </div>
    )}

    {plan.redFlags.length > 0 && (
      <div style={{ marginTop: 16 }}>
        <div className="section-label">
          <span>Red-Flag Escalation Triggers</span>
        </div>
        <div style={{ display: 'grid', gap: 8 }}>
          {plan.redFlags.map((rf, i) => (
            <div
              key={i}
              style={{
                padding: '11px 13px',
                borderRadius: 12,
                background: 'rgba(239, 68, 68, 0.09)',
                border: '1px solid rgba(239, 68, 68, 0.35)',
                display: 'flex',
                gap: 10,
              }}
            >
              <ShieldAlert size={17} color="#f87171" aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#fecaca' }}>{rf.symptom}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-primary)', marginTop: 3 }}>{rf.action}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    )}
  </div>
);
