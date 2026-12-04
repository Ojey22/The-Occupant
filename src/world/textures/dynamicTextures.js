import { canvasTexture as cvs, addNoise as noise } from './canvasTexture.js';

/**
 * The alarm clock face, redrawn every in-world second.
 * The grey fourth hand is the alarm, frozen at four o'clock.
 */
export function createClockFace() {
  const texture = cvs(256, 256, () => {});
  function draw(sec) {
    const x = texture.ctx, c = 128;
    x.fillStyle = '#d9d4c8'; x.fillRect(0, 0, 256, 256);
    x.strokeStyle = '#1a1a1a'; x.lineWidth = 3; x.beginPath(); x.arc(c, c, 120, 0, 7); x.stroke();
    for (let i = 0; i < 60; i++) {
      const a = i / 60 * Math.PI * 2, r1 = i % 5 ? 108 : 96;
      x.lineWidth = i % 5 ? 1.4 : 4;
      x.beginPath(); x.moveTo(c + Math.sin(a) * r1, c - Math.cos(a) * r1); x.lineTo(c + Math.sin(a) * 115, c - Math.cos(a) * 115); x.stroke();
    }
    const hand = (f, len, wd, col) => {
      const a = f * Math.PI * 2;
      x.strokeStyle = col || '#111'; x.lineWidth = wd; x.lineCap = 'round';
      x.beginPath(); x.moveTo(c - Math.sin(a) * 12, c + Math.cos(a) * 12); x.lineTo(c + Math.sin(a) * len, c - Math.cos(a) * len); x.stroke();
    };
    hand(4 / 12, 52, 2, '#7a756c');
    hand(((sec / 3600) % 12) / 12, 56, 7);
    hand(((sec / 60) % 60) / 60, 88, 4);
    hand((((sec % 60) + 60) % 60) / 60, 100, 1.4);
    x.fillStyle = '#111'; x.beginPath(); x.arc(c, c, 6, 0, 7); x.fill();
    texture.needsUpdate = true;
  }
  return { texture, draw };
}

/**
 * The family photograph. `level` 0: four figures. 1: the son has faded.
 * 2: he is gone (the original draws nothing for him at that level).
 */
export function createPhotograph() {
  const texture = cvs(256, 320, () => {});
  function draw(lv) {
    const x = texture.ctx, w = 256, h = 320;
    x.fillStyle = '#dcd6c8'; x.fillRect(0, 0, w, h);
    const g = x.createLinearGradient(0, 14, 0, h - 56); g.addColorStop(0, '#8e877a'); g.addColorStop(1, '#4a453d');
    x.fillStyle = g; x.fillRect(14, 14, w - 28, h - 70);
    x.fillStyle = 'rgba(255,255,255,.07)'; x.fillRect(30, 24, 30, 210);
    const fig = (cx, base, sc, tone, cap) => {
      x.fillStyle = tone;
      x.beginPath(); x.arc(cx, base - 150 * sc, 16 * sc, 0, 7); x.fill();
      x.beginPath(); x.moveTo(cx - 30 * sc, base); x.lineTo(cx - 23 * sc, base - 126 * sc); x.quadraticCurveTo(cx, base - 138 * sc, cx + 23 * sc, base - 126 * sc); x.lineTo(cx + 30 * sc, base); x.fill();
      if (cap) x.fillRect(cx - 15 * sc, base - 172 * sc, 30 * sc, 7 * sc);
    };
    const base = h - 60;
    fig(78, base, 0.9, '#24211d'); fig(124, base, 0.86, '#34302a'); fig(166, base, 0.68, '#47423a');
    if (lv === 0) fig(210, base, 1.08, '#2c2924', true);
    else if (lv === 1) fig(210, base, 1.08, 'rgba(150,144,132,.6)', true);
    x.fillStyle = '#4a453d'; x.font = 'italic 15px "Cormorant Garamond",Georgia,serif'; x.fillText('Prag', 22, h - 24);
    noise(x, w, h, 26);
    texture.needsUpdate = true;
  }
  return { texture, draw };
}
