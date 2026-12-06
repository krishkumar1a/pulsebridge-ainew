import '@testing-library/jest-dom/vitest';

// Mock canvas 2D context for jsdom tests
Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
  value: () => ({
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    font: '',
    clearRect: () => undefined,
    fillRect: () => undefined,
    strokeRect: () => undefined,
    fillText: () => undefined,
    beginPath: () => undefined,
    moveTo: () => undefined,
    lineTo: () => undefined,
    closePath: () => undefined,
    arc: () => undefined,
    fill: () => undefined,
    stroke: () => undefined,
    save: () => undefined,
    restore: () => undefined,
    translate: () => undefined,
    rotate: () => undefined,
    createLinearGradient: () => ({
      addColorStop: () => undefined,
    }),
  }),
});

Object.defineProperty(HTMLCanvasElement.prototype, 'toDataURL', {
  value: () => 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
});

if (!window.requestAnimationFrame) {
  window.requestAnimationFrame = () => 1;
}
if (!window.cancelAnimationFrame) {
  window.cancelAnimationFrame = () => undefined;
}
