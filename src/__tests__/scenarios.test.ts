import { describe, it, expect } from 'vitest';
import { CHAOS_SCENARIOS, buildVerifiedDemoPlan } from '../data/scenarios';
import { createSampleImageAttachment } from '../utils/sampleImages';

describe('CHAOS_SCENARIOS & buildVerifiedDemoPlan', () => {
  it('provides 3 distinct societal-benefit chaos scenarios', () => {
    expect(CHAOS_SCENARIOS).toHaveLength(3);
    const ids = CHAOS_SCENARIOS.map((s) => s.id);
    expect(new Set(ids).size).toBe(3);
  });

  it('flags dangerous NSAID + ACEi + Metformin interaction for elder-polypharmacy', () => {
    const scenario = CHAOS_SCENARIOS[0];
    const plan = buildVerifiedDemoPlan({ ...scenario.payload, images: [] });

    expect(plan.severityLevel).toBe('critical');
    expect(plan.riskScore).toBeGreaterThanOrEqual(85);
    expect(plan.medications.some((m) => m.name.includes('Ibuprofen') && m.warning)).toBe(true);
    expect(plan.verificationTrail.length).toBeGreaterThanOrEqual(2);
    expect(plan.sbarHandoff.situation).toContain('92/58');
  });

  it('produces trauma bleeding and flood evacuation plan for flash-flood-sos', () => {
    const scenario = CHAOS_SCENARIOS[1];
    const plan = buildVerifiedDemoPlan({ ...scenario.payload, images: [] });

    expect(plan.severityLevel).toBe('critical');
    expect(plan.immediateSteps.some((s) => s.timerSeconds === 600)).toBe(true);
    expect(plan.tacticalResources.some((r) => r.status === 'blocked')).toBe(true);
  });

  it('detects critical hyperkalemia (K+ 6.3) in icu-lab-spike', () => {
    const scenario = CHAOS_SCENARIOS[2];
    const plan = buildVerifiedDemoPlan({ ...scenario.payload, images: [] });

    expect(plan.riskScore).toBeGreaterThanOrEqual(90);
    expect(plan.labOrVitalAlerts.some((l) => l.status === 'critical')).toBe(true);
    expect(plan.sbarHandoff.recommendation).toContain('ECG');
  });

  it('generates structured fallback triage for arbitrary messy custom input', () => {
    const plan = buildVerifiedDemoPlan({
      rawText: 'Patient fell in flooded street and is bleeding heavily from arm',
      voiceTranscript: 'Please help, heavy rain and chest pain',
      language: 'English',
      contextTags: ['heavy_rain_flood', 'low_battery'],
      images: [],
      locationHint: 'Sector 4',
    });

    expect(plan.severityLevel).toBe('urgent');
    expect(plan.immediateSteps.length).toBeGreaterThanOrEqual(3);
    expect(plan.verificationTrail.length).toBeGreaterThanOrEqual(1);
  });

  it('creates synthetic canvas image attachments for each scenario type', () => {
    const rx = createSampleImageAttachment('prescription');
    const flood = createSampleImageAttachment('flood_accident');
    const lab = createSampleImageAttachment('lab_report');

    expect(rx.name).toBe('handwritten_opd_rx.png');
    expect(flood.name).toBe('nh16_flood_hazard.png');
    expect(lab.name).toBe('urgent_lab_panel.png');
    expect(rx.base64Data.length).toBeGreaterThan(10);
  });
});
