import React, { useEffect, useRef, useState } from 'react';
import {
  AudioLines,
  ImagePlus,
  Languages,
  MapPin,
  Mic,
  MicOff,
  RotateCcw,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { AttachedImage, ContextTag, MessyInputPayload } from '../types/triage';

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

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export const MultimodalIntake: React.FC<MultimodalIntakeProps> = ({
  payload,
  isProcessing,
  pipelineStage,
  onChange,
  onAnalyze,
  onReset,
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [micStatus, setMicStatus] = useState<string>('Ready for live voice or simulated audio');
  const [isDragging, setIsDragging] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const animRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  // Draw idle or active audio waveform
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let phase = 0;

    const render = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Subtle centerline
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.stroke();

      const bars = 46;
      const barWidth = Math.max(3, w / bars - 3);

      let freqData: Uint8Array<ArrayBuffer> | null = null;
      if (isRecording && analyserRef.current) {
        freqData = new Uint8Array(new ArrayBuffer(analyserRef.current.frequencyBinCount));
        analyserRef.current.getByteFrequencyData(freqData);
      }

      for (let i = 0; i < bars; i++) {
        let amp = 0.14;
        if (isRecording && freqData) {
          const sample = freqData[Math.min(freqData.length - 1, i * 2)] || 0;
          amp = Math.max(0.16, sample / 255);
        } else if (isRecording) {
          amp = 0.25 + 0.55 * Math.abs(Math.sin(phase + i * 0.35));
        } else if (payload.voiceTranscript.trim()) {
          amp = 0.15 + 0.28 * Math.abs(Math.sin(phase * 0.6 + i * 0.45));
        }

        const barH = Math.max(4, amp * (h - 10));
        const x = i * (w / bars) + 1.5;
        const y = (h - barH) / 2;

        ctx.fillStyle = isRecording
          ? 'rgba(239, 68, 68, 0.85)'
          : payload.voiceTranscript.trim()
          ? 'rgba(34, 211, 238, 0.72)'
          : 'rgba(100, 116, 139, 0.35)';
        ctx.fillRect(x, y, barWidth, barH);
      }

      phase += isRecording ? 0.14 : 0.04;
      animRef.current = requestAnimationFrame(render);
    };

    animRef.current = requestAnimationFrame(render);
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [isRecording, payload.voiceTranscript]);

  const stopRecording = () => {
    setIsRecording(false);
    setMicStatus('Voice capture stopped');
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore
    }
    recognitionRef.current = null;
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => undefined);
      audioCtxRef.current = null;
    }
    analyserRef.current = null;
  };

  useEffect(() => {
    return () => stopRecording();
  }, []);

  const startRecording = async () => {
    if (isRecording) {
      stopRecording();
      return;
    }

    setIsRecording(true);
    setMicStatus('Listening... speak naturally in any language');

    // Attempt Web Audio visualizer
    try {
      if (navigator.mediaDevices?.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        streamRef.current = stream;
        const AudioContextCtor =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioContextCtor) {
          const actx = new AudioContextCtor();
          const src = actx.createMediaStreamSource(stream);
          const analyser = actx.createAnalyser();
          analyser.fftSize = 128;
          src.connect(analyser);
          audioCtxRef.current = actx;
          analyserRef.current = analyser;
        }
      }
    } catch {
      setMicStatus('Mic permission unavailable — type or edit transcript below');
    }

    // Attempt Web Speech API live dictation
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechCtor = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (SpeechCtor) {
      const rec = new SpeechCtor();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = payload.language.includes('Hindi') ? 'en-IN' : 'en-US';
      const initialText = payload.voiceTranscript ? payload.voiceTranscript.trim() + ' ' : '';

      rec.onresult = (event) => {
        let transcript = '';
        for (let i = 0; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        onChange({ ...payload, voiceTranscript: (initialText + transcript).trim() });
      };
      rec.onerror = () => {
        setMicStatus('Live speech unavailable here — you can edit transcript directly');
      };
      rec.onend = () => {
        setIsRecording(false);
      };
      try {
        rec.start();
        recognitionRef.current = rec;
      } catch {
        // ignore
      }
    } else {
      setMicStatus('Simulated mic waveform active (browser SpeechRecognition unsupported)');
    }
  };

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
      const base64Data = dataUrl.split(',')[1] || '';
      added.push({
        id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: file.name,
        mimeType: file.type,
        base64Data,
        previewUrl: dataUrl,
        sizeLabel: `${Math.max(1, Math.round(file.size / 1024))} KB`,
      });
    }

    if (added.length > 0) {
      onChange({
        ...payload,
        images: [...payload.images, ...added].slice(0, 4),
      });
    }
  };

  const removeImage = (id: string) => {
    onChange({
      ...payload,
      images: payload.images.filter((img) => img.id !== id),
    });
  };

  const hasContent =
    payload.rawText.trim().length > 0 ||
    payload.voiceTranscript.trim().length > 0 ||
    payload.images.length > 0;

  return (
    <section className="panel no-print" aria-label="Multimodal Chaos Intake">
      <div className="panel-header">
        <h2 className="panel-title">
          <AudioLines size={18} color="var(--cyan)" />
          1. Messy Real-World Intake
        </h2>
        <button type="button" className="btn btn-sm" onClick={onReset} title="Clear all inputs">
          <RotateCcw size={14} />
          Clear
        </button>
      </div>

      {/* Voice / Audio Box */}
      <div className="voice-box">
        <div className="voice-controls">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              type="button"
              className={`btn btn-sm ${isRecording ? 'btn-danger' : 'btn-primary'}`}
              onClick={startRecording}
            >
              {isRecording ? <MicOff size={14} /> : <Mic size={14} />}
              {isRecording ? 'Stop Voice' : 'Record Voice SOS'}
            </button>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{micStatus}</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Languages size={14} color="var(--text-secondary)" />
            <select
              aria-label="Input or Output Language"
              className="select-clean"
              style={{ width: 'auto', padding: '4px 9px', fontSize: '0.75rem', borderRadius: 8 }}
              value={payload.language}
              onChange={(e) =>
                onChange({
                  ...payload,
                  language: e.target.value as MessyInputPayload['language'],
                })
              }
            >
              <option value="English">English</option>
              <option value="Hindi / Hinglish">Hindi / Hinglish</option>
              <option value="Bengali / Mixed">Bengali / Mixed</option>
              <option value="Spanish">Spanish</option>
              <option value="Auto-Detect">Auto-Detect</option>
            </select>
          </div>
        </div>

        <canvas
          ref={canvasRef}
          width={520}
          height={42}
          className="waveform-canvas"
          role="img"
          aria-label="Live voice waveform visualizer"
        />

        <label htmlFor="voice-transcript-input" className="sr-only">
          Voice transcript or spoken emergency notes
        </label>
        <textarea
          id="voice-transcript-input"
          className="textarea-clean"
          style={{ minHeight: 68 }}
          placeholder="Spoken voice transcript appears here (or type messy Hinglish / panicked voice notes)..."
          value={payload.voiceTranscript}
          onChange={(e) => onChange({ ...payload, voiceTranscript: e.target.value, scenarioId: undefined })}
        />
      </div>

      {/* Photos / Prescriptions / Hazard Upload */}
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
          <ImagePlus size={17} color="var(--cyan)" />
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
                  <X size={13} />
                </button>
                <div className="attachment-meta">
                  {img.name} · {img.sizeLabel}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Messy Notes */}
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
              <Trash2 size={12} /> Clear text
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

      {/* Location + Context Tags */}
      <div style={{ marginBottom: 14 }}>
        <label className="section-label" htmlFor="location-hint-input">
          <span>Location / Transit / Facility Context</span>
        </label>
        <div style={{ position: 'relative' }}>
          <MapPin
            size={15}
            color="var(--text-muted)"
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
        <Sparkles size={17} />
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
