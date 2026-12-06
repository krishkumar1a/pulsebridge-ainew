import { MessyInputPayload, TriageActionPlan } from '../types/triage';
import { buildVerifiedDemoPlan } from '../data/scenarios';

export type GeminiModelChoice = 'gemini-2.5-flash' | 'gemini-2.5-pro';

const SYSTEM_INSTRUCTION = `You are PulseBridge AI, an emergency-grade multimodal intent-to-action clinical & crisis triage bridge.
Your job is to convert messy, unstructured real-world inputs (panicked voice transcripts, Hinglish/multilingual text, blurry prescription or lab photos, hazard/flood photos, and context tags) into a structured, verified, life-saving JSON action plan.

CRITICAL SAFETY & GROUNDING RULES:
1. NEVER hallucinate lab values, vitals, or medication names that are not present in the input or clearly visible in attached images.
2. In "verificationTrail", explicitly cite the exact input snippet or image observation supporting each claim, and mark confidence as "verified", "inferred", or "needs_check".
3. Always provide calm, crystal-clear "patientPlainLanguage" and "patientVoiceScript" suitable for a panicked family member or low-literacy user.
4. Always provide a crisp medical/EMS "sbarHandoff".
5. Respond ONLY with valid JSON matching the exact schema below. Do not include markdown fences.

Required JSON Schema:
{
  "title": string,
  "severityLevel": "critical" | "urgent" | "moderate" | "stable",
  "riskScore": number (0-100),
  "confidenceScore": number (0-100),
  "summaryHeadline": string (short uppercase alert headline),
  "patientPlainLanguage": string (2-4 sentences, calm, actionable),
  "patientVoiceScript": string (clear spoken readout script, 35-65 words),
  "immediateSteps": [
    {
      "id": string,
      "title": string,
      "detail": string,
      "timeframe": string,
      "critical": boolean,
      "timerSeconds": number | null,
      "evidenceRef": string
    }
  ],
  "redFlags": [
    {
      "symptom": string,
      "action": string,
      "severity": "immediate" | "watch",
      "evidenceRef": string
    }
  ],
  "medications": [
    {
      "name": string,
      "dose": string,
      "timing": "morning" | "afternoon" | "evening" | "night" | "as_needed",
      "purpose": string,
      "warning": string | null,
      "conflictWith": string | null
    }
  ],
  "labOrVitalAlerts": [
    {
      "marker": string,
      "value": string,
      "numericPercent": number (0-100),
      "referenceRange": string,
      "status": "critical" | "high" | "low" | "normal",
      "explanation": string
    }
  ],
  "tacticalResources": [
    {
      "name": string,
      "type": "hospital" | "shelter" | "pharmacy" | "responder",
      "distance": string,
      "eta": string,
      "status": "clear" | "caution" | "blocked",
      "note": string
    }
  ],
  "sbarHandoff": {
    "situation": string,
    "background": string,
    "assessment": string,
    "recommendation": string,
    "vitalsSummary": string,
    "allergiesOrRisks": string
  },
  "verificationTrail": [
    {
      "claim": string,
      "sourceInput": string,
      "confidence": "verified" | "inferred" | "needs_check"
    }
  ]
}`;

export async function analyzeMessyInputs(
  payload: MessyInputPayload,
  apiKey: string | null,
  model: GeminiModelChoice = 'gemini-2.5-flash'
): Promise<{ plan: TriageActionPlan; fallbackReason?: string }> {
  const start = performance.now();
  const trimmedKey = apiKey?.trim() || '';

  if (!trimmedKey) {
    // Realistic brief processing pause in demo mode so staged pipeline feels tangible
    await new Promise((resolve) => setTimeout(resolve, 650));
    const plan = buildVerifiedDemoPlan(payload, Math.round(performance.now() - start));
    return { plan };
  }

  try {
    const userPrompt = [
      `Preferred Output Language/Tone: ${payload.language}`,
      `Location / Transit Hint: ${payload.locationHint || 'Not provided'}`,
      `Active Context Tags: ${payload.contextTags.length ? payload.contextTags.join(', ') : 'None'}`,
      `Voice Transcript / Spoken Input:\n${payload.voiceTranscript || '(none)'}`,
      `Unstructured Text / Notes:\n${payload.rawText || '(none)'}`,
      `Attached Images Count: ${payload.images.length} (inspect any attached prescriptions, lab sheets, or hazard photos carefully).`,
    ].join('\n\n');

    const parts: Array<
      | { text: string }
      | { inlineData: { mimeType: string; data: string } }
    > = [{ text: userPrompt }];

    for (const img of payload.images) {
      if (img.base64Data) {
        parts.push({
          inlineData: {
            mimeType: img.mimeType || 'image/png',
            data: img.base64Data,
          },
        });
      }
    }

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
      trimmedKey
    )}`;

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: SYSTEM_INSTRUCTION }],
        },
        contents: [{ role: 'user', parts }],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: 'application/json',
        },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Gemini API HTTP ${response.status}: ${errorText.slice(0, 180)}`);
    }

    const data = await response.json();
    const rawTextResponse: string | undefined =
      data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!rawTextResponse) {
      throw new Error('Empty response returned from Gemini API.');
    }

    const cleanedJson = rawTextResponse
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/```$/i, '')
      .trim();

    const parsed = JSON.parse(cleanedJson);
    const latencyMs = Math.round(performance.now() - start);
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const plan: TriageActionPlan = {
      id: `gemini-${Date.now()}`,
      title: parsed.title || 'Gemini Multimodal Triage Plan',
      severityLevel: parsed.severityLevel || 'urgent',
      riskScore: typeof parsed.riskScore === 'number' ? parsed.riskScore : 75,
      confidenceScore: typeof parsed.confidenceScore === 'number' ? parsed.confidenceScore : 90,
      summaryHeadline: parsed.summaryHeadline || 'VERIFIED MULTIMODAL ACTION PLAN',
      patientPlainLanguage: parsed.patientPlainLanguage || '',
      patientVoiceScript: parsed.patientVoiceScript || parsed.patientPlainLanguage || '',
      immediateSteps: Array.isArray(parsed.immediateSteps) ? parsed.immediateSteps : [],
      redFlags: Array.isArray(parsed.redFlags) ? parsed.redFlags : [],
      medications: Array.isArray(parsed.medications) ? parsed.medications : [],
      labOrVitalAlerts: Array.isArray(parsed.labOrVitalAlerts) ? parsed.labOrVitalAlerts : [],
      tacticalResources: Array.isArray(parsed.tacticalResources) ? parsed.tacticalResources : [],
      sbarHandoff: parsed.sbarHandoff || {
        situation: 'Multimodal intake processed.',
        background: 'See attached notes.',
        assessment: 'Urgent clinical review advised.',
        recommendation: 'Review structured findings.',
        vitalsSummary: 'Pending clinical measurement',
        allergiesOrRisks: 'Verify allergies',
      },
      verificationTrail: Array.isArray(parsed.verificationTrail) ? parsed.verificationTrail : [],
      modeUsed: 'gemini-live',
      modelName: model,
      processedAt: now,
      latencyMs,
    };

    return { plan };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown Gemini API error';
    const fallbackPlan = buildVerifiedDemoPlan(
      payload,
      Math.round(performance.now() - start)
    );
    return {
      plan: fallbackPlan,
      fallbackReason: `Live Gemini call fell back to Verified Demo Engine (${message})`,
    };
  }
}

export async function testGeminiConnection(
  apiKey: string,
  model: GeminiModelChoice
): Promise<{ ok: boolean; message: string }> {
  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
      apiKey.trim()
    )}`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: 'Reply with exactly: PULSEBRIDGE_OK' }] }],
        generationConfig: { maxOutputTokens: 16, temperature: 0 },
      }),
    });
    if (!res.ok) {
      const txt = await res.text();
      return { ok: false, message: `HTTP ${res.status}: ${txt.slice(0, 140)}` };
    }
    return { ok: true, message: `Connected cleanly to ${model}!` };
  } catch (e) {
    return {
      ok: false,
      message: e instanceof Error ? e.message : 'Network error testing Gemini key.',
    };
  }
}
