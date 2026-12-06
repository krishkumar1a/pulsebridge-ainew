import { describe, it, expect, vi, afterEach } from 'vitest';
import { analyzeMessyInputs, testGeminiConnection } from '../services/geminiService';
import { CHAOS_SCENARIOS } from '../data/scenarios';

describe('geminiService', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('uses verified demo engine when no API key is provided', async () => {
    const scenario = CHAOS_SCENARIOS[0];
    const result = await analyzeMessyInputs({ ...scenario.payload, images: [] }, '');

    expect(result.plan.modeUsed).toBe('verified-demo');
    expect(result.fallbackReason).toBeUndefined();
    expect(result.plan.immediateSteps.length).toBeGreaterThan(0);
  });

  it('parses structured JSON and sends multimodal image inlineData cleanly', async () => {
    const mockJson = {
      title: 'Live Gemini Emergency Plan',
      severityLevel: 'urgent',
      riskScore: 79,
      confidenceScore: 93,
      summaryHeadline: 'URGENT TRIAGE VERIFIED',
      patientPlainLanguage: 'Keep patient seated and hydrate carefully.',
      patientVoiceScript: 'Keep patient seated and hydrate carefully.',
      immediateSteps: [
        {
          id: 's1',
          title: 'Monitor pulse',
          detail: 'Check radial pulse every 5 minutes.',
          timeframe: '0-5 min',
          critical: true,
          timerSeconds: 300,
          evidenceRef: 'Text input',
        },
      ],
      redFlags: [],
      medications: [],
      labOrVitalAlerts: [],
      tacticalResources: [],
      sbarHandoff: {
        situation: 'Test S',
        background: 'Test B',
        assessment: 'Test A',
        recommendation: 'Test R',
        vitalsSummary: 'HR 98',
        allergiesOrRisks: 'None',
      },
      verificationTrail: [
        { claim: 'Pulse check', sourceInput: 'Text input', confidence: 'verified' },
      ],
    };

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        candidates: [
          {
            content: {
              parts: [{ text: '```json\n' + JSON.stringify(mockJson) + '\n```' }],
            },
          },
        ],
      }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const result = await analyzeMessyInputs(
      {
        ...CHAOS_SCENARIOS[0].payload,
        images: [
          {
            id: 'img-1',
            name: 'rx.png',
            mimeType: 'image/png',
            base64Data: 'AAAA',
            previewUrl: 'data:image/png;base64,AAAA',
            sizeLabel: '1 KB',
          },
        ],
      },
      'AIzaFakeTestKey',
      'gemini-3.5-flash-lite'
    );

    expect(result.plan.modeUsed).toBe('gemini-live');
    expect(result.plan.title).toBe('Live Gemini Emergency Plan');
    expect(result.plan.riskScore).toBe(79);
    const bodyArg = JSON.parse((fetchMock.mock.calls[0][1] as RequestInit).body as string);
    expect(bodyArg.contents[0].parts).toHaveLength(2);
    expect(bodyArg.contents[0].parts[1].inlineData.data).toBe('AAAA');
  });

  it('cascades on 503 and discovers Flash model via /v1beta/models on 404s', async () => {
    const mockJson = {
      title: 'Discovered Model Plan',
      severityLevel: 'moderate',
      riskScore: 55,
      confidenceScore: 88,
      summaryHeadline: 'DISCOVERY VERIFIED',
      patientPlainLanguage: 'Monitor symptoms closely.',
      patientVoiceScript: 'Monitor symptoms closely.',
      immediateSteps: [],
      redFlags: [],
      medications: [],
      labOrVitalAlerts: [],
      tacticalResources: [],
      sbarHandoff: {
        situation: 'S',
        background: 'B',
        assessment: 'A',
        recommendation: 'R',
        vitalsSummary: 'V',
        allergiesOrRisks: 'None',
      },
      verificationTrail: [],
    };

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ ok: false, status: 503, text: async () => 'Busy' })
      .mockResolvedValueOnce({ ok: false, status: 404, text: async () => 'Not found' })
      .mockResolvedValueOnce({ ok: false, status: 404, text: async () => 'Not found' })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          models: [
            {
              name: 'models/gemini-4.0-flash-preview',
              supportedGenerationMethods: ['generateContent'],
            },
          ],
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          candidates: [{ content: { parts: [{ text: JSON.stringify(mockJson) }] } }],
        }),
      });

    vi.stubGlobal('fetch', fetchMock);

    const result = await analyzeMessyInputs(
      { ...CHAOS_SCENARIOS[0].payload, images: [] },
      'AIzaFakeTestKey',
      'gemini-3.5-flash-lite'
    );

    expect(result.plan.modeUsed).toBe('gemini-live');
    expect(result.plan.modelName).toBe('gemini-4.0-flash-preview');
  });

  it('falls back gracefully to verified-demo on persistent API failure', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 400,
        text: async () => 'Bad Request',
      })
    );

    const result = await analyzeMessyInputs(
      { ...CHAOS_SCENARIOS[1].payload, images: [] },
      'AIzaFakeTestKey'
    );

    expect(result.plan.modeUsed).toBe('verified-demo');
    expect(result.fallbackReason).toContain('HTTP 400');
  });

  it('reports connection status accurately in testGeminiConnection', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true }));
    const res = await testGeminiConnection('AIzaTest', 'gemini-3.5-flash-lite');
    expect(res.ok).toBe(true);
    expect(res.message).toContain('Connected cleanly');

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: false, status: 401, text: async () => 'Invalid key' })
    );
    const bad = await testGeminiConnection('BadKey', 'gemini-3.5-flash-lite');
    expect(bad.ok).toBe(false);
    expect(bad.message).toContain('HTTP 401');
  });
});
