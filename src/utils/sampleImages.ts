import { AttachedImage } from '../types/triage';

/**
 * Generates realistic, high-contrast synthetic PNG attachments on an HTML5 canvas
 * so one-click demo scenarios include real visual artifacts that both judges
 * and Gemini Vision can inspect directly.
 */
export function createSampleImageAttachment(
  type: 'prescription' | 'flood_accident' | 'lab_report'
): AttachedImage {
  const canvas = document.createElement('canvas');
  canvas.width = 720;
  canvas.height = 480;
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    return {
      id: `sample-${type}`,
      name: `${type}.png`,
      mimeType: 'image/png',
      base64Data: '',
      previewUrl: '',
      sizeLabel: '12 KB',
    };
  }

  if (type === 'prescription') {
    // Paper texture background
    ctx.fillStyle = '#f5f1e6';
    ctx.fillRect(0, 0, 720, 480);

    // Subtle clinic header
    ctx.fillStyle = '#1e3a5f';
    ctx.fillRect(0, 0, 720, 76);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('SHANTI COMMUNITY CLINIC — OPD SLIP', 28, 36);
    ctx.font = '14px monospace';
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText('Patient: Ramesh K. (72/M)   Date: 06/12/26   BP: 92/58 mmHg', 28, 60);

    // Rx symbol
    ctx.fillStyle = '#0f172a';
    ctx.font = 'italic bold 42px serif';
    ctx.fillText('Rx', 32, 134);

    // Simulated messy handwritten lines
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(28, 152);
    ctx.lineTo(690, 152);
    ctx.stroke();

    const lines = [
      '1. Tab. Lisinopril 10mg  — 1-0-0 (Morning)  [BP]',
      '2. Tab. Metformin 500mg  — 1-0-1 (After meals)',
      '3. Tab. Ibuprofen 400mg  — SOS knee pain (took 3x today!)',
      '4. Tab. Aspirin 75mg     — 0-0-1 (Night)',
      '   c/o: chakkkar / dizziness on standing, dark urine?',
    ];

    ctx.fillStyle = '#1e293b';
    ctx.font = 'italic 22px Georgia, serif';
    lines.forEach((line, i) => {
      ctx.save();
      ctx.translate(42, 200 + i * 50);
      ctx.rotate((i % 2 === 0 ? -0.4 : 0.3) * (Math.PI / 180));
      ctx.fillText(line, 0, 0);
      ctx.restore();
    });

    // Red coffee/water smudge & urgent stamp
    ctx.fillStyle = 'rgba(180, 83, 9, 0.12)';
    ctx.beginPath();
    ctx.arc(610, 390, 62, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 3;
    ctx.strokeRect(475, 96, 210, 44);
    ctx.fillStyle = '#dc2626';
    ctx.font = 'bold 16px monospace';
    ctx.fillText('REFILL / REVIEW', 498, 124);
  } else if (type === 'flood_accident') {
    // Stormy night highway scene
    const grad = ctx.createLinearGradient(0, 0, 0, 480);
    grad.addColorStop(0, '#0f172a');
    grad.addColorStop(0.5, '#1e293b');
    grad.addColorStop(1, '#0b1322');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 720, 480);

    // Rain streaks
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 95; i++) {
      const x = (i * 47) % 720;
      const y = (i * 83) % 460;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 12, y + 28);
      ctx.stroke();
    }

    // Flooded road surface
    ctx.fillStyle = '#0c4a6e';
    ctx.fillRect(0, 300, 720, 180);
    ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
    for (let r = 0; r < 6; r++) {
      ctx.fillRect(30 + r * 110, 330 + (r % 3) * 35, 85, 4);
    }

    // Hazard sign & vehicle silhouette
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.moveTo(150, 175);
    ctx.lineTo(220, 295);
    ctx.lineTo(80, 295);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 54px sans-serif';
    ctx.fillText('!', 141, 276);

    // Camera HUD overlay
    ctx.fillStyle = 'rgba(239, 68, 68, 0.9)';
    ctx.fillRect(24, 24, 290, 36);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 15px monospace';
    ctx.fillText('CAM-02  NH-16 UNDERPASS FLOOD', 36, 47);

    ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
    ctx.fillRect(24, 405, 672, 52);
    ctx.fillStyle = '#fca5a5';
    ctx.font = '15px monospace';
    ctx.fillText('WATER LEVEL: ~2.5 FT | 2-WHEELER SKID | RIGHT LEG LACERATION | BAT 11%', 38, 436);
  } else {
    // Lab report sheet
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 720, 480);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 720, 68);
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('METRO DIAGNOSTICS — URGENT BIOCHEMISTRY PANEL', 24, 42);

    const rows = [
      ['TEST NAME', 'RESULT', 'REF RANGE', 'FLAG'],
      ['Serum Potassium (K+)', '6.3 mEq/L', '3.5 - 5.1', 'CRITICAL HIGH'],
      ['Serum Creatinine', '2.8 mg/dL', '0.7 - 1.3', 'HIGH'],
      ['eGFR', '24 mL/min', '> 60', 'LOW'],
      ['HbA1c', '9.4 %', '< 5.7', 'HIGH'],
      ['Hemoglobin', '9.1 g/dL', '12.0 - 15.5', 'LOW'],
    ];

    rows.forEach((row, idx) => {
      const y = 115 + idx * 54;
      if (idx === 0) {
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(24, y - 28, 672, 38);
      } else if (idx === 1) {
        ctx.fillStyle = '#fee2e2';
        ctx.fillRect(24, y - 28, 672, 42);
      }
      ctx.fillStyle = idx === 1 ? '#b91c1c' : '#0f172a';
      ctx.font = idx === 0 ? 'bold 14px monospace' : '16px monospace';
      ctx.fillText(row[0], 34, y);
      ctx.fillText(row[1], 300, y);
      ctx.fillText(row[2], 440, y);
      ctx.fillStyle =
        row[3].includes('CRITICAL') ? '#dc2626' : row[3] === 'HIGH' || row[3] === 'LOW' ? '#d97706' : '#0f172a';
      ctx.fillText(row[3], 565, y);
    });
  }

  const dataUrl = canvas.toDataURL('image/png');
  const base64Data = dataUrl.split(',')[1] || '';

  return {
    id: `sample-${type}-${Date.now()}`,
    name:
      type === 'prescription'
        ? 'handwritten_opd_rx.png'
        : type === 'flood_accident'
        ? 'nh16_flood_hazard.png'
        : 'urgent_lab_panel.png',
    mimeType: 'image/png',
    base64Data,
    previewUrl: dataUrl,
    sizeLabel: `${Math.max(18, Math.round((base64Data.length * 0.75) / 1024))} KB`,
  };
}
