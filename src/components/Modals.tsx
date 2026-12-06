import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Cpu,
  ExternalLink,
  KeyRound,
  ShieldCheck,
  X,
  AlertCircle,
  ArrowRight,
} from 'lucide-react';
import { GeminiModelChoice, testGeminiConnection } from '../services/geminiService';

interface ApiKeyModalProps {
  isOpen: boolean;
  apiKey: string;
  model: GeminiModelChoice;
  onSave: (key: string, model: GeminiModelChoice) => void;
  onClose: () => void;
}

export const ApiKeyModal: React.FC<ApiKeyModalProps> = ({
  isOpen,
  apiKey,
  model,
  onSave,
  onClose,
}) => {
  const [draftKey, setDraftKey] = useState(apiKey);
  const [draftModel, setDraftModel] = useState<GeminiModelChoice>(model);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleTest = async () => {
    if (!draftKey.trim()) {
      setTestResult({ ok: false, message: 'Paste a Gemini API key first, or leave blank for Demo Mode.' });
      return;
    }
    setTesting(true);
    setTestResult(null);
    const res = await testGeminiConnection(draftKey, draftModel);
    setTestResult(res);
    setTesting(false);
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Gemini API Settings"
    >
      <div className="modal-card">
        <div className="panel-header" style={{ marginBottom: 12 }}>
          <h2 className="panel-title">
            <KeyRound size={18} color="var(--cyan)" />
            Google Gemini Multimodal Engine
          </h2>
          <button type="button" className="btn btn-sm" onClick={onClose} aria-label="Close modal">
            <X size={15} />
          </button>
        </div>

        <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginTop: 0 }}>
          PulseBridge runs 100% crash-proof in <strong>Instant Demo Mode</strong> without any key, and upgrades to{' '}
          <strong>Live Gemini Vision + Structured JSON Reasoning</strong> the moment you connect a Google AI Studio key.
          Your key stays strictly in your browser&apos;s <code>localStorage</code>.
        </p>

        <div style={{ marginBottom: 14 }}>
          <label className="section-label" htmlFor="gemini-key-input">
            <span>Gemini API Key (Google AI Studio)</span>
            <a
              href="https://aistudio.google.com/apikey"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: 'var(--cyan)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 4 }}
            >
              Get Free Key <ExternalLink size={12} />
            </a>
          </label>
          <input
            id="gemini-key-input"
            type="password"
            className="input-clean"
            placeholder="AIzaSy... (leave empty to use Instant Demo Mode)"
            value={draftKey}
            onChange={(e) => setDraftKey(e.target.value)}
          />
        </div>

        <div style={{ marginBottom: 16 }}>
          <label className="section-label" htmlFor="gemini-model-select">
            <span>Gemini Model</span>
          </label>
          <select
            id="gemini-model-select"
            className="select-clean"
            value={draftModel}
            onChange={(e) => setDraftModel(e.target.value as GeminiModelChoice)}
          >
            <option value="gemini-3.5-flash-lite">gemini-3.5-flash-lite (Fast Multimodal Triage — Recommended)</option>
            <option value="gemini-3.8-flash">gemini-3.8-flash (Deep Multimodal Reasoning)</option>
            <option value="gemini-3.1-flash-lite">gemini-3.1-flash-lite (Ultra-Low Latency)</option>
          </select>
        </div>

        {testResult && (
          <div
            style={{
              padding: '10px 12px',
              borderRadius: 10,
              marginBottom: 14,
              fontSize: '0.82rem',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              background: testResult.ok ? 'var(--emerald-soft)' : 'var(--red-soft)',
              border: `1px solid ${testResult.ok ? 'rgba(16,185,129,0.4)' : 'rgba(239,68,68,0.4)'}`,
              color: testResult.ok ? '#6ee7b7' : '#fca5a5',
            }}
          >
            {testResult.ok ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
            <span>{testResult.message}</span>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="btn btn-sm" onClick={handleTest} disabled={testing}>
              {testing ? 'Testing...' : 'Test Connection'}
            </button>
            {draftKey && (
              <button
                type="button"
                className="btn btn-sm btn-danger"
                onClick={() => {
                  setDraftKey('');
                  setTestResult(null);
                }}
              >
                Clear Key
              </button>
            )}
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="btn btn-sm" onClick={onClose}>
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-sm btn-primary"
              onClick={() => {
                onSave(draftKey.trim(), draftModel);
                onClose();
              }}
            >
              Save Settings
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface ArchitectureModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ArchitectureModal: React.FC<ArchitectureModalProps> = ({ isOpen, onClose }) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const stages = [
    {
      title: '1. Multimodal Chaos Intake',
      detail: 'Web Speech API + Live Web Audio Waveform + Drag-and-Drop Rx/Lab/Hazard Photos + Context Tags.',
    },
    {
      title: '2. Gemini 2.5 Multimodal Bridge',
      detail: 'Sends unstructured text, voice transcripts & base64 images with strict JSON Schema + Evidence Grounding instructions.',
    },
    {
      title: '3. Verification & Safety Guardrails',
      detail: 'Every drug conflict, red flag & lab alert links back to exact source quotes to eliminate unverified hallucinations.',
    },
    {
      title: '4. Actionable Human + EMS Outputs',
      detail: 'Calm TTS Voice Readout, Interactive Countdown Checklists, Medication Timeline, and Scannable SBAR QR Card.',
    },
  ];

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="System Architecture"
    >
      <div className="modal-card">
        <div className="panel-header" style={{ marginBottom: 12 }}>
          <h2 className="panel-title">
            <Cpu size={18} color="var(--cyan)" />
            PulseBridge System Architecture
          </h2>
          <button type="button" className="btn btn-sm" onClick={onClose} aria-label="Close modal">
            <X size={15} />
          </button>
        </div>

        <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: 0, lineHeight: 1.5 }}>
          Designed as a zero-backend, crash-proof frontend architecture that bridges chaotic human signals to structured clinical and emergency systems.
        </p>

        <div style={{ display: 'grid', gap: 10, marginBottom: 16 }}>
          {stages.map((st, idx) => (
            <div
              key={st.title}
              style={{
                padding: '12px 14px',
                borderRadius: 12,
                background: 'rgba(8, 13, 24, 0.85)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: '0.88rem', color: 'var(--cyan)' }}>
                <ShieldCheck size={15} />
                {st.title}
                {idx < stages.length - 1 && <ArrowRight size={13} style={{ marginLeft: 'auto', opacity: 0.5 }} />}
              </div>
              <p style={{ margin: '5px 0 0', fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
                {st.detail}
              </p>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="button" className="btn btn-sm btn-primary" onClick={onClose}>
            Got It
          </button>
        </div>
      </div>
    </div>
  );
};
