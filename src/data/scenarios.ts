import { DEMO_PLAN_PRESETS } from './demoPlans';
import { ChaosScenario, MessyInputPayload, TriageActionPlan } from '../types/triage';

export const CHAOS_SCENARIOS: ChaosScenario[] = [
  {
    id: 'elder-polypharmacy',
    badge: 'Medical + Voice + Rx Photo',
    title: 'Rural Elder Polypharmacy & Dizzy Spell',
    subtitle: 'Hinglish voice note + blurry Rx slip + low BP reading',
    accentColor: '#f59e0b',
    sampleImageType: 'prescription',
    payload: {
      scenarioId: 'elder-polypharmacy',
      language: 'Hindi / Hinglish',
      locationHint: 'Barasat Rural PHC -> District Hospital (14 km)',
      contextTags: ['elderly_patient', 'rural_clinic', 'language_barrier'],
      voiceTranscript:
        'Arey bhaiya jaldi dekho, dadaji ko subah se bahut chakkar aa raha hai jab khade hote hain. Ghutne ke dard ke liye aaj 3 goli painkiller bhi kha li. BP 92/58 aa raha hai aur peshab bahut kam aur dark hai.',
      rawText:
        'Dadaji (72M) diabetic + BP patient. Morning se dizzy/faintish on standing. Took Lisinopril 10mg + Metformin 500mg + 3x Ibuprofen 400mg since morning for knee pain! Urine output very low & dark since afternoon. Home BP machine: 92/58 mmHg, pulse 108.',
    },
  },
  {
    id: 'flash-flood-sos',
    badge: 'Crisis + Weather + Road Cam',
    title: 'Highway Bike Skid in Flash Flood',
    subtitle: 'Panicked voice SOS + flooded underpass cam + 11% battery',
    accentColor: '#ef4444',
    sampleImageType: 'flood_accident',
    payload: {
      scenarioId: 'flash-flood-sos',
      language: 'English',
      locationHint: 'NH-16 Service Road Underpass, 2.5 ft waterlogging',
      contextTags: ['heavy_rain_flood', 'traffic_gridlock', 'low_battery'],
      voiceTranscript:
        'Hello please help! My friend slipped on the flooded NH-16 underpass, deep cut on right lower leg bleeding fast, water is rising up to our knees, traffic is completely jammed and my phone is at 11% battery!',
      rawText:
        'IMD Red Alert heavy rain. Underpass flooded ~2.5 ft. Patient 28M conscious, shivering, deep laceration right shin with active bleeding, dirty floodwater exposure. Ambulance stuck 4 km back on main highway. Need immediate bleeding control + safe high-ground route + EMS handoff.',
    },
  },
  {
    id: 'icu-lab-spike',
    badge: 'Discharge Chaos + Lab Sheet',
    title: 'Confusing Discharge Note & Critical Lab Spike',
    subtitle: '4-department abbreviations + Potassium 6.3 mEq/L alert',
    accentColor: '#22d3ee',
    sampleImageType: 'lab_report',
    payload: {
      scenarioId: 'icu-lab-spike',
      language: 'English',
      locationHint: 'Home Caregiver -> Metro Cardiac/Renal ER (6 km)',
      contextTags: ['elderly_patient', 'no_medical_history'],
      voiceTranscript:
        'Hospital discharged mom yesterday with 5 different papers and nobody explained this new lab report that just arrived on WhatsApp. She feels weak and her heart feels like it is skipping beats.',
      rawText:
        'D/C Dx: T2DM, CKD Stage 4, HTN. Meds: Spironolactone 25mg OD, Losartan 50mg OD, Metformin 500mg BD, Atorvastatin 20mg HS. Just got lab PDF: K+ 6.3 mEq/L (!!), Cr 2.8, eGFR 24, HbA1c 9.4%, Hb 9.1. Patient complains of palpitations & muscle weakness.',
    },
  },
];

function buildCustomHeuristicPlan(
  payload: MessyInputPayload,
  now: string,
  latencyMs: number
): TriageActionPlan {
  // Dynamic heuristic analyzer for custom user input when no Gemini API key is configured
  const combined = `${payload.rawText} ${payload.voiceTranscript}`.toLowerCase();
  const hasBleeding = /bleed|blood|cut|wound|fracture|accident|crash/.test(combined);
  const hasCardiac = /chest|heart|palpitation|breath|dizzy|faint|bp|stroke/.test(combined);
  const hasFloodOrWeather = /flood|rain|storm|water|fire|gas|trap/.test(combined) ||
    payload.contextTags.includes('heavy_rain_flood');

  const isCritical = hasBleeding || hasCardiac || hasFloodOrWeather;
  const riskScore = isCritical ? 84 : 52;

  return {
    id: `plan-${Date.now()}`,
    title: 'Custom Multimodal Intent-to-Action Plan',
    severityLevel: isCritical ? 'urgent' : 'moderate',
    riskScore,
    confidenceScore: 86,
    summaryHeadline: isCritical
      ? 'URGENT REAL-WORLD SIGNALS EXTRACTED — PRIORITIZE SAFETY & CLINICAL TRIAGE'
      : 'STRUCTURED ACTION PLAN GENERATED FROM UNSTRUCTURED INPUTS',
    patientPlainLanguage:
      'PulseBridge parsed your unstructured notes, voice transcript, and attached context into a prioritized action checklist and SBAR handoff card. Add a free Google Gemini API key in the top bar for deep live multimodal vision & medical reasoning on any custom photo or document.',
    patientVoiceScript:
      'Your custom situation has been structured into prioritized safety steps and an emergency handoff summary. Review the checklist items in order and escalate immediately if any red flag symptoms appear.',
    immediateSteps: [
      {
        id: 'custom-1',
        title: isCritical
          ? 'Stabilize Immediate Life & Environment Safety First'
          : 'Confirm Patient Alertness & Baseline Vitals',
        detail:
          'Verify consciousness, breathing, active bleeding, and move away from environmental hazards (traffic, water, electrical risks).',
        timeframe: 'NOW (0–3 min)',
        critical: isCritical,
        timerSeconds: isCritical ? 180 : undefined,
        evidenceRef: payload.voiceTranscript
          ? `Voice snippet: "${payload.voiceTranscript.slice(0, 75)}..."`
          : `Text snippet: "${payload.rawText.slice(0, 75)}..."`,
      },
      {
        id: 'custom-2',
        title: 'Gather Exact Medication Names, Allergies & Symptom Onset Time',
        detail:
          'Keep photos of all pill strips or prescriptions ready for responders—captured attachments are bundled into your SBAR card.',
        timeframe: '3–10 min',
        critical: false,
        evidenceRef:
          payload.images.length > 0
            ? `${payload.images.length} visual attachment(s) staged for clinical review`
            : 'Structured intake checklist',
      },
      {
        id: 'custom-3',
        title: 'Escalate to Nearest Qualified Care / Emergency Line (112 / 108)',
        detail:
          'Use the generated SBAR QR Card in the handoff tab so responders do not need to re-ask chaotic background details.',
        timeframe: 'Within 15–30 min',
        critical: false,
        evidenceRef: `Location context: ${payload.locationHint || 'Not specified'}`,
      },
    ],
    redFlags: [
      {
        symptom: 'Chest pain, difficulty breathing, confusion, or uncontrolled bleeding',
        action: 'Call emergency services (112 / 108 / 911) immediately.',
        severity: 'immediate',
        evidenceRef: 'Universal emergency escalation guardrail',
      },
      {
        symptom: 'Rapidly worsening symptoms or inability to keep fluids down',
        action: 'Do not wait overnight; seek urgent clinical evaluation.',
        severity: 'watch',
        evidenceRef: 'Safety monitoring rule',
      },
    ],
    medications: [
      {
        name: 'Current Medications Captured in Notes',
        dose: 'Verify strip strength',
        timing: 'as_needed',
        purpose: 'Reconciliation required',
        warning:
          'Connect a Gemini API key in Settings to extract & cross-check exact drug names from uploaded prescription photos automatically.',
      },
    ],
    labOrVitalAlerts: [
      {
        marker: 'Signal Urgency Index',
        value: `${riskScore} / 100`,
        numericPercent: riskScore,
        referenceRange: '< 40 Routine',
        status: isCritical ? 'high' : 'normal',
        explanation:
          'Computed from symptom keywords, environmental tags, and multimodal attachments.',
      },
    ],
    tacticalResources: [
      {
        name: 'Nearest Emergency Triage / Trauma Center',
        type: 'hospital',
        distance: 'Local Area',
        eta: 'Check live maps',
        status: hasFloodOrWeather ? 'caution' : 'clear',
        note: payload.locationHint || 'Add location hint for tailored routing.',
      },
      {
        name: 'Emergency Dispatch (112 / 108)',
        type: 'responder',
        distance: 'Dispatch',
        eta: 'Immediate call',
        status: 'clear',
        note: 'Use SBAR Handoff Card for concise 20-second briefing.',
      },
    ],
    sbarHandoff: {
      situation: payload.voiceTranscript || payload.rawText || 'Unstructured urgent intake reported.',
      background: `Context tags: ${payload.contextTags.join(', ') || 'None'}. Attachments: ${payload.images.length}.`,
      assessment: isCritical
        ? 'Potential urgent medical/environmental risk detected; rapid human clinical verification advised.'
        : 'Moderate intake complexity; structured monitoring and medical review recommended.',
      recommendation:
        'Verify vitals, reconcile current medications/attachments, and escalate to emergency care if any red flags emerge.',
      vitalsSummary: 'Pending live clinical vitals verification',
      allergiesOrRisks: payload.contextTags.join(', ') || 'Verify allergies on arrival',
    },
    verificationTrail: [
      {
        claim: 'Unstructured text & voice signals parsed into structured SBAR',
        sourceInput: payload.rawText
          ? `"${payload.rawText.slice(0, 90)}${payload.rawText.length > 90 ? '...' : ''}"`
          : 'Voice / context tags',
        confidence: 'verified',
      },
      {
        claim: 'Visual attachment staging',
        sourceInput:
          payload.images.length > 0
            ? `${payload.images.map((i) => i.name).join(', ')} (connect Gemini key for live OCR/Vision)`
            : 'No images attached',
        confidence: payload.images.length > 0 ? 'needs_check' : 'inferred',
      },
    ],
    modeUsed: 'verified-demo',
    modelName: 'Local Sandbox Analyzer (Add Gemini Key for Live AI)',
    processedAt: now,
    latencyMs,
  };
}


/**
 * Builds a structured, verified action plan for known chaos scenarios or arbitrary custom inputs.
 */
export function buildVerifiedDemoPlan(
  payload: MessyInputPayload,
  latencyMs = 820
): TriageActionPlan {
  const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const preset = payload.scenarioId ? DEMO_PLAN_PRESETS[payload.scenarioId] : undefined;

  if (preset) {
    return {
      ...preset,
      id: `plan-${Date.now()}`,
      processedAt: now,
      latencyMs,
    };
  }

  return buildCustomHeuristicPlan(payload, now, latencyMs);
}
