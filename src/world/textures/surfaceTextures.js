import * as THREE from 'three';
import { canvasTexture as cvs, addNoise as noise } from './canvasTexture.js';

/** Wallpaper: faded stripes and a moth motif, tiled seamlessly, with water stains. */
const wall = () => cvs(512, 512, (x, w, h) => {
  x.fillStyle = '#8b857a'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? 'rgba(0,0,0,.05)' : 'rgba(255,255,255,.025)'; x.fillRect(i * 32, 0, 32, h); }
  const mot = (cx, cy) => {
    for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) {
      x.save(); x.translate(cx + ox, cy + oy);
      x.fillStyle = 'rgba(38,32,26,.26)';
      x.beginPath(); x.moveTo(0, -62); x.bezierCurveTo(30, -42, 34, -6, 12, 10); x.bezierCurveTo(30, 26, 20, 54, 0, 64); x.bezierCurveTo(-20, 54, -30, 26, -12, 10); x.bezierCurveTo(-34, -6, -30, -42, 0, -62); x.fill();
      for (const s of [-1, 1]) {
        x.beginPath(); x.moveTo(s * 12, 6); x.quadraticCurveTo(s * 58, -20, s * 50, -58); x.quadraticCurveTo(s * 34, -22, s * 12, 6); x.fill();
        x.beginPath(); x.arc(s * 40, 38, 4, 0, 7); x.fill();
      }
      x.fillStyle = 'rgba(18,14,10,.32)'; x.beginPath(); x.ellipse(0, -14, 7, 4, 0, 0, 7); x.fill();
      x.restore();
    }
  };
  mot(128, 128); mot(384, 384);
  for (let i = 0; i < 7; i++) {
    const gx = Math.random() * w, gy = Math.random() * h, r = 40 + Math.random() * 90;
    for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) {
      const g = x.createRadialGradient(gx + ox, gy + oy, 0, gx + ox, gy + oy, r);
      g.addColorStop(0, 'rgba(50,40,28,.12)'); g.addColorStop(1, 'rgba(50,40,28,0)');
      x.fillStyle = g; x.fillRect(gx + ox - r, gy + oy - r, r * 2, r * 2);
    }
  }
  noise(x, w, h, 16);
});

/** Floorboards with grain and dark seams. */
const floor = () => cvs(512, 512, (x, w, h) => {
  const n = 6, pw = w / n;
  for (let i = 0; i < n; i++) {
    const b = 66 + Math.random() * 30;
    x.fillStyle = `rgb(${b + 18 | 0},${b + 6 | 0},${b - 8 | 0})`; x.fillRect(i * pw, 0, pw, h);
    for (let k = 0; k < 36; k++) {
      x.strokeStyle = `rgba(30,20,12,${0.08 + Math.random() * 0.12})`; x.lineWidth = 0.6 + Math.random() * 1.3;
      x.beginPath(); const ox = i * pw + Math.random() * pw; x.moveTo(ox, 0);
      for (let y = 0; y <= h; y += 16) x.lineTo(ox + Math.sin(y * 0.02 + k) * 3 + Math.sin(y * 0.11 + i) * 1.2, y);
      x.stroke();
    }
    x.fillStyle = 'rgba(8,5,3,.9)'; x.fillRect(i * pw, 0, 2, h);
  }
  noise(x, w, h, 14);
});

const wood = () => cvs(256, 512, (x, w, h) => {
  x.fillStyle = '#7a5a40'; x.fillRect(0, 0, w, h);
  for (let k = 0; k < 90; k++) {
    x.strokeStyle = `rgba(40,24,14,${0.05 + Math.random() * 0.16})`; x.lineWidth = 0.5 + Math.random() * 2;
    x.beginPath(); const ox = Math.random() * w; x.moveTo(ox, 0);
    for (let y = 0; y <= h; y += 8) x.lineTo(ox + Math.sin(y * 0.013 + k * 0.7) * 6, y);
    x.stroke();
  }
  noise(x, w, h, 10);
});

/** Ceiling plaster with hairline cracks. */
const ceiling = () => cvs(512, 512, (x, w, h) => {
  x.fillStyle = '#a19c93'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 6; i++) {
    x.strokeStyle = 'rgba(40,36,30,.35)'; x.lineWidth = 1; x.beginPath();
    let px = Math.random() * w, py = Math.random() * h; x.moveTo(px, py);
    for (let k = 0; k < 40; k++) { px += (Math.random() - 0.5) * 22; py += (Math.random() - 0.3) * 14; x.lineTo(px, py); }
    x.stroke();
  }
  noise(x, w, h, 20);
});

const linen = () => cvs(256, 256, (x, w, h) => {
  x.fillStyle = '#c9c4ba'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < h; i += 3) { x.fillStyle = 'rgba(0,0,0,.035)'; x.fillRect(0, i, w, 1); }
  for (let i = 0; i < w; i += 3) { x.fillStyle = 'rgba(0,0,0,.025)'; x.fillRect(i, 0, 1, h); }
  noise(x, w, h, 18);
});

const rug = () => cvs(256, 384, (x, w, h) => {
  x.fillStyle = '#3a332c'; x.fillRect(0, 0, w, h);
  x.strokeStyle = '#5a5046'; x.lineWidth = 6; x.strokeRect(14, 14, w - 28, h - 28);
  x.lineWidth = 2; x.strokeRect(28, 28, w - 56, h - 56);
  x.fillStyle = '#4b4239';
  for (let y = 60; y < h - 50; y += 44) for (let xx = 50; xx < w - 40; xx += 52) {
    x.beginPath(); x.moveTo(xx, y - 14); x.lineTo(xx + 12, y); x.lineTo(xx, y + 14); x.lineTo(xx - 12, y); x.fill();
  }
  noise(x, w, h, 26);
});

/** The hospital across the street, in rain. */
const facade = () => cvs(512, 512, (x, w, h) => {
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#d8d5ce'); g.addColorStop(1, '#a9a69f');
  x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.fillStyle = '#9d9a93'; x.fillRect(0, 150, w, h);
  for (let r = 0; r < 6; r++) for (let c = 0; c < 9; c++) { x.fillStyle = Math.random() < 0.08 ? '#c8c5bd' : '#5f5c56'; x.fillRect(14 + c * 56, 180 + r * 58, 26, 40); }
  x.strokeStyle = 'rgba(255,255,255,.08)'; x.lineWidth = 1;
  for (let i = 0; i < 220; i++) { const px = Math.random() * w, py = Math.random() * h; x.beginPath(); x.moveTo(px, py); x.lineTo(px - 6, py + 30); x.stroke(); }
  const f = x.createLinearGradient(0, h * 0.5, 0, h); f.addColorStop(0, 'rgba(200,197,190,0)'); f.addColorStop(1, 'rgba(200,197,190,.85)');
  x.fillStyle = f; x.fillRect(0, 0, w, h);
});

/** Dirty window glass: smears, droplets, a darker rim. */
const glass = () => {
  const t = cvs(256, 256, (x, w, h) => {
    x.clearRect(0, 0, w, h);
    x.fillStyle = 'rgba(200,196,188,.08)'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) {
      const px = Math.random() * w, py = Math.random() * h, r = 10 + Math.random() * 50;
      const g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, 'rgba(220,216,208,.22)'); g.addColorStop(1, 'rgba(220,216,208,0)');
      x.fillStyle = g; x.fillRect(px - r, py - r, r * 2, r * 2);
    }
    for (let i = 0; i < 120; i++) { x.fillStyle = `rgba(240,236,230,${0.1 + Math.random() * 0.25})`; x.beginPath(); x.arc(Math.random() * w, Math.random() * h, 0.6 + Math.random() * 1.8, 0, 7); x.fill(); }
    const e = x.createRadialGradient(w / 2, h / 2, w * 0.3, w / 2, h / 2, w * 0.75); e.addColorStop(0, 'rgba(60,55,48,0)'); e.addColorStop(1, 'rgba(60,55,48,.55)');
    x.fillStyle = e; x.fillRect(0, 0, w, h);
  });
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
};

/**
 * A brown stain decal. Drawn in the original but never applied to a surface;
 * kept as a factory (not created at startup) so it is ready if a scene needs it.
 */
export const createStainTexture = () => {
  const t = cvs(256, 256, (x, w, h) => {
    x.clearRect(0, 0, w, h);
    for (let i = 0; i < 14; i++) {
      const px = 128 + (Math.random() - 0.5) * 60, py = 128 + (Math.random() - 0.5) * 50 + i * 2, r = 20 + Math.random() * 70;
      const g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, 'rgba(20,12,8,.32)'); g.addColorStop(1, 'rgba(20,12,8,0)');
      x.fillStyle = g; x.fillRect(0, 0, w, h);
    }
    x.fillStyle = 'rgba(20,12,8,.25)';
    for (let i = 0; i < 5; i++) x.fillRect(120 + Math.random() * 24, 140, 2 + Math.random() * 3, 40 + Math.random() * 80);
  });
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
};

export function createSurfaceTextures() {
  return { wall: wall(), floor: floor(), wood: wood(), ceiling: ceiling(), linen: linen(), rug: rug(), facade: facade(), glass: glass() };
}
