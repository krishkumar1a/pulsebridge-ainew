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

export function buildVerifiedDemoPlan(
  payload: MessyInputPayload,
  latencyMs = 820
): TriageActionPlan {
  const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  if (payload.scenarioId === 'elder-polypharmacy') {
    return {
      id: `plan-${Date.now()}`,
      title: 'Acute Kidney & Hypotension Guardrail Plan',
      severityLevel: 'critical',
      riskScore: 88,
      confidenceScore: 95,
      summaryHeadline:
        'DANGEROUS TRIPLE-WHAMMY DRUG INTERACTION + HYPOTENSION DETECTED (BP 92/58)',
      patientPlainLanguage:
        'Stop Ibuprofen immediately. Dadaji’s blood pressure is dangerously low (92/58) and combining Ibuprofen with Lisinopril and Metformin in dehydration can trigger acute kidney injury. Keep him lying down with legs slightly elevated, give small sips of plain water/ORS if fully alert, and transport to the District Hospital ER today.',
      patientVoiceScript:
        'Attention. Stop giving Ibuprofen painkillers immediately. Dadaji’s blood pressure is very low at 92 over 58, and dark low urine with Lisinopril and Metformin signals urgent kidney stress. Keep him lying flat with legs slightly raised, do not let him stand suddenly, and take him to the emergency department right away with this summary card.',
      immediateSteps: [
        {
          id: 'step-1',
          title: 'Hold Ibuprofen, Lisinopril & Metformin Immediately',
          detail:
            'NSAIDs (Ibuprofen 1200mg today) + ACE inhibitor (Lisinopril) during dehydration can cause acute kidney failure and severe lactic acidosis risk with Metformin.',
          timeframe: 'NOW (0 min)',
          critical: true,
          evidenceRef: 'Rx Slip + Text: "3x Ibuprofen 400mg... dark urine"',
        },
        {
          id: 'step-2',
          title: 'Postural Safety: Lie Flat & Elevate Legs 15–30°',
          detail:
            'Prevent fainting/fall injury from BP 92/58 mmHg and pulse 108 bpm. Do NOT let patient walk unassisted.',
          timeframe: '0–5 min',
          critical: true,
          timerSeconds: 300,
          evidenceRef: 'Voice + Rx Header: "chakkar on standing... BP 92/58"',
        },
        {
          id: 'step-3',
          title: 'Re-check BP & Check Alertness Every 10 Minutes',
          detail:
            'Give small sips of water ONLY if fully awake and swallowing safely. Avoid sugary/salty snacks blindly until ER evaluates renal function.',
          timeframe: 'Next 10 min',
          critical: false,
          timerSeconds: 600,
          evidenceRef: 'Vitals Note: "BP 92/58 mmHg, pulse 108"',
        },
        {
          id: 'step-4',
          title: 'Transport to District Hospital ER with SBAR QR Card',
          detail:
            'Request urgent Serum Creatinine, Electrolytes (K+), Lactate, and IV hydration review.',
          timeframe: 'Within 30 min',
          critical: true,
          evidenceRef: 'Context: "Barasat Rural PHC -> District Hospital (14 km)"',
        },
      ],
      redFlags: [
        {
          symptom: 'Confusion, slurred speech, or inability to wake up',
          action: 'Call 108 / 112 ambulance immediately; place in recovery position.',
          severity: 'immediate',
          evidenceRef: 'Hypotension BP 92/58 + Metformin accumulation risk',
        },
        {
          symptom: 'Zero urine for > 6 hours or fast, deep breathing',
          action: 'Possible acute renal shutdown or lactic acidosis — priority ER triage.',
          severity: 'immediate',
          evidenceRef: 'Voice: "peshab bahut kam aur dark hai"',
        },
      ],
      medications: [
        {
          name: 'Lisinopril 10mg',
          dose: '1 tablet',
          timing: 'morning',
          purpose: 'Blood Pressure control',
          warning: 'HOLD TODAY — BP is already 92/58 mmHg (hypotension).',
          conflictWith: 'Ibuprofen 400mg',
        },
        {
          name: 'Metformin 500mg',
          dose: '1 tablet',
          timing: 'morning',
          purpose: 'Diabetes control',
          warning: 'HOLD until kidney function (Creatinine/eGFR) is cleared in ER.',
          conflictWith: 'Dehydration / Reduced Urine',
        },
        {
          name: 'Ibuprofen 400mg',
          dose: '3 tablets taken',
          timing: 'as_needed',
          purpose: 'Knee pain (NSAID)',
          warning: 'STOP IMMEDIATELY — nephrotoxic with Lisinopril + dehydration.',
          conflictWith: 'Lisinopril + Low Urine Output',
        },
        {
          name: 'Aspirin 75mg',
          dose: '1 tablet',
          timing: 'night',
          purpose: 'Cardioprotective',
          warning: 'Verify with ER doctor before tonight’s dose (GI bleed risk after high-dose Ibuprofen).',
          conflictWith: 'Ibuprofen 400mg',
        },
      ],
      labOrVitalAlerts: [
        {
          marker: 'Blood Pressure (Systolic / Diastolic)',
          value: '92 / 58 mmHg',
          numericPercent: 28,
          referenceRange: '110–130 / 70–85 mmHg',
          status: 'critical',
          explanation: 'Low perfusion pressure causing orthostatic dizziness ("chakkar").',
        },
        {
          marker: 'Resting Heart Rate',
          value: '108 bpm',
          numericPercent: 78,
          referenceRange: '60–100 bpm',
          status: 'high',
          explanation: 'Compensatory tachycardia reacting to low blood pressure / dehydration.',
        },
        {
          marker: 'Urine Output Estimate',
          value: 'Dark / Oliguric',
          numericPercent: 18,
          referenceRange: 'Clear pale yellow (>0.5 mL/kg/hr)',
          status: 'critical',
          explanation: 'Key warning sign of pre-renal dehydration or NSAID+ACEi kidney injury.',
        },
      ],
      tacticalResources: [
        {
          name: 'Barasat District Hospital — Emergency & Renal Triage',
          type: 'hospital',
          distance: '14.2 km',
          eta: '24 min',
          status: 'clear',
          note: '24x7 Biochemistry Lab (Creatinine/Electrolytes) + IV Fluids available.',
        },
        {
          name: 'Barasat Rural PHC Stabilisation Desk',
          type: 'clinic' as 'hospital',
          distance: '2.1 km',
          eta: '6 min',
          status: 'caution',
          note: 'Can initiate vitals monitoring & ambulance referral if patient cannot travel directly.',
        },
        {
          name: '108 / 112 State Emergency Ambulance',
          type: 'responder',
          distance: 'Dispatch',
          eta: '12–18 min',
          status: 'clear',
          note: 'Share SBAR QR Card upon arrival.',
        },
      ],
      sbarHandoff: {
        situation:
          '72M presenting with acute orthostatic dizziness, hypotension (BP 92/58 mmHg), tachycardia (HR 108), and dark oliguric urine after taking 3x Ibuprofen 400mg today.',
        background:
          'Known T2DM & HTN on Lisinopril 10mg OD, Metformin 500mg BD, Aspirin 75mg HS. Elderly rural patient with language barrier.',
        assessment:
          'High suspicion for NSAID + ACEi-precipitated AKI / volume depletion and potential Metformin-associated lactic acidosis (MALA) risk.',
        recommendation:
          'Stat BMP/RFT (Serum Cr, K+, Na+), venous blood gas/lactate, urinalysis, IV crystalloid resuscitation as clinically indicated; hold nephrotoxins & Metformin.',
        vitalsSummary: 'BP 92/58 mmHg | HR 108 bpm | Alert but dizzy on standing',
        allergiesOrRisks: 'NSAID + ACEi nephrotoxicity; high fall risk; GI bleed risk with Aspirin + Ibuprofen.',
      },
      verificationTrail: [
        {
          claim: 'Triple medication interaction (Lisinopril + Ibuprofen + Metformin in oliguria)',
          sourceInput: 'Attached Rx image lines 1–3 + Voice note ("3 goli painkiller", "peshab kam")',
          confidence: 'verified',
        },
        {
          claim: 'Hypotension BP 92/58 mmHg & Pulse 108 bpm',
          sourceInput: 'Rx slip header ("BP: 92/58") & raw text ("Home BP machine: 92/58, pulse 108")',
          confidence: 'verified',
        },
        {
          claim: 'Potential Acute Kidney Injury (AKI) requiring urgent RFT/Electrolytes',
          sourceInput: 'Clinical inference from dark low urine + 1200mg Ibuprofen + ACEi',
          confidence: 'inferred',
        },
      ],
      modeUsed: 'verified-demo',
      modelName: 'PulseBridge Verified Triage Engine',
      processedAt: now,
      latencyMs,
    };
  }

  if (payload.scenarioId === 'flash-flood-sos') {
    return {
      id: `plan-${Date.now()}`,
      title: 'Trauma Bleeding + Flood Evacuation Protocol',
      severityLevel: 'critical',
      riskScore: 92,
      confidenceScore: 94,
      summaryHeadline:
        'ACTIVE LIMB BLEEDING IN RISING FLOODWATER — IMMEDIATE DIRECT PRESSURE & HIGH-GROUND MOVE',
      patientPlainLanguage:
        'Apply firm, continuous direct pressure on the leg wound with the cleanest cloth available and move out of the 2.5 ft floodwater onto higher ground immediately. Do not remove blood-soaked cloth—add more on top. Because the phone battery is at 11%, copy/send the short SOS text to 112 right now and switch to Low Power Mode.',
      patientVoiceScript:
        'Emergency protocol active. First, move the injured person out of the rising floodwater onto higher dry ground. Second, press firmly and continuously on the right leg wound with a clean cloth for at least 10 minutes without lifting it. Third, send the structured SOS dispatch to 112 immediately before your 11 percent battery dies.',
      immediateSteps: [
        {
          id: 'flood-1',
          title: 'Move Patient Out of Rising Water to Elevated Curb/Divider',
          detail:
            '2.5 ft floodwater carries electrocution, submerged manhole, and severe wound infection hazards (leptospirosis/tetanus).',
          timeframe: 'NOW (0–2 min)',
          critical: true,
          evidenceRef: 'Cam HUD + Voice: "water level 2.5 ft, water is rising up to our knees"',
        },
        {
          id: 'flood-2',
          title: 'Apply Uninterrupted Direct Pressure on Right Shin Wound',
          detail:
            'Use cleanest cloth/shirt; press firmly for 10 full minutes. If blood soaks through, stack another cloth ON TOP—never peel off the first layer.',
          timeframe: 'Hold 10:00 min',
          critical: true,
          timerSeconds: 600,
          evidenceRef: 'Voice + Cam: "deep cut on right lower leg bleeding fast"',
        },
        {
          id: 'flood-3',
          title: 'Preserve 11% Battery & Send 1-Tap 112 SOS Payload',
          detail:
            'Send the SBAR GPS text to 112 / family first, dim screen to minimum, turn off background apps, and keep phone dry.',
          timeframe: 'Within 2 min',
          critical: true,
          evidenceRef: 'Context: "phone is at 11% battery, ambulance stuck 4 km back"',
        },
        {
          id: 'flood-4',
          title: 'Keep Patient Warm & Elevate Leg Above Heart (If No Fracture)',
          detail:
            'Wet shivering accelerates hypothermia and worsens clotting. Cover torso with jacket/raincoat.',
          timeframe: '5–15 min',
          critical: false,
          evidenceRef: 'Text: "patient 28M conscious, shivering"',
        },
      ],
      redFlags: [
        {
          symptom: 'Bright red spurting blood or soaking through stacked bandages within 2 min',
          action:
            'Apply tourniquet 2–3 inches ABOVE the wound (never over knee joint), note exact time applied.',
          severity: 'immediate',
          evidenceRef: 'Active lower-limb arterial bleed risk',
        },
        {
          symptom: 'Sudden pale cold skin, rapid breathing, or fainting',
          action: 'Signs of hemorrhagic shock — prioritize urgent EMS extraction over highway jam.',
          severity: 'immediate',
          evidenceRef: 'Blood loss + cold wet exposure',
        },
      ],
      medications: [
        {
          name: 'Tetanus Toxoid (Td / Tdap) Booster',
          dose: 'Hospital ER stat',
          timing: 'as_needed',
          purpose: 'Mandatory dirty floodwater wound prophylaxis',
          warning: 'Do NOT apply mud, toothpaste, or unsterile powder to wound.',
        },
        {
          name: 'Broad-Spectrum Wound Antibiotic',
          dose: 'ER physician order',
          timing: 'as_needed',
          purpose: 'Floodwater polymicrobial infection prevention',
          warning: 'Inform ER team about exact duration wound was submerged.',
        },
      ],
      labOrVitalAlerts: [
        {
          marker: 'Floodwater Depth Hazard',
          value: '2.5 ft (Rising)',
          numericPercent: 86,
          referenceRange: '< 0.5 ft safe passage',
          status: 'critical',
          explanation: 'Unsafe for 2-wheelers/ambulances; high contamination & drowning risk.',
        },
        {
          marker: 'Phone Power Runway',
          value: '11% Battery',
          numericPercent: 11,
          referenceRange: '> 25% emergency reserve',
          status: 'critical',
          explanation: 'Estimated < 18 min active voice/GPS remaining; prioritize 1 SMS dispatch.',
        },
        {
          marker: 'Bleeding Control Priority',
          value: 'Active Laceration',
          numericPercent: 82,
          referenceRange: 'Hemostasis achieved',
          status: 'high',
          explanation: 'Direct pressure + elevation required immediately.',
        },
      ],
      tacticalResources: [
        {
          name: 'Elevated Flyover Ramp — Sector 4 Service Lane',
          type: 'shelter',
          distance: '220 m North',
          eta: '3 min walk/carry',
          status: 'clear',
          note: 'Dry elevated concrete deck above flood line; visible landmark for rescue.',
        },
        {
          name: 'Apex Trauma & Ortho Center (Via Bypass)',
          type: 'hospital',
          distance: '5.8 km',
          eta: '16 min (via East Bypass)',
          status: 'clear',
          note: 'Main NH-16 underpass is BLOCKED; responders routed via East Service Bypass.',
        },
        {
          name: 'NH-16 Main Underpass Route',
          type: 'responder',
          distance: '0.0 km',
          eta: 'BLOCKED',
          status: 'blocked',
          note: '2.5 ft waterlogging + vehicle pileup; ambulances cannot enter underpass.',
        },
      ],
      sbarHandoff: {
        situation:
          '28M conscious trauma patient with actively bleeding right shin laceration following 2-wheeler skid in 2.5 ft flooded NH-16 underpass.',
        background:
          'IMD Red Alert storm; dirty floodwater contamination; caller battery critically low (11%).',
        assessment:
          'Active extremity hemorrhage + hypothermia/shock risk + floodwater infection exposure; main highway blocked.',
        recommendation:
          'Dispatch 4x4/NDRF/EMS unit via East Service Bypass to Sector 4 Elevated Flyover Ramp; prepare hemostatic dressing, IV fluids, and Tetanus/antibiotic prophylaxis.',
        vitalsSummary: 'Conscious, shivering | Active right leg bleeding | High-ground extraction needed',
        allergiesOrRisks: 'Unknown allergies; dirty floodwater contamination; 11% comms battery.',
      },
      verificationTrail: [
        {
          claim: '2.5 ft floodwater + NH-16 underpass obstruction',
          sourceInput: 'Attached camera image HUD ("CAM-02 NH-16 UNDERPASS FLOOD | 2.5 FT")',
          confidence: 'verified',
        },
        {
          claim: 'Active right leg bleeding + 11% battery constraint',
          sourceInput: 'Voice SOS transcript + Camera HUD ("RIGHT LEG LACERATION | BAT 11%")',
          confidence: 'verified',
        },
        {
          claim: 'Floodwater infection & hypothermia escalation',
          sourceInput: 'Combined rain alert + shivering + open laceration clinical rule',
          confidence: 'inferred',
        },
      ],
      modeUsed: 'verified-demo',
      modelName: 'PulseBridge Verified Triage Engine',
      processedAt: now,
      latencyMs,
    };
  }

  if (payload.scenarioId === 'icu-lab-spike') {
    return {
      id: `plan-${Date.now()}`,
      title: 'Critical Hyperkalemia (K+ 6.3) Emergency Action Plan',
      severityLevel: 'critical',
      riskScore: 95,
      confidenceScore: 97,
      summaryHeadline:
        'LIFE-THREATENING POTASSIUM SPIKE (6.3 mEq/L) WITH PALPITATIONS — GO TO ER NOW',
      patientPlainLanguage:
        'Your mother’s blood Potassium is dangerously high at 6.3 mEq/L, and she is already feeling heart palpitations and muscle weakness. Two of her discharge medicines (Spironolactone and Losartan) raise potassium further in Stage 4 kidney disease (eGFR 24). Do NOT give tonight’s doses of Spironolactone, Losartan, or Metformin, avoid bananas/coconut water/juices, and go to the Emergency Room immediately for an ECG.',
      patientVoiceScript:
        'Critical lab alert. Potassium is dangerously high at 6.3 with heart palpitations and weakness. Do not take Spironolactone, Losartan, or Metformin right now. Avoid bananas, coconut water, and fruit juices. Go directly to the nearest emergency room for an immediate heart ECG and potassium-lowering treatment.',
      immediateSteps: [
        {
          id: 'lab-1',
          title: 'Proceed to Emergency Room Immediately for Stat 12-Lead ECG',
          detail:
            'K+ 6.3 mEq/L with palpitations & muscle weakness risks sudden cardiac arrhythmia and requires urgent IV Calcium Gluconate / Insulin-Dextrose review.',
          timeframe: 'NOW (Immediate)',
          critical: true,
          evidenceRef: 'Lab Image: "Serum Potassium 6.3 mEq/L CRITICAL HIGH" + Voice: "heart skipping beats"',
        },
        {
          id: 'lab-2',
          title: 'HOLD Spironolactone, Losartan & Metformin Until ER Review',
          detail:
            'Spironolactone + Losartan both retain potassium (synergistic hyperkalemia); Metformin is contraindicated at eGFR 24 mL/min.',
          timeframe: 'Immediately',
          critical: true,
          evidenceRef: 'Discharge Text: "Spironolactone 25mg, Losartan 50mg, Metformin 500mg" + eGFR 24',
        },
        {
          id: 'lab-3',
          title: 'Zero High-Potassium Foods/Drinks While En Route',
          detail:
            'Do NOT give coconut water, bananas, orange juice, ORS packets, or potassium salt substitutes.',
          timeframe: 'Until cleared',
          critical: false,
          evidenceRef: 'Standard hyperkalemia dietary safety protocol',
        },
      ],
      redFlags: [
        {
          symptom: 'Chest pain, dizziness, fainting, or sudden severe leg weakness',
          action: 'Call 108 / 112 ambulance immediately — do not wait in an OPD queue.',
          severity: 'immediate',
          evidenceRef: 'K+ 6.3 mEq/L cardiac conduction hazard',
        },
        {
          symptom: 'Severe nausea, vomiting, or rapid shallow breathing',
          action: 'Alert triage desk immediately for Metformin + eGFR 24 lactic acidosis screen.',
          severity: 'immediate',
          evidenceRef: 'Lab: "eGFR 24 mL/min" + Meds: "Metformin 500mg BD"',
        },
      ],
      medications: [
        {
          name: 'Spironolactone 25mg',
          dose: '1 tab',
          timing: 'morning',
          purpose: 'Potassium-sparing diuretic',
          warning: 'HOLD IMMEDIATELY — directly worsens K+ 6.3 hyperkalemia.',
          conflictWith: 'Losartan 50mg + CKD Stage 4',
        },
        {
          name: 'Losartan 50mg',
          dose: '1 tab',
          timing: 'morning',
          purpose: 'Blood pressure / kidney ARB',
          warning: 'HOLD IMMEDIATELY — dual RAAS potassium retention risk.',
          conflictWith: 'Spironolactone 25mg + K+ 6.3',
        },
        {
          name: 'Metformin 500mg',
          dose: '1 tab',
          timing: 'evening',
          purpose: 'Diabetes control',
          warning: 'CONTRAINDICATED at eGFR 24 (<30 mL/min) — ask doctor for safer alternative.',
          conflictWith: 'eGFR 24 mL/min',
        },
        {
          name: 'Atorvastatin 20mg',
          dose: '1 tab',
          timing: 'night',
          purpose: 'Cholesterol protection',
          warning: 'Confirm continuation with ER/nephrology team.',
        },
      ],
      labOrVitalAlerts: [
        {
          marker: 'Serum Potassium (K+)',
          value: '6.3 mEq/L',
          numericPercent: 94,
          referenceRange: '3.5 – 5.1 mEq/L',
          status: 'critical',
          explanation: 'Critical hyperkalemia — immediate cardiac rhythm (ECG) check needed.',
        },
        {
          marker: 'Serum Creatinine / eGFR',
          value: '2.8 mg/dL (eGFR 24)',
          numericPercent: 84,
          referenceRange: 'Cr 0.7–1.3 | eGFR > 60',
          status: 'critical',
          explanation: 'Severe renal impairment (Stage 4); Metformin must be reviewed/stopped.',
        },
        {
          marker: 'Hemoglobin (Hb)',
          value: '9.1 g/dL',
          numericPercent: 42,
          referenceRange: '12.0 – 15.5 g/dL',
          status: 'low',
          explanation: 'Moderate anemia common in CKD Stage 4; explains fatigue.',
        },
        {
          marker: 'HbA1c',
          value: '9.4 %',
          numericPercent: 80,
          referenceRange: '< 5.7 %',
          status: 'high',
          explanation: 'Suboptimal glycemic control; needs renal-safe diabetes regimen.',
        },
      ],
      tacticalResources: [
        {
          name: 'Metro Cardiac & Renal Emergency Department',
          type: 'hospital',
          distance: '6.0 km',
          eta: '15 min',
          status: 'clear',
          note: 'Go straight to Red/Yellow Triage Desk with lab sheet & ECG request.',
        },
        {
          name: 'On-Call Nephrology / Discharge Helpline',
          type: 'responder',
          distance: 'Tele-triage',
          eta: 'Immediate',
          status: 'clear',
          note: 'Transmit SBAR Handoff Card before arrival.',
        },
      ],
      sbarHandoff: {
        situation:
          'Post-discharge CKD Stage 4 / T2DM patient presenting with critical hyperkalemia (K+ 6.3 mEq/L), palpitations, and muscle weakness.',
        background:
          'Discharged yesterday on Spironolactone 25mg OD, Losartan 50mg OD, Metformin 500mg BD, Atorvastatin 20mg HS. Labs show Cr 2.8 mg/dL, eGFR 24, Hb 9.1 g/dL, HbA1c 9.4%.',
        assessment:
          'Symptomatic critical hyperkalemia exacerbated by dual RAAS/MRA therapy, plus Metformin contraindication at eGFR 24.',
        recommendation:
          'Immediate 12-lead ECG, cardiac monitoring, IV membrane stabilization/potassium shift protocol, repeat BMP/VBG, and nephrology medication reconciliation.',
        vitalsSummary: 'Symptomatic palpitations & weakness | K+ 6.3 mEq/L | eGFR 24',
        allergiesOrRisks: 'Hyperkalemic arrhythmia risk; Metformin lactic acidosis risk at eGFR <30.',
      },
      verificationTrail: [
        {
          claim: 'Critical Potassium 6.3 mEq/L & Creatinine 2.8 / eGFR 24',
          sourceInput: 'Attached lab report PNG rows 1–3',
          confidence: 'verified',
        },
        {
          claim: 'Dual potassium-raising regimen (Spironolactone + Losartan) + Metformin conflict',
          sourceInput: 'Discharge note meds list cross-checked against eGFR 24 & K+ 6.3',
          confidence: 'verified',
        },
        {
          claim: 'Palpitations indicate potential cardiac conduction irritability',
          sourceInput: 'Voice transcript ("heart feels like it is skipping beats") + K+ 6.3',
          confidence: 'verified',
        },
      ],
      modeUsed: 'verified-demo',
      modelName: 'PulseBridge Verified Triage Engine',
      processedAt: now,
      latencyMs,
    };
  }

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
