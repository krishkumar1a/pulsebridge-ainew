# PulseBridge AI

**Universal Multimodal Bridge: Turning Chaotic Real-World Signals into Verified, Life-Saving Actions.**

Built with **React, TypeScript, Vite, Web Audio/Speech APIs, QR Handoff Generation, and Google Gemini 2.5 Multimodal AI** for **PromptWars × Hoollow 1.0** (Google for Developers × Hack2skill).

---

## Why PulseBridge AI?

During medical emergencies, disasters, or confusing hospital discharges, critical information arrives in **chaotic, unstructured formats**:
- Panicked multilingual voice notes (e.g., Hinglish family calls)
- Blurry handwritten prescriptions or urgent lab PDFs
- Road/flood hazard photos, weather alerts, and low-battery constraints

**PulseBridge AI** acts as an instant, crash-proof bridge between messy human reality and structured clinical/emergency systems.

---

## Key Features

- **Multimodal Chaos Intake Studio**
  - **Live Voice Capture + Real-Time Waveform:** Web Speech API dictation paired with a live Web Audio API `<canvas>` visualizer.
  - **Visual Document & Hazard Upload:** Drag-and-drop prescriptions, lab sheets, pill bottles, or flood/road photos directly to Gemini Vision.
  - **Context Modifiers:** One-tap flags (`Elderly 65+`, `Rain / Flood Hazard`, `Low Phone Battery`, `Rural Clinic`, `Language Barrier`).
  - **One-Click Real-World Chaos Scenarios:** Includes synthetic canvas-rendered Rx slips, flood-cam frames, and urgent lab panels so anyone can test immediately.

- **Verified Action Command Center**
  - **Radial Risk & Severity Gauge:** Instant critical/urgent/moderate triage scoring.
  - **Calm Plain-Language Briefing + Voice Readout:** Browser `SpeechSynthesis` audio guidance for stressed caregivers or low-literacy users.
  - **Interactive Action Checklist + Clinical Countdown Timer:** Built-in live timer for time-critical steps (e.g., 10-minute direct bleeding pressure or BP recheck).
  - **Medication & Drug-Interaction Guardrails:** Flags dangerous combinations (e.g., NSAID + ACEi + Metformin in dehydration, or Spironolactone + Losartan in hyperkalemia).
  - **Anti-Hallucination Evidence Audit Trail:** Maps every AI claim back to the exact input quote or image observation (`verified`, `inferred`, or `needs_check`).
  - **Offline-Ready SBAR + Scannable QR Handoff Card:** Generates a structured paramedic/ER SBAR summary and scannable SVG QR code, printable or exportable as JSON.

- **Dual-Engine Crash-Proof Architecture**
  - **Instant Demo Engine (Zero API Key Needed):** Runs 100% locally in the browser so judges and users never hit rate-limit or setup walls.
  - **Live Google Gemini 2.5 Flash / Pro Mode:** Plug in a Google AI Studio key in the UI (stored only in browser `localStorage`) for live multimodal vision & structured JSON reasoning.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 6
- **AI Engine:** Google Gemini REST API (`gemini-2.5-flash` / `gemini-2.5-pro`) with structured JSON output & multimodal `inlineData`
- **Browser APIs:** Web Audio API (`AnalyserNode`), Web Speech API (`SpeechRecognition` & `SpeechSynthesis`), HTML5 Canvas
- **Utilities:** `lucide-react`, `qrcode`

---

## Run Locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

Optional: copy `.env.example` to `.env` if you want to pre-configure `VITE_GEMINI_API_KEY`.

---

## One-Click Deployment

- **Vercel:** Import the repo (`vercel.json` is pre-configured — build command `npm run build`, output `dist`).
- **Netlify:** Connect the repo (`netlify.toml` is pre-configured).
- **GitHub Pages:** Push to `main` and enable **Settings → Pages → Source: GitHub Actions** (`.github/workflows/deploy.yml` is included).

---

> **Safety Disclaimer:** PulseBridge AI is an assistive triage and communication tool designed for hackathon demonstration. It does not replace professional medical judgment or emergency dispatch services (`112` / `108` / `911`).
