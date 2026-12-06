import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import App from '../App';

describe('PulseBridge AI Accessibility & Interactive Workflow', () => {
  it('renders accessible skip link, main landmark, and initial scenario', async () => {
    render(<App />);

    const skipLink = screen.getByRole('link', { name: /skip to main workspace/i });
    expect(skipLink).toHaveAttribute('href', '#main-content');
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main-content');
    expect(screen.getByRole('heading', { level: 1, name: /pulsebridge/i })).toBeInTheDocument();
    expect(screen.getByText(/Acute Kidney & Hypotension Guardrail Plan/i)).toBeInTheDocument();

    // Wait for async QR generation effect to settle cleanly
    await waitFor(() => expect(screen.getByRole('tab', { name: /Actions & Vitals/i })).toBeInTheDocument());
  });

  it('switches scenarios and updates command center output', async () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /Highway Bike Skid in Flash Flood/i }));

    await waitFor(
      () => {
        expect(screen.getByText(/Trauma Bleeding \+ Flood Evacuation Protocol/i)).toBeInTheDocument();
      },
      { timeout: 3000 }
    );
  });

  it('navigates all accessible output tabs (Meds, Audit, SBAR + QR)', async () => {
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
  });

  it('toggles context modifier chips and clears/resets intake cleanly', async () => {
    render(<App />);

    const chip = screen.getByRole('button', { name: /Low Phone Battery/i });
    expect(chip).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(chip);
    expect(chip).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(screen.getByRole('button', { name: /^Clear$/i }));
    expect(
      screen.getByText(/Select a Real-World Chaos Scenario or Enter Your Own/i)
    ).toBeInTheDocument();
  });

  it('opens and closes Gemini API key modal and Architecture modal with Escape key', async () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /Connect Gemini Key/i }));
    const keyDialog = screen.getByRole('dialog', { name: /Gemini API Settings/i });
    expect(keyDialog).toBeInTheDocument();
    fireEvent.keyDown(keyDialog, { key: 'Escape' });
    expect(screen.queryByRole('dialog', { name: /Gemini API Settings/i })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Architecture/i }));
    const archDialog = screen.getByRole('dialog', { name: /System Architecture/i });
    expect(archDialog).toBeInTheDocument();
    fireEvent.keyDown(archDialog, { key: 'Escape' });
    expect(screen.queryByRole('dialog', { name: /System Architecture/i })).not.toBeInTheDocument();
  });
});
