import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import App from '../App';

describe('PulseBridge AI Accessibility & Interactive Workflow', () => {
  it('renders accessible skip link, main landmark, and initial scenario', () => {
    render(<App />);

    const skipLink = screen.getByRole('link', { name: /skip to main workspace/i });
    expect(skipLink).toHaveAttribute('href', '#main-content');

    expect(screen.getByRole('main')).toHaveAttribute('id', 'main-content');
    expect(screen.getByRole('heading', { level: 1, name: /pulsebridge/i })).toBeInTheDocument();
    expect(screen.getByText(/Acute Kidney & Hypotension Guardrail Plan/i)).toBeInTheDocument();
  });

  it('switches scenarios and updates command center output', async () => {
    render(<App />);

    const floodBtn = screen.getByRole('button', {
      name: /Highway Bike Skid in Flash Flood/i,
    });
    fireEvent.click(floodBtn);

    await waitFor(
      () => {
        expect(
          screen.getByText(/Trauma Bleeding \+ Flood Evacuation Protocol/i)
        ).toBeInTheDocument();
      },
      { timeout: 3000 }
    );
  });

  it('navigates accessible output tabs and renders SBAR handoff', () => {
    render(<App />);

    const sbarTab = screen.getByRole('tab', { name: /SBAR \+ QR Card/i });
    fireEvent.click(sbarTab);

    expect(sbarTab).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel')).toBeInTheDocument();
    expect(screen.getByText(/S — SITUATION/i)).toBeInTheDocument();
  });

  it('opens and closes Gemini API key modal with Escape key', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /Connect Gemini Key/i }));
    const dialog = screen.getByRole('dialog', { name: /Gemini API Settings/i });
    expect(dialog).toBeInTheDocument();

    fireEvent.keyDown(dialog, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
