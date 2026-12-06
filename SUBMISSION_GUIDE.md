# PromptWars × Hoollow 1.0 — Submission Checklist & LinkedIn Post

## 1. Push to GitHub

Run these commands inside `C:\Users\Acer\.gemini\antigravity\scratch\pulsebridge-ai`:

```powershell
git init
git add .
git commit -m "feat: build PulseBridge AI multimodal emergency & medical triage bridge"
git branch -M main
git remote add origin https://github.com/<YOUR_USERNAME>/pulsebridge-ai.git
git push -u origin main
```

---

## 2. Deploy Live (Pick Any 1 — Takes ~2 Minutes)

### Option A: Vercel (Fastest)
1. Go to https://vercel.com/new
2. Import your `pulsebridge-ai` GitHub repository.
3. Click **Deploy** (Vite settings are auto-detected via `vercel.json`).
4. Copy your live `https://pulsebridge-ai-....vercel.app` URL!

### Option B: GitHub Pages (Zero extra accounts)
1. In your GitHub repo, go to **Settings → Pages**.
2. Set **Source** to **GitHub Actions**.
3. The included `.github/workflows/deploy.yml` will automatically build and publish your live site!

---

## 3. Ready-to-Post LinkedIn Submission Copy

Replace `<YOUR_GITHUB_URL>` and `<YOUR_LIVE_DEMO_URL>` before posting:

---

🚀 Excited to share my submission for **PromptWars × Hoollow 1.0** (Google for Developers × Hack2skill): **PulseBridge AI**!

In real-world emergencies and rural healthcare, life-saving decisions rarely start with clean forms. They start with **chaos**: panicked multilingual voice notes, blurry handwritten prescriptions, confusing lab reports, flooded road photos, and dying phone batteries.

I built **PulseBridge AI** to act as a universal, crash-proof bridge between messy human intent and structured, verified action.

✨ **What PulseBridge AI does:**
1️⃣ **Multimodal Chaos Intake:** Combines live voice capture + real-time audio waveform, drag-and-drop prescription/lab/hazard photos, unstructured Hinglish/English notes, and environmental modifiers.
2️⃣ **Gemini 2.5 Multimodal Reasoning:** Converts messy signals into strict structured JSON — flagging dangerous drug interactions (e.g., NSAID + ACEi + Metformin in dehydration, or Potassium 6.3 mEq/L hyperkalemia) and priority survival steps.
3️⃣ **Anti-Hallucination Evidence Audit Trail:** Every critical alert links directly back to the exact quote or image line that triggered it.
4️⃣ **Calm Voice Readout + Clinical Countdown Timer:** Speaks plain-language instructions aloud for stressed caregivers and provides live timers for time-critical first aid.
5️⃣ **Zero-Internet SBAR QR Handoff Card:** Generates a paramedic/ER-ready SBAR summary and scannable QR code in seconds.
6️⃣ **Dual-Engine Reliability:** Runs out-of-the-box in Instant Demo Mode (no API key required to test) and upgrades to live **Google Gemini 2.5 Flash / Pro** when a key is connected.

🔗 **Live Demo:** <YOUR_LIVE_DEMO_URL>
💻 **GitHub Repository:** <YOUR_GITHUB_URL>

Built with React, TypeScript, Vite, Web Audio/Speech APIs, QRCode, and Google Gemini 2.5. Feedback and thoughts are welcome!

#PromptWars #Hack2skill #GoogleForDevelopers #BuildWithAI #GeminiAI #AIForGood #HealthTech #WebDev #TypeScript #React
