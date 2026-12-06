export type SeverityLevel = 'critical' | 'urgent' | 'moderate' | 'stable';

export type ContextTag =
  | 'elderly_patient'
  | 'pediatric'
  | 'low_battery'
  | 'heavy_rain_flood'
  | 'traffic_gridlock'
  | 'rural_clinic'
  | 'language_barrier'
  | 'no_medical_history';

export interface AttachedImage {
  id: string;
  name: string;
  mimeType: string;
  base64Data: string; // raw base64 without data: prefix
  previewUrl: string; // data URL or object URL
  sizeLabel: string;
}

export interface MessyInputPayload {
  rawText: string;
  voiceTranscript: string;
  language: 'English' | 'Hindi / Hinglish' | 'Bengali / Mixed' | 'Spanish' | 'Auto-Detect';
  contextTags: ContextTag[];
  images: AttachedImage[];
  locationHint: string;
  scenarioId?: string;
}

export interface ActionStep {
  id: string;
  title: string;
  detail: string;
  timeframe: string;
  critical: boolean;
  timerSeconds?: number;
  evidenceRef: string;
}

export interface RedFlagWarning {
  symptom: string;
  action: string;
  severity: 'immediate' | 'watch';
  evidenceRef: string;
}

export interface MedicationScheduleItem {
  name: string;
  dose: string;
  timing: 'morning' | 'afternoon' | 'evening' | 'night' | 'as_needed';
  purpose: string;
  warning?: string;
  conflictWith?: string;
}

export interface LabOrVitalMetric {
  marker: string;
  value: string;
  numericPercent: number; // 0-100 gauge fill
  referenceRange: string;
  status: 'critical' | 'high' | 'low' | 'normal';
  explanation: string;
}

export interface TacticalResource {
  name: string;
  type: 'hospital' | 'shelter' | 'pharmacy' | 'responder';
  distance: string;
  eta: string;
  status: 'clear' | 'caution' | 'blocked';
  note: string;
}

export interface VerificationEvidence {
  claim: string;
  sourceInput: string;
  confidence: 'verified' | 'inferred' | 'needs_check';
}

export interface SbarHandoff {
  situation: string;
  background: string;
  assessment: string;
  recommendation: string;
  vitalsSummary: string;
  allergiesOrRisks: string;
}

export interface TriageActionPlan {
  id: string;
  title: string;
  severityLevel: SeverityLevel;
  riskScore: number; // 0-100
  confidenceScore: number; // 0-100
  summaryHeadline: string;
  patientPlainLanguage: string;
  patientVoiceScript: string;
  immediateSteps: ActionStep[];
  redFlags: RedFlagWarning[];
  medications: MedicationScheduleItem[];
  labOrVitalAlerts: LabOrVitalMetric[];
  tacticalResources: TacticalResource[];
  sbarHandoff: SbarHandoff;
  verificationTrail: VerificationEvidence[];
  modeUsed: 'gemini-live' | 'verified-demo';
  modelName: string;
  processedAt: string;
  latencyMs: number;
}

export interface ChaosScenario {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  accentColor: string;
  payload: Omit<MessyInputPayload, 'images'>;
  sampleImageType: 'prescription' | 'flood_accident' | 'lab_report';
}
