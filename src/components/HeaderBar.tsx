import React, { memo } from 'react';
import { Activity, Cpu, KeyRound, Printer, Sparkles } from 'lucide-react';
import { GeminiModelChoice } from '../services/geminiService';

interface HeaderBarProps {
  hasApiKey: boolean;
  model: GeminiModelChoice;
  onOpenKeyModal: () => void;
  onOpenArchModal: () => void;
  onPrint: () => void;
}

/** Top navigation bar displaying mode status, architecture modal, print, and API key controls. */
export const HeaderBar: React.FC<HeaderBarProps> = memo(({
  hasApiKey,
  model,
  onOpenKeyModal,
  onOpenArchModal,
  onPrint,
}) => {
  return (
    <header className="top-header no-print">
      <div className="brand-cluster">
        <div className="brand-mark" aria-hidden="true">
          <Activity size={24} strokeWidth={2.4} />
        </div>
        <div>
          <h1 className="brand-title">
            PulseBridge <span style={{ color: 'var(--cyan)' }}>AI</span>
            <span
              style={{
                fontSize: '0.68rem',
                fontFamily: 'var(--font-mono)',
                padding: '2px 8px',
                borderRadius: '999px',
                border: '1px solid rgba(34,211,238,0.35)',
                background: 'rgba(34,211,238,0.1)',
                color: 'var(--cyan)',
                fontWeight: 600,
              }}
            >
              PROMPTWARS EDITION
            </span>
          </h1>
          <p className="brand-sub">
            Universal Multimodal Bridge · Messy Real-World Signals → Verified, Life-Saving Actions
          </p>
        </div>
      </div>

      <div className="header-actions">
        <div className={`status-pill ${hasApiKey ? 'live' : 'demo'}`}>
          <span className="pulse-dot" />
          {hasApiKey ? `LIVE GEMINI (${model})` : 'INSTANT DEMO ENGINE'}
        </div>

        <button type="button" className="btn btn-sm" onClick={onOpenArchModal}>
          <Cpu size={15} />
          Architecture
        </button>

        <button type="button" className="btn btn-sm" onClick={onPrint}>
          <Printer size={15} />
          Print Card
        </button>

        <button
          type="button"
          className={`btn btn-sm ${hasApiKey ? '' : 'btn-primary'}`}
          onClick={onOpenKeyModal}
        >
          {hasApiKey ? <KeyRound size={15} /> : <Sparkles size={15} />}
          {hasApiKey ? 'Gemini Key Connected' : 'Connect Gemini Key'}
        </button>
      </div>
    </header>
  );
});

HeaderBar.displayName = 'HeaderBar';
