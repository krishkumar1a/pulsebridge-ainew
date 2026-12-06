import React, { useEffect, useRef, useState } from 'react';
import { Languages, Mic, MicOff } from 'lucide-react';
import { MessyInputPayload } from '../types/triage';

interface VoiceCaptureBoxProps {
  language: MessyInputPayload['language'];
  voiceTranscript: string;
  onLanguageChange: (language: MessyInputPayload['language']) => void;
  onTranscriptChange: (voiceTranscript: string) => void;
}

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

function drawWaveformFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  isRecording: boolean,
  hasTranscript: boolean,
  phase: number,
  freqData: Uint8Array<ArrayBuffer> | null
) {
  ctx.clearRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, h / 2);
  ctx.lineTo(w, h / 2);
  ctx.stroke();

  const bars = 46;
  const barWidth = Math.max(3, w / bars - 3);

  for (let i = 0; i < bars; i++) {
    let amp = 0.14;
    if (isRecording && freqData) {
      const sample = freqData[Math.min(freqData.length - 1, i * 2)] || 0;
      amp = Math.max(0.16, sample / 255);
    } else if (isRecording) {
      amp = 0.25 + 0.55 * Math.abs(Math.sin(phase + i * 0.35));
    } else if (hasTranscript) {
      amp = 0.15 + 0.28 * Math.abs(Math.sin(i * 0.45));
    }

    const barH = Math.max(4, amp * (h - 10));
    const x = i * (w / bars) + 1.5;
    const y = (h - barH) / 2;

    ctx.fillStyle = isRecording
      ? 'rgba(239, 68, 68, 0.85)'
      : hasTranscript
      ? 'rgba(34, 211, 238, 0.72)'
      : 'rgba(100, 116, 139, 0.35)';
    ctx.fillRect(x, y, barWidth, barH);
  }
}

/** Captures live voice SOS via Web Speech API and visualizes audio energy only while recording. */
export const VoiceCaptureBox: React.FC<VoiceCaptureBoxProps> = ({
  language,
  voiceTranscript,
  onLanguageChange,
  onTranscriptChange,
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [micStatus, setMicStatus] = useState('Ready for live voice or simulated audio');

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const hasTranscript = voiceTranscript.trim().length > 0;

    // Render static snapshot when idle to avoid wasting CPU/battery at 60 FPS
    if (!isRecording) {
      drawWaveformFrame(ctx, canvas.width, canvas.height, false, hasTranscript, 0, null);
      return;
    }

    let phase = 0;
    const renderActive = () => {
      let freqData: Uint8Array<ArrayBuffer> | null = null;
      if (analyserRef.current) {
        freqData = new Uint8Array(new ArrayBuffer(analyserRef.current.frequencyBinCount));
        analyserRef.current.getByteFrequencyData(freqData);
      }
      drawWaveformFrame(ctx, canvas.width, canvas.height, true, hasTranscript, phase, freqData);
      phase += 0.14;
      animRef.current = requestAnimationFrame(renderActive);
    };

    animRef.current = requestAnimationFrame(renderActive);
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [isRecording, voiceTranscript]);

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

  useEffect(() => () => stopRecording(), []);

  const toggleRecording = async () => {
    if (isRecording) {
      stopRecording();
      return;
    }

    setIsRecording(true);
    setMicStatus('Listening... speak naturally in any language');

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

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechCtor = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (SpeechCtor) {
      const rec = new SpeechCtor();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = language.includes('Hindi') ? 'en-IN' : 'en-US';
      const initialText = voiceTranscript ? voiceTranscript.trim() + ' ' : '';

      rec.onresult = (event) => {
        let transcript = '';
        for (let i = 0; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        onTranscriptChange((initialText + transcript).trim());
      };
      rec.onerror = () => setMicStatus('Live speech unavailable here — you can edit transcript directly');
      rec.onend = () => setIsRecording(false);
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

  return (
    <div className="voice-box">
      <div className="voice-controls">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            type="button"
            className={`btn btn-sm ${isRecording ? 'btn-danger' : 'btn-primary'}`}
            onClick={toggleRecording}
          >
            {isRecording ? <MicOff size={14} aria-hidden="true" /> : <Mic size={14} aria-hidden="true" />}
            {isRecording ? 'Stop Voice' : 'Record Voice SOS'}
          </button>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{micStatus}</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Languages size={14} color="var(--text-secondary)" aria-hidden="true" />
          <select
            aria-label="Input or Output Language"
            className="select-clean"
            style={{ width: 'auto', padding: '4px 9px', fontSize: '0.75rem', borderRadius: 8 }}
            value={language}
            onChange={(e) => onLanguageChange(e.target.value as MessyInputPayload['language'])}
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
        value={voiceTranscript}
        onChange={(e) => onTranscriptChange(e.target.value)}
      />
    </div>
  );
};
