import React, { useRef, useState } from 'react';
import { AudioLines, ImagePlus, MapPin, RotateCcw, Sparkles, Trash2, X } from 'lucide-react';
import { AttachedImage, ContextTag, MessyInputPayload } from '../types/triage';
import { VoiceCaptureBox } from './VoiceCaptureBox';

interface MultimodalIntakeProps {
  payload: MessyInputPayload;
  isProcessing: boolean;
  pipelineStage: string;
  onChange: (next: MessyInputPayload) => void;
  onAnalyze: () => void;
  onReset: () => void;
}

const CONTEXT_OPTIONS: { id: ContextTag; label: string }[] = [
  { id: 'elderly_patient', label: 'Elderly (65+)' },
  { id: 'pediatric', label: 'Child / Pediatric' },
  { id: 'heavy_rain_flood', label: 'Rain / Flood Hazard' },
  { id: 'traffic_gridlock', label: 'Traffic Blocked' },
  { id: 'low_battery', label: 'Low Phone Battery' },
  { id: 'rural_clinic', label: 'Rural / Limited Clinic' },
  { id: 'language_barrier', label: 'Language Barrier' },
  { id: 'no_medical_history', label: 'Incomplete History' },
];

/** Collects multimodal messy inputs (voice, photos, notes, location, and context modifiers). */
export const MultimodalIntake: React.FC<MultimodalIntakeProps> = ({
  payload,
  isProcessing,
  pipelineStage,
  onChange,
  onAnalyze,
  onReset,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const toggleTag = (tag: ContextTag) => {
    const exists = payload.contextTags.includes(tag);
    onChange({
      ...payload,
      contextTags: exists
        ? payload.contextTags.filter((t) => t !== tag)
        : [...payload.contextTags, tag],
    });
  };

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const added: AttachedImage[] = [];
    for (const file of Array.from(files)) {
      if (!file.type.startsWith('image/')) continue;
      const dataUrl = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.readAsDataURL(file);
      });
      added.push({
        id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: file.name,
        mimeType: file.type,
        base64Data: dataUrl.split(',')[1] || '',
        previewUrl: dataUrl,
        sizeLabel: `${Math.max(1, Math.round(file.size / 1024))} KB`,
      });
    }

    if (added.length > 0) {
      onChange({ ...payload, images: [...payload.images, ...added].slice(0, 4) });
    }
  };

  const removeImage = (id: string) => {
    onChange({ ...payload, images: payload.images.filter((img) => img.id !== id) });
  };

  const hasContent =
    payload.rawText.trim().length > 0 ||
    payload.voiceTranscript.trim().length > 0 ||
    payload.images.length > 0;

  return (
    <section className="panel no-print" aria-label="Multimodal Chaos Intake">
      <div className="panel-header">
        <h2 className="panel-title">
          <AudioLines size={18} color="var(--cyan)" aria-hidden="true" />
          1. Messy Real-World Intake
        </h2>
        <button type="button" className="btn btn-sm" onClick={onReset} title="Clear all inputs">
          <RotateCcw size={14} aria-hidden="true" />
          Clear
        </button>
      </div>

      <VoiceCaptureBox
        language={payload.language}
        voiceTranscript={payload.voiceTranscript}
        onLanguageChange={(language) => onChange({ ...payload, language })}
        onTranscriptChange={(voiceTranscript) =>
          onChange({ ...payload, voiceTranscript, scenarioId: undefined })
        }
      />

      <div className="section-label">
        <span>Photos, Rx Slips, Lab PDFs-as-Images, Hazard Cams</span>
        <span>{payload.images.length} / 4 attached</span>
      </div>

      <div
        className={`dropzone ${isDragging ? 'dragging' : ''}`}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          void handleFiles(e.dataTransfer.files);
        }}
        onClick={(e) => {
          if (!(e.target as HTMLElement).closest('.attachments-grid')) {
            fileInputRef.current?.click();
          }
        }}
        role="button"
        tabIndex={0}
        aria-label="Upload prescription, lab report, or hazard photo"
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            fileInputRef.current?.click();
          }
        }}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={(e) => void handleFiles(e.target.files)}
        />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, color: 'var(--text-secondary)', fontSize: '0.82rem' }}>
          <ImagePlus size={17} color="var(--cyan)" aria-hidden="true" />
          <span>
            Drop prescription, lab report, pill bottle, or road/hazard photo — or <strong style={{ color: 'var(--cyan)' }}>browse</strong>
          </span>
        </div>

        {payload.images.length > 0 && (
          <div className="attachments-grid">
            {payload.images.map((img) => (
              <div key={img.id} className="attachment-card">
                <img src={img.previewUrl} alt={img.name} />
                <button
                  type="button"
                  className="attachment-remove"
                  onClick={() => removeImage(img.id)}
                  aria-label={`Remove ${img.name}`}
                >
                  <X size={13} aria-hidden="true" />
                </button>
                <div className="attachment-meta">
                  {img.name} · {img.sizeLabel}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={{ marginBottom: 14 }}>
        <div className="section-label">
          <span>Unstructured Notes, Vitals, Weather, or Medical History Dump</span>
          {payload.rawText && (
            <button
              type="button"
              onClick={() => onChange({ ...payload, rawText: '', scenarioId: undefined })}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--text-muted)',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                fontSize: '0.72rem',
              }}
            >
              <Trash2 size={12} aria-hidden="true" /> Clear text
            </button>
          )}
        </div>
        <label htmlFor="raw-notes-input" className="sr-only">
          Unstructured notes, vitals, weather, or medical history
        </label>
        <textarea
          id="raw-notes-input"
          className="textarea-clean"
          placeholder="Paste chaotic WhatsApp messages, vitals, medication names, traffic/weather alerts..."
          value={payload.rawText}
          onChange={(e) => onChange({ ...payload, rawText: e.target.value, scenarioId: undefined })}
        />
      </div>

      <div style={{ marginBottom: 14 }}>
        <label className="section-label" htmlFor="location-hint-input">
          <span>Location / Transit / Facility Context</span>
        </label>
        <div style={{ position: 'relative' }}>
          <MapPin
            size={15}
            color="var(--text-muted)"
            aria-hidden="true"
            style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
          />
          <input
            id="location-hint-input"
            type="text"
            className="input-clean"
            style={{ paddingLeft: 34 }}
            placeholder="e.g., Rural PHC -> District Hospital (14 km), NH-16 underpass..."
            value={payload.locationHint}
            onChange={(e) => onChange({ ...payload, locationHint: e.target.value })}
          />
        </div>
      </div>

      <div className="section-label">
        <span>Real-World Environmental & Patient Modifiers</span>
      </div>
      <div className="tags-wrap" role="group" aria-label="Environmental and patient context modifiers">
        {CONTEXT_OPTIONS.map((opt) => {
          const active = payload.contextTags.includes(opt.id);
          return (
            <button
              key={opt.id}
              type="button"
              aria-pressed={active}
              className={`tag-chip ${active ? 'selected' : ''}`}
              onClick={() => toggleTag(opt.id)}
            >
              {active ? '✓ ' : '+ '}
              {opt.label}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        className="btn btn-primary"
        style={{ width: '100%', padding: '13px 18px', fontSize: '0.94rem' }}
        disabled={isProcessing || !hasContent}
        onClick={onAnalyze}
      >
        <Sparkles size={17} aria-hidden="true" />
        {isProcessing ? 'Synthesizing Verified Action Plan...' : 'Convert Chaos → Verified Action Plan'}
      </button>

      {isProcessing && (
        <div className="pipeline-banner" role="status" aria-live="polite">
          <span className="pulse-dot" />
          <span>{pipelineStage}</span>
        </div>
      )}
    </section>
  );
};
