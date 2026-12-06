import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import App from '../App';

describe('PulseBridge AI Accessibility & Interactive Workflow', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('renders accessible skip link, main landmark, and initial scenario', async () => {
    render(<App />);

    const skipLink = screen.getByRole('link', { name: /skip to main workspace/i });
    expect(skipLink).toHaveAttribute('href', '#main-content');
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main-content');
    expect(screen.getByRole('heading', { level: 1, name: /pulsebridge/i })).toBeInTheDocument();
    expect(screen.getByText(/Acute Kidney & Hypotension Guardrail Plan/i)).toBeInTheDocument();

    // Let QR generation settle cleanly
    await waitFor(() => expect(screen.getByRole('tab', { name: /Actions & Vitals/i })).toBeInTheDocument());
  });

  it('switches scenarios, checks action step, and starts/dismisses clinical timer', async () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /Highway Bike Skid in Flash Flood/i }));

    await waitFor(
      () => {
        expect(screen.getByText(/Trauma Bleeding \+ Flood Evacuation Protocol/i)).toBeInTheDocument();
      },
      { timeout: 3000 }
    );

    const firstCheckbox = screen.getByRole('checkbox', { name: /Mark step 1 complete/i });
    fireEvent.click(firstCheckbox);
    expect(firstCheckbox).toBeChecked();

    fireEvent.click(screen.getByRole('button', { name: /Start Timer/i }));
    expect(screen.getByText(/ACTIVE CLINICAL TIMER/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Dismiss/i }));
    expect(screen.queryByText(/ACTIVE CLINICAL TIMER/i)).not.toBeInTheDocument();
  });

  it('navigates all accessible output tabs and copies SBAR summary', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });

    render(<App />);

    fireEvent.click(screen.getByRole('tab', { name: /Meds & Routes/i }));
    expect(screen.getByText(/Medication Schedule & Drug-Interaction Guardrails/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Evidence Audit/i }));
    expect(screen.getByText(/Anti-Hallucination Source Attribution Trail/i)).toBeInTheDocument();

    const sbarTab = screen.getByRole('tab', { name: /SBAR \+ QR Card/i });
    fireEvent.click(sbarTab);
    expect(sbarTab).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel')).toBeInTheDocument();
    expect(screen.getByText(/S — SITUATION/i)).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByRole('img', { name: /Scannable SBAR Emergency QR Code/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Copy SBAR Text/i }));
    await waitFor(() => {
      expect(writeText).toHaveBeenCalledTimes(1);
    });
  });

  it('edits inputs, toggles context chips, and submits custom analysis', async () => {
    render(<App />);

    const chip = screen.getByRole('button', { name: /Low Phone Battery/i });
    expect(chip).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(chip);
    expect(chip).toHaveAttribute('aria-pressed', 'true');

    const locationInput = screen.getByLabelText(/Location \/ Transit \/ Facility Context/i);
    fireEvent.change(locationInput, { target: { value: 'Sector 4 Flyover' } });
    expect(locationInput).toHaveValue('Sector 4 Flyover');

    fireEvent.click(screen.getByRole('button', { name: /Clear text/i }));
    const notesInput = screen.getByLabelText(/Unstructured notes, vitals, weather, or medical history/i);
    fireEvent.change(notesInput, { target: { value: 'Chest pain and heavy rain flood' } });

    fireEvent.click(screen.getByRole('button', { name: /Convert Chaos → Verified Action Plan/i }));
    await waitFor(
      () => {
        expect(screen.getByText(/Custom Multimodal Intent-to-Action Plan/i)).toBeInTheDocument();
      },
      { timeout: 3000 }
    );

    fireEvent.click(screen.getByRole('button', { name: /^Clear$/i }));
    expect(
      screen.getByText(/Select a Real-World Chaos Scenario or Enter Your Own/i)
    ).toBeInTheDocument();
  });

  it('saves Gemini API key, tests connection, and closes modals with Escape', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true }));
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /Connect Gemini Key/i }));
    const keyDialog = await screen.findByRole('dialog', { name: /Gemini API Settings/i });
    expect(keyDialog).toBeInTheDocument();

    const keyInput = screen.getByLabelText(/Gemini API Key/i);
    fireEvent.change(keyInput, { target: { value: 'AIzaTestKey123' } });

    fireEvent.click(screen.getByRole('button', { name: /Test Connection/i }));
    await waitFor(() => {
      expect(screen.getByText(/Connected cleanly/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Save Settings/i }));
    expect(screen.queryByRole('dialog', { name: /Gemini API Settings/i })).not.toBeInTheDocument();
    expect(localStorage.getItem('pulsebridge_gemini_key')).toBe('AIzaTestKey123');

    fireEvent.click(screen.getByRole('button', { name: /Architecture/i }));
    const archDialog = await screen.findByRole('dialog', { name: /System Architecture/i });
    expect(archDialog).toBeInTheDocument();
    fireEvent.keyDown(archDialog, { key: 'Escape' });
    expect(screen.queryByRole('dialog', { name: /System Architecture/i })).not.toBeInTheDocument();
  });
});
