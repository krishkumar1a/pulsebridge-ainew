import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Copy,
  Download,
  FileText,
  HeartPulse,
  Hospital,
  Pill,
  ShieldAlert,
  ShieldCheck,
  Timer,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { TriageActionPlan } from '../types/triage';

interface ActionCommandCenterProps {
  plan: TriageActionPlan | null;
  fallbackNotice: string | null;
}

type OutputTab = 'actions' | 'meds' | 'audit' | 'sbar';

export const ActionCommandCenter: React.FC<ActionCommandCenterProps> = ({
  plan,
  fallbackNotice,
}) => {
  const [activeTab, setActiveTab] = useState<OutputTab>('actions');
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});
  const [activeTimerSeconds, setActiveTimerSeconds] = useState<number | null>(null);
  const [timerLabel, setTimerLabel] = useState<string>('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [qrSvg, setQrSvg] = useState<string>('');
  const [copiedSbar, setCopiedSbar] = useState(false);

  // Reset checklist & generate QR when a new plan arrives
  useEffect(() => {
    setCheckedSteps({});
    setActiveTimerSeconds(null);
    setTimerLabel('');
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }

    if (!plan) {
      setQrSvg('');
      return;
    }

    const compactPayload = [
      `PULSEBRIDGE SBAR | ${plan.severityLevel.toUpperCase()} (${plan.riskScore}/100)`,
      `S: ${plan.sbarHandoff.situation}`,
      `B: ${plan.sbarHandoff.background}`,
      `A: ${plan.sbarHandoff.assessment}`,
      `R: ${plan.sbarHandoff.recommendation}`,
      `Vitals: ${plan.sbarHandoff.vitalsSummary}`,
    ].join('\n');

    QRCode.toString(compactPayload, {
      type: 'svg',
      margin: 1,
      width: 164,
      color: { dark: '#0f172a', light: '#ffffff' },
    })
      .then((svg) => setQrSvg(svg))
      .catch(() => setQrSvg(''));
  }, [plan]);

  // Live countdown timer for critical actions
  useEffect(() => {
    if (activeTimerSeconds === null || activeTimerSeconds <= 0) return;
    const id = window.setInterval(() => {
      setActiveTimerSeconds((prev) => (prev && prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [activeTimerSeconds]);

  const toggleSpeak = () => {
    if (!plan || !window.speechSynthesis) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(plan.patientVoiceScript);
    utter.rate = 0.96;
    utter.pitch = 1.0;
    utter.onend = () => setIsSpeaking(false);
    utter.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utter);
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleCopySbar = async () => {
    if (!plan) return;
    const text = `PULSEBRIDGE VERIFIED SBAR HANDOFF
Title: ${plan.title}
Severity: ${plan.severityLevel.toUpperCase()} (Risk ${plan.riskScore}/100)
Situation: ${plan.sbarHandoff.situation}
Background: ${plan.sbarHandoff.background}
Assessment: ${plan.sbarHandoff.assessment}
Recommendation: ${plan.sbarHandoff.recommendation}
Vitals: ${plan.sbarHandoff.vitalsSummary}
Risks: ${plan.sbarHandoff.allergiesOrRisks}`;

    try {
      await navigator.clipboard.writeText(text);
      setCopiedSbar(true);
      setTimeout(() => setCopiedSbar(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleDownloadJson = () => {
    if (!plan) return;
    const blob = new Blob([JSON.stringify(plan, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pulsebridge-triage-${plan.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!plan) {
    return (
      <section className="panel" aria-label="Verified Action Output">
        <div className="panel-header">
          <h2 className="panel-title">
            <ShieldCheck size={18} color="var(--cyan)" />
            2. Structured & Verified Action Output
          </h2>
        </div>
        <div
          style={{
            padding: '48px 20px',
            textAlign: 'center',
            color: 'var(--text-secondary)',
            border: '1px dashed var(--border-subtle)',
            borderRadius: 16,
          }}
        >
          <HeartPulse size={38} color="var(--cyan)" style={{ marginBottom: 12 }} />
          <h3 style={{ margin: '0 0 8px', color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>
            Select a Real-World Chaos Scenario or Enter Your Own
          </h3>
          <p style={{ maxWidth: 430, margin: '0 auto', fontSize: '0.86rem', lineHeight: 1.55 }}>
            PulseBridge turns unstructured voice notes, blurry prescriptions, lab sheets, and hazard photos into verified life-saving steps, medication guardrails, and an instant SBAR QR card.
          </p>
        </div>
      </section>
    );
  }

  const gaugeRadius = 38;
  const circumference = 2 * Math.PI * gaugeRadius;
  const strokeDashoffset = circumference - (plan.riskScore / 100) * circumference;
  const severityColor =
    plan.severityLevel === 'critical'
      ? '#ef4444'
      : plan.severityLevel === 'urgent'
      ? '#f59e0b'
      : plan.severityLevel === 'moderate'
      ? '#22d3ee'
      : '#10b981';

  return (
    <section className="panel" aria-label="Verified Action Output">
      <div className="panel-header">
        <h2 className="panel-title">
          <ShieldCheck size={18} color="var(--cyan)" />
          2. Verified Action Command Center
        </h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.72rem',
              padding: '4px 9px',
              borderRadius: 8,
              background: plan.modeUsed === 'gemini-live' ? 'var(--emerald-soft)' : 'var(--cyan-soft)',
              color: plan.modeUsed === 'gemini-live' ? '#6ee7b7' : 'var(--cyan)',
              border: '1px solid rgba(56, 189, 248, 0.25)',
            }}
          >
            {plan.modeUsed === 'gemini-live' ? 'LIVE GEMINI' : 'VERIFIED DEMO'} · {plan.latencyMs}ms
          </span>
          <button type="button" className="btn btn-sm no-print" onClick={handleDownloadJson}>
            <Download size={14} />
            JSON
          </button>
        </div>
      </div>

      {fallbackNotice && (
        <div
          style={{
            marginBottom: 12,
            padding: '9px 12px',
            borderRadius: 10,
            background: 'var(--amber-soft)',
            border: '1px solid rgba(245, 158, 11, 0.4)',
            color: '#fcd34d',
            fontSize: '0.77rem',
          }}
        >
          {fallbackNotice}
        </div>
      )}

      {/* Severity Radial Hero */}
      <div className={`severity-hero ${plan.severityLevel}`} aria-live="polite">
        <svg
          width="96"
          height="96"
          viewBox="0 0 96 96"
          role="img"
          aria-label={`Risk score ${plan.riskScore} out of 100, ${plan.severityLevel} priority`}
          style={{ flexShrink: 0 }}
        >
          <circle
            cx="48"
            cy="48"
            r={gaugeRadius}
            fill="none"
            stroke="rgba(148, 163, 184, 0.18)"
            strokeWidth="8"
          />
          <circle
            cx="48"
            cy="48"
            r={gaugeRadius}
            fill="none"
            stroke={severityColor}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            transform="rotate(-90 48 48)"
            style={{ transition: 'stroke-dashoffset 0.6s ease' }}
          />
          <text
            x="48"
            y="45"
            textAnchor="middle"
            fill="#f8fafc"
            fontSize="20"
            fontWeight="700"
            fontFamily="Space Grotesk, sans-serif"
          >
            {plan.riskScore}
          </text>
          <text
            x="48"
            y="61"
            textAnchor="middle"
            fill="#94a3b8"
            fontSize="9"
            fontFamily="JetBrains Mono, monospace"
          >
            RISK / 100
          </text>
        </svg>

        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 6 }}>
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.72rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                padding: '3px 9px',
                borderRadius: 999,
                background: `${severityColor}26`,
                color: severityColor,
                border: `1px solid ${severityColor}66`,
              }}
            >
              {plan.severityLevel} priority
            </span>
            <span style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>
              Grounding Confidence: {plan.confidenceScore}% · {plan.processedAt}
            </span>
          </div>

          <h3 style={{ margin: '0 0 5px', fontFamily: 'var(--font-display)', fontSize: '1.08rem', lineHeight: 1.3 }}>
            {plan.title}
          </h3>
          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: severityColor, letterSpacing: '0.02em' }}>
            {plan.summaryHeadline}
          </div>
        </div>
      </div>

      {/* Plain Language + Calm Voice Readout */}
      <div className="plain-card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 8, flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.76rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--cyan)' }}>
            Plain-Language Caregiver Briefing
          </span>
          <button type="button" className="btn btn-sm no-print" onClick={toggleSpeak}>
            {isSpeaking ? <VolumeX size={14} /> : <Volume2 size={14} />}
            {isSpeaking ? 'Stop Audio Readout' : 'Read Aloud Calmly'}
          </button>
        </div>
        <p style={{ margin: 0, fontSize: '0.88rem', lineHeight: 1.55, color: 'var(--text-primary)' }}>
          {plan.patientPlainLanguage}
        </p>
      </div>

      {/* Active Countdown Timer Widget */}
      {activeTimerSeconds !== null && (
        <div
          className="no-print"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            padding: '10px 14px',
            borderRadius: 12,
            background: 'rgba(239, 68, 68, 0.14)',
            border: '1px solid rgba(239, 68, 68, 0.45)',
            marginBottom: 14,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Timer size={18} color="#fca5a5" />
            <div>
              <div style={{ fontSize: '0.74rem', color: '#fca5a5', fontWeight: 600 }}>
                ACTIVE CLINICAL TIMER: {timerLabel}
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.15rem', fontWeight: 700 }}>
                {activeTimerSeconds === 0 ? 'TIME REACHED — RE-EVALUATE NOW' : formatTimer(activeTimerSeconds)}
              </div>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => setActiveTimerSeconds(null)}
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="tabs-bar no-print" role="tablist" aria-label="Action Plan Sections">
        <button
          id="tab-actions"
          type="button"
          role="tab"
          aria-selected={activeTab === 'actions'}
          aria-controls="panel-actions"
          className={`tab-btn ${activeTab === 'actions' ? 'active' : ''}`}
          onClick={() => setActiveTab('actions')}
        >
          <ClipboardCheck size={14} aria-hidden="true" />
          Actions & Vitals ({plan.immediateSteps.length})
        </button>
        <button
          id="tab-meds"
          type="button"
          role="tab"
          aria-selected={activeTab === 'meds'}
          aria-controls="panel-meds"
          className={`tab-btn ${activeTab === 'meds' ? 'active' : ''}`}
          onClick={() => setActiveTab('meds')}
        >
          <Pill size={14} aria-hidden="true" />
          Meds & Routes ({plan.medications.length})
        </button>
        <button
          id="tab-audit"
          type="button"
          role="tab"
          aria-selected={activeTab === 'audit'}
          aria-controls="panel-audit"
          className={`tab-btn ${activeTab === 'audit' ? 'active' : ''}`}
          onClick={() => setActiveTab('audit')}
        >
          <ShieldCheck size={14} aria-hidden="true" />
          Evidence Audit ({plan.verificationTrail.length})
        </button>
        <button
          id="tab-sbar"
          type="button"
          role="tab"
          aria-selected={activeTab === 'sbar'}
          aria-controls="panel-sbar"
          className={`tab-btn ${activeTab === 'sbar' ? 'active' : ''}`}
          onClick={() => setActiveTab('sbar')}
        >
          <FileText size={14} aria-hidden="true" />
          SBAR + QR Card
        </button>
      </div>

      {/* TAB 1: ACTIONS, RED FLAGS & LAB GAUGES */}
      {activeTab === 'actions' && (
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
                  onChange={() =>
                    setCheckedSteps((prev) => ({ ...prev, [step.id]: !prev[step.id] }))
                  }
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
                        <Clock size={11} style={{ verticalAlign: '-1px', marginRight: 4 }} />
                        {step.timeframe}
                      </span>
                      {step.timerSeconds && (
                        <button
                          type="button"
                          className="btn btn-sm no-print"
                          style={{ padding: '2px 8px', fontSize: '0.7rem' }}
                          onClick={() => {
                            setActiveTimerSeconds(step.timerSeconds ?? 300);
                            setTimerLabel(step.title);
                          }}
                        >
                          <Timer size={11} /> Start Timer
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
                    <ShieldAlert size={17} color="#f87171" style={{ flexShrink: 0, marginTop: 2 }} />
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
      )}

      {/* TAB 2: MEDICATION MATRIX & TACTICAL ROUTES */}
      {activeTab === 'meds' && (
        <div id="panel-meds" role="tabpanel" aria-labelledby="tab-meds">
          <div className="section-label">
            <span>Medication Schedule & Drug-Interaction Guardrails</span>
          </div>
          <div className="med-grid" style={{ marginBottom: 18 }}>
            {plan.medications.map((med, idx) => (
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
                    <AlertTriangle size={14} style={{ flexShrink: 0, marginTop: 1 }} />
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
            {plan.tacticalResources.map((res, i) => {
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
                    <Hospital size={17} color={badgeColor} style={{ marginTop: 2 }} />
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
      )}

      {/* TAB 3: EVIDENCE GROUNDING AUDIT TRAIL */}
      {activeTab === 'audit' && (
        <div id="panel-audit" role="tabpanel" aria-labelledby="tab-audit">
          <div className="section-label">
            <span>Anti-Hallucination Source Attribution Trail</span>
          </div>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 0, marginBottom: 12 }}>
            Every clinical alert and instruction is mapped back to its exact origin in your voice note, uploaded image, or text dump.
          </p>
          <div style={{ display: 'grid', gap: 10 }}>
            {plan.verificationTrail.map((item, idx) => {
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
                      <CheckCircle2 size={15} color={color} />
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
      )}

      {/* TAB 4: SBAR CLINICAL HANDOFF + SCANNABLE QR CARD */}
      {activeTab === 'sbar' && (
        <div id="panel-sbar" role="tabpanel" aria-labelledby="tab-sbar">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
            <div className="section-label" style={{ marginBottom: 0 }}>
              <span>Paramedic / ER Doctor SBAR Handoff Card</span>
            </div>
            <button type="button" className="btn btn-sm btn-primary no-print" onClick={handleCopySbar}>
              <Copy size={14} />
              {copiedSbar ? 'Copied SBAR Summary!' : 'Copy SBAR Text'}
            </button>
          </div>

          <div className="sbar-grid">
            <div style={{ display: 'grid', gap: 9 }}>
              {[
                { label: 'S — SITUATION', value: plan.sbarHandoff.situation },
                { label: 'B — BACKGROUND', value: plan.sbarHandoff.background },
                { label: 'A — ASSESSMENT', value: plan.sbarHandoff.assessment },
                { label: 'R — RECOMMENDATION', value: plan.sbarHandoff.recommendation },
                { label: 'VITALS & RISKS', value: `${plan.sbarHandoff.vitalsSummary} | Risks: ${plan.sbarHandoff.allergiesOrRisks}` },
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
      )}
    </section>
  );
};
