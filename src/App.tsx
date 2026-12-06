import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { CHAOS_SCENARIOS, buildVerifiedDemoPlan } from './data/scenarios';
import { analyzeMessyInputs, GeminiModelChoice } from './services/geminiService';
import { ChaosScenario, MessyInputPayload, TriageActionPlan } from './types/triage';
import { createSampleImageAttachment } from './utils/sampleImages';
import { HeaderBar } from './components/HeaderBar';
import { MultimodalIntake } from './components/MultimodalIntake';
import { ActionCommandCenter } from './components/ActionCommandCenter';

const ApiKeyModal = lazy(() =>
  import('./components/Modals').then((m) => ({ default: m.ApiKeyModal }))
);
const ArchitectureModal = lazy(() =>
  import('./components/Modals').then((m) => ({ default: m.ArchitectureModal }))
);

const STORAGE_KEY = 'pulsebridge_gemini_key';
const STORAGE_MODEL = 'pulsebridge_gemini_model';

const EMPTY_PAYLOAD: MessyInputPayload = {
  rawText: '',
  voiceTranscript: '',
  language: 'Auto-Detect',
  contextTags: [],
  images: [],
  locationHint: '',
};

const PIPELINE_STAGES = [
  'Parsing multimodal voice, image & text signals...',
  'Cross-checking drug interactions & clinical red flags...',
  'Grounding claims to exact input evidence trail...',
  'Compiling plain-language audio script & SBAR QR card...',
];

function buildScenarioPayload(scenario: ChaosScenario): MessyInputPayload {
  return {
    ...scenario.payload,
    images: [createSampleImageAttachment(scenario.sampleImageType)],
  };
}

/** Main PulseBridge AI workspace coordinating multimodal intake and verified triage output. */
export function App() {
  const [apiKey, setApiKey] = useState<string>(() => {
    const stored = localStorage.getItem(STORAGE_KEY) || '';
    const envKey = (import.meta.env.VITE_GEMINI_API_KEY as string | undefined) || '';
    return stored || envKey;
  });

  const [model, setModel] = useState<GeminiModelChoice>(() => {
    const saved = localStorage.getItem(STORAGE_MODEL);
    if (saved === 'gemini-3.8-flash' || saved === 'gemini-3.1-flash-lite') {
      return saved;
    }
    return 'gemini-3.5-flash-lite';
  });

  const [selectedScenarioId, setSelectedScenarioId] = useState<string>(CHAOS_SCENARIOS[0].id);
  const [payload, setPayload] = useState<MessyInputPayload>(() =>
    buildScenarioPayload(CHAOS_SCENARIOS[0])
  );
  const [plan, setPlan] = useState<TriageActionPlan | null>(() =>
    buildVerifiedDemoPlan({ ...CHAOS_SCENARIOS[0].payload, images: [] }, 420)
  );
  const [isProcessing, setIsProcessing] = useState(false);
  const [stageIndex, setStageIndex] = useState(0);
  const [fallbackNotice, setFallbackNotice] = useState<string | null>(null);
  const [keyModalOpen, setKeyModalOpen] = useState(false);
  const [archModalOpen, setArchModalOpen] = useState(false);

  useEffect(() => {
    if (!isProcessing) {
      setStageIndex(0);
      return;
    }
    const timer = window.setInterval(() => {
      setStageIndex((prev) => (prev + 1) % PIPELINE_STAGES.length);
    }, 550);
    return () => window.clearInterval(timer);
  }, [isProcessing]);

  const runAnalysis = useCallback(async (nextPayload: MessyInputPayload) => {
    setIsProcessing(true);
    setFallbackNotice(null);
    const result = await analyzeMessyInputs(nextPayload, apiKey, model);
    setPlan(result.plan);
    setFallbackNotice(result.fallbackReason || null);
    setIsProcessing(false);
  }, [apiKey, model]);

  const handleSelectScenario = useCallback((scenario: ChaosScenario) => {
    setSelectedScenarioId(scenario.id);
    const nextPayload = buildScenarioPayload(scenario);
    setPayload(nextPayload);
    void runAnalysis(nextPayload);
  }, [runAnalysis]);

  const handleReset = useCallback(() => {
    setSelectedScenarioId('');
    setPayload(EMPTY_PAYLOAD);
    setPlan(null);
    setFallbackNotice(null);
  }, []);

  const handleSaveSettings = useCallback((nextKey: string, nextModel: GeminiModelChoice) => {
    setApiKey(nextKey);
    setModel(nextModel);
    if (nextKey) {
      localStorage.setItem(STORAGE_KEY, nextKey);
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
    localStorage.setItem(STORAGE_MODEL, nextModel);
  }, []);

  const handleOpenKeyModal = useCallback(() => setKeyModalOpen(true), []);
  const handleOpenArchModal = useCallback(() => setArchModalOpen(true), []);
  const handlePrint = useCallback(() => window.print(), []);

  return (
    <div className="bg-grid-pattern" style={{ minHeight: '100vh' }}>
      <a href="#main-content" className="skip-link">
        Skip to main workspace
      </a>
      <div className="app-shell">
        <HeaderBar
          hasApiKey={Boolean(apiKey.trim())}
          model={model}
          onOpenKeyModal={handleOpenKeyModal}
          onOpenArchModal={handleOpenArchModal}
          onPrint={handlePrint}
        />

        <section className="no-print" aria-label="One-Click Demo Scenarios">
          <div className="section-label" style={{ marginBottom: 9 }}>
            <span>One-Click Real-World Chaos Scenarios (Instant Multimodal Demo)</span>
            <span style={{ color: 'var(--cyan)' }}>Click any card to load voice + photo + notes</span>
          </div>
          <div className="scenario-strip">
            {CHAOS_SCENARIOS.map((sc) => {
              const active = selectedScenarioId === sc.id;
              return (
                <button
                  key={sc.id}
                  type="button"
                  aria-pressed={active}
                  className={`scenario-card ${active ? 'active' : ''}`}
                  onClick={() => handleSelectScenario(sc)}
                >
                  <span className="scenario-badge" style={{ color: sc.accentColor }}>
                    {sc.badge}
                  </span>
                  <h3 className="scenario-title">{sc.title}</h3>
                  <p className="scenario-sub">{sc.subtitle}</p>
                </button>
              );
            })}
          </div>
        </section>

        <main id="main-content" tabIndex={-1} className="workspace-grid">
          <MultimodalIntake
            payload={payload}
            isProcessing={isProcessing}
            pipelineStage={PIPELINE_STAGES[stageIndex]}
            onChange={(next) => {
              if (!next.scenarioId) setSelectedScenarioId('');
              setPayload(next);
            }}
            onAnalyze={() => void runAnalysis(payload)}
            onReset={handleReset}
          />

          <ActionCommandCenter plan={plan} fallbackNotice={fallbackNotice} />
        </main>

        <footer className="disclaimer-footer no-print">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <AlertCircle size={15} color="var(--amber)" aria-hidden="true" />
            <span>
              <strong>Safety Notice:</strong> PulseBridge AI structures chaotic inputs for triage &amp; caregiver clarity. It is not a substitute for licensed medical diagnosis — always call local emergency services (<strong>112 / 108 / 911</strong>) in life-threatening emergencies.
            </span>
          </div>
          <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
            Built for PromptWars × Hoollow 1.0
          </span>
        </footer>
      </div>

      <Suspense fallback={null}>
        {keyModalOpen && (
          <ApiKeyModal
            isOpen={keyModalOpen}
            apiKey={apiKey}
            model={model}
            onSave={handleSaveSettings}
            onClose={() => setKeyModalOpen(false)}
          />
        )}
        {archModalOpen && (
          <ArchitectureModal
            isOpen={archModalOpen}
            onClose={() => setArchModalOpen(false)}
          />
        )}
      </Suspense>
    </div>
  );
}

export default App;
