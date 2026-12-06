import React, { memo, useEffect, useMemo, useState } from 'react';
import {
  ClipboardCheck,
  Download,
  FileText,
  HeartPulse,
  Pill,
  ShieldCheck,
  Timer,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { TriageActionPlan } from '../types/triage';
import { ActionsTab } from './tabs/ActionsTab';
import { MedsRoutesTab } from './tabs/MedsRoutesTab';
import { AuditTab } from './tabs/AuditTab';
import { SbarQrTab } from './tabs/SbarQrTab';

interface ActionCommandCenterProps {
  plan: TriageActionPlan | null;
  fallbackNotice: string | null;
}

type OutputTab = 'actions' | 'meds' | 'audit' | 'sbar';

const SEVERITY_COLORS: Record<TriageActionPlan['severityLevel'], string> = {
  critical: '#ef4444',
  urgent: '#f59e0b',
  moderate: '#22d3ee',
  stable: '#10b981',
};

function formatTimer(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/** Displays the structured triage plan, radial risk gauge, TTS readout, and action tabs. */
export const ActionCommandCenter: React.FC<ActionCommandCenterProps> = memo(({
  plan,
  fallbackNotice,
}) => {
  const [activeTab, setActiveTab] = useState<OutputTab>('actions');
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});
  const [activeTimerSeconds, setActiveTimerSeconds] = useState<number | null>(null);
  const [timerLabel, setTimerLabel] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [qrSvg, setQrSvg] = useState('');
  const [copiedSbar, setCopiedSbar] = useState(false);

  const compactSbarPayload = useMemo(() => {
    if (!plan) return '';
    return [
      `PULSEBRIDGE SBAR | ${plan.severityLevel.toUpperCase()} (${plan.riskScore}/100)`,
      `S: ${plan.sbarHandoff.situation}`,
      `B: ${plan.sbarHandoff.background}`,
      `A: ${plan.sbarHandoff.assessment}`,
      `R: ${plan.sbarHandoff.recommendation}`,
      `Vitals: ${plan.sbarHandoff.vitalsSummary}`,
    ].join('\n');
  }, [plan]);

  useEffect(() => {
    setCheckedSteps({});
    setActiveTimerSeconds(null);
    setTimerLabel('');
    setQrSvg('');
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }, [plan]);

  // Lazy-load qrcode and generate SVG only when the SBAR + QR tab is opened
  useEffect(() => {
    if (!compactSbarPayload || activeTab !== 'sbar' || qrSvg) {
      return;
    }

    let cancelled = false;
    import('qrcode')
      .then((QRCode) =>
        QRCode.default.toString(compactSbarPayload, {
          type: 'svg',
          margin: 1,
          width: 164,
          color: { dark: '#0f172a', light: '#ffffff' },
        })
      )
      .then((svg) => {
        if (!cancelled) setQrSvg(svg);
      })
      .catch(() => {
        if (!cancelled) setQrSvg('');
      });

    return () => {
      cancelled = true;
    };
  }, [activeTab, compactSbarPayload, qrSvg]);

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
      // ignore clipboard errors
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
            <ShieldCheck size={18} color="var(--cyan)" aria-hidden="true" />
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
          <HeartPulse size={38} color="var(--cyan)" aria-hidden="true" style={{ marginBottom: 12 }} />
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
  const severityColor = SEVERITY_COLORS[plan.severityLevel];

  return (
    <section className="panel" aria-label="Verified Action Output">
      <div className="panel-header">
        <h2 className="panel-title">
          <ShieldCheck size={18} color="var(--cyan)" aria-hidden="true" />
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
            <Download size={14} aria-hidden="true" />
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

      <div className={`severity-hero ${plan.severityLevel}`} aria-live="polite">
        <svg
          width="96"
          height="96"
          viewBox="0 0 96 96"
          role="img"
          aria-label={`Risk score ${plan.riskScore} out of 100, ${plan.severityLevel} priority`}
          style={{ flexShrink: 0 }}
        >
          <circle cx="48" cy="48" r={gaugeRadius} fill="none" stroke="rgba(148, 163, 184, 0.18)" strokeWidth="8" />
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
          <text x="48" y="45" textAnchor="middle" fill="#f8fafc" fontSize="20" fontWeight="700" fontFamily="Space Grotesk, sans-serif">
            {plan.riskScore}
          </text>
          <text x="48" y="61" textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="JetBrains Mono, monospace">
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

      <div className="plain-card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 8, flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.76rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--cyan)' }}>
            Plain-Language Caregiver Briefing
          </span>
          <button type="button" className="btn btn-sm no-print" onClick={toggleSpeak}>
            {isSpeaking ? <VolumeX size={14} aria-hidden="true" /> : <Volume2 size={14} aria-hidden="true" />}
            {isSpeaking ? 'Stop Audio Readout' : 'Read Aloud Calmly'}
          </button>
        </div>
        <p style={{ margin: 0, fontSize: '0.88rem', lineHeight: 1.55, color: 'var(--text-primary)' }}>
          {plan.patientPlainLanguage}
        </p>
      </div>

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
            <Timer size={18} color="#fca5a5" aria-hidden="true" />
            <div>
              <div style={{ fontSize: '0.74rem', color: '#fca5a5', fontWeight: 600 }}>
                ACTIVE CLINICAL TIMER: {timerLabel}
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.15rem', fontWeight: 700 }}>
                {activeTimerSeconds === 0 ? 'TIME REACHED — RE-EVALUATE NOW' : formatTimer(activeTimerSeconds)}
              </div>
            </div>
          </div>
          <button type="button" className="btn btn-sm" onClick={() => setActiveTimerSeconds(null)}>
            Dismiss
          </button>
        </div>
      )}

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

      {activeTab === 'actions' && (
        <ActionsTab
          plan={plan}
          checkedSteps={checkedSteps}
          onToggleStep={(stepId) =>
            setCheckedSteps((prev) => ({ ...prev, [stepId]: !prev[stepId] }))
          }
          onStartTimer={(seconds, title) => {
            setActiveTimerSeconds(seconds);
            setTimerLabel(title);
          }}
        />
      )}

      {activeTab === 'meds' && (
        <MedsRoutesTab
          medications={plan.medications}
          tacticalResources={plan.tacticalResources}
        />
      )}

      {activeTab === 'audit' && <AuditTab verificationTrail={plan.verificationTrail} />}

      {activeTab === 'sbar' && (
        <SbarQrTab
          sbarHandoff={plan.sbarHandoff}
          qrSvg={qrSvg}
          copiedSbar={copiedSbar}
          onCopySbar={() => void handleCopySbar()}
        />
      )}
    </section>
  );
});

ActionCommandCenter.displayName = 'ActionCommandCenter';
