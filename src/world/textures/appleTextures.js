import * as THREE from 'three';
import { canvasTexture as cvs, addNoise as noise } from './canvasTexture.js';

/** Skin, roughness and bump maps for the apple: shaped, skinned and bruised by hand. */
export function createAppleTextures() {
  const map = cvs(1024, 512, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#3f2414'); g.addColorStop(0.08, '#5c1a10'); g.addColorStop(0.45, '#7c2316'); g.addColorStop(0.8, '#8f3b1d'); g.addColorStop(0.95, '#6a3a1e'); g.addColorStop(1, '#2a1a10');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    const wrap = (fn) => { for (const o of [-w, 0, w]) { x.save(); x.translate(o, 0); fn(); x.restore(); } };
    for (let i = 0; i < 9; i++) {
      const px = Math.random() * w, py = h * (0.35 + Math.random() * 0.5), r = 60 + Math.random() * 120;
      wrap(() => { const b = x.createRadialGradient(px, py, 0, px, py, r); b.addColorStop(0, 'rgba(196,140,62,.38)'); b.addColorStop(1, 'rgba(196,140,62,0)'); x.fillStyle = b; x.fillRect(px - r, py - r, r * 2, r * 2); });
    }
    for (let i = 0; i < 260; i++) {
      const px = Math.random() * w, dark = Math.random() < 0.6;
      x.strokeStyle = dark ? `rgba(58,8,6,${0.12 + Math.random() * 0.3})` : `rgba(170,70,34,${0.08 + Math.random() * 0.2})`;
      x.lineWidth = 1 + Math.random() * 4;
      wrap(() => { x.beginPath(); x.moveTo(px, h * 0.04); for (let y = h * 0.04; y <= h * 0.93; y += 10) x.lineTo(px + Math.sin(y * 0.018 + i) * 5 + Math.sin(y * 0.07 + i * 3) * 1.5, y); x.stroke(); });
    }
    for (let i = 0; i < 60; i++) {
      const px = Math.random() * w;
      x.strokeStyle = `rgba(90,70,40,${0.15 + Math.random() * 0.25})`; x.lineWidth = 1 + Math.random() * 2;
      wrap(() => { x.beginPath(); x.moveTo(px, 0); x.lineTo(px + (Math.random() - 0.5) * 14, h * (0.05 + Math.random() * 0.07)); x.stroke(); });
    }
    for (let i = 0; i < 1400; i++) {
      const py = h * (0.06 + Math.pow(Math.random(), 0.7) * 0.86), px = Math.random() * w, r = 0.7 + Math.random() * 1.6;
      x.fillStyle = `rgba(226,200,150,${0.25 + Math.random() * 0.4})`; x.beginPath(); x.ellipse(px, py, r, r * 0.8, 0, 0, 7); x.fill();
    }
    // the wound: bruised, soft and spreading, facing out of the wall
    const cx = w * 0.25, cy = h * 0.56;
    const L = [[150, 'rgba(92,52,24,.55)'], [110, 'rgba(70,38,18,.75)'], [78, 'rgba(48,26,12,.9)'], [46, 'rgba(30,16,8,.95)']];
    for (const [r, c] of L) {
      for (let k = 0; k < 5; k++) {
        const ox = (Math.random() - 0.5) * r * 0.5, oy = (Math.random() - 0.5) * r * 0.35;
        const b = x.createRadialGradient(cx + ox, cy + oy, 0, cx + ox, cy + oy, r * (0.7 + Math.random() * 0.4));
        b.addColorStop(0, c); b.addColorStop(1, 'rgba(40,20,10,0)'); x.fillStyle = b; x.fillRect(0, 0, w, h);
      }
    }
    for (let i = 0; i < 14; i++) {
      const a = Math.random() * 7, d = Math.random() * 60;
      x.strokeStyle = `rgba(18,9,4,${0.4 + Math.random() * 0.4})`; x.lineWidth = 1 + Math.random() * 2;
      x.beginPath(); x.moveTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.7); x.lineTo(cx + Math.cos(a) * (d + 20 + Math.random() * 40), cy + Math.sin(a) * (d + 14) * 0.7); x.stroke();
    }
    for (let i = 0; i < 70; i++) {
      const a = Math.random() * 7, d = Math.random() * 70;
      x.fillStyle = `rgba(200,196,180,${0.08 + Math.random() * 0.18})`; x.beginPath(); x.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.7, 1 + Math.random() * 2.5, 0, 7); x.fill();
    }
    noise(x, w, h, 10);
  });

  const roughness = cvs(512, 256, (x, w, h) => {
    x.fillStyle = '#5a5a5a'; x.fillRect(0, 0, w, h);
    const b = x.createRadialGradient(w * 0.25, h * 0.56, 0, w * 0.25, h * 0.56, 80); b.addColorStop(0, '#f2f2f2'); b.addColorStop(1, 'rgba(242,242,242,0)');
    x.fillStyle = b; x.fillRect(0, 0, w, h);
    noise(x, w, h, 30);
  }, false);

  const bump = cvs(512, 256, (x, w, h) => {
    x.fillStyle = '#808080'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 700; i++) { x.fillStyle = 'rgba(255,255,255,.12)'; x.beginPath(); x.arc(Math.random() * w, h * (0.06 + Math.random() * 0.88), 0.6 + Math.random(), 0, 7); x.fill(); }
    const cx = w * 0.25, cy = h * 0.56;
    for (let r = 6; r < 70; r += 4 + Math.random() * 3) {
      x.strokeStyle = `rgba(0,0,0,${Math.max(0, 0.16 - r / 500)})`; x.lineWidth = 1.5; x.beginPath();
      for (let a = 0; a <= 6.3; a += 0.15) { const rr = r + Math.sin(a * 7 + r) * 3; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.7); }
      x.stroke();
    }
    noise(x, w, h, 8);
  }, false);

  return { map, roughness, bump };
}

/* ---------- The impact: torn paper, cracked plaster, a slow brown run down the wall ---------- */

/** Crater texture resolution and pixels per metre (the decal is 0.36 m square). */
const CR = 2048, CPM = CR / 0.36;

/**
 * Crater decal (colour + bump). Both maps are drawn from the same random
 * outline so the relief lines up with the paint.
 * @param {number} appleRadius apple radius in metres
 */
export function createCraterTextures(appleRadius) {
  const RP = appleRadius * CPM;

  const CD = (() => {
    const edge = (r0, amp, seed, n) => {
      const p = [];
      for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2;
        const r = r0 + amp * (0.5 * Math.sin(a * 3 + seed) + 0.3 * Math.sin(a * 7 + seed * 2.1) + 0.2 * Math.sin(a * 13 + seed * 0.7)) + (Math.random() - 0.5) * amp * 0.4;
        p.push([Math.cos(a) * r, Math.sin(a) * r]);
      }
      return p;
    };
    const P = edge(RP * 1.42, RP * 0.2, 1.7, 260), C = edge(RP * 1.08, RP * 0.06, 4.2, 180), K = [], D = [];
    for (let i = 0; i < 8; i++) {
      const st = P[Math.floor(Math.random() * P.length)];
      let a = Math.atan2(st[1], st[0]), px = st[0], py = st[1];
      const pts = [[px, py]], L = RP * (1.4 + Math.random() * 1.6);
      for (let d = 0; d < L; d += 14) { a += (Math.random() - 0.5) * 0.5; px += Math.cos(a) * 14; py += Math.sin(a) * 14; pts.push([px, py]); }
      K.push(pts);
    }
    for (let i = 0; i < 5; i++) D.push([(Math.random() - 0.5) * RP * 1.2, RP * (1.3 + Math.random() * 1.2) * 1.6, 6 + Math.random() * 9]);
    return { P, C, K, D };
  })();

  function drawCrater(x, S2, bump) {
    const c = CR * S2 / 2, sc = S2;
    const poly = (pts, k) => { x.beginPath(); pts.forEach(([px, py], i) => { const X = c + px * sc * (k || 1), Y = c + py * sc * (k || 1); i ? x.lineTo(X, Y) : x.moveTo(X, Y); }); x.closePath(); };
    if (bump) {
      x.fillStyle = '#808080'; x.fillRect(0, 0, CR * S2, CR * S2);
      poly(CD.P); x.fillStyle = '#767676'; x.fill();
      poly(CD.P); x.strokeStyle = '#b4b4b4'; x.lineWidth = 5 * sc; x.stroke();
      poly(CD.C); x.fillStyle = '#2a2a2a'; x.fill();
      x.strokeStyle = '#202020';
      CD.K.forEach((k) => { x.lineWidth = 4 * sc; x.beginPath(); k.forEach(([px, py], i) => (i ? x.lineTo(c + px * sc, c + py * sc) : x.moveTo(c + px * sc, c + py * sc))); x.stroke(); });
      noise(x, CR * S2, CR * S2, 14);
      return;
    }
    x.clearRect(0, 0, CR * S2, CR * S2);
    const h = x.createRadialGradient(c, c + RP * 0.4 * sc, RP * 0.6 * sc, c, c + RP * 0.4 * sc, RP * 3.3 * sc);
    h.addColorStop(0, 'rgba(62,36,18,.38)'); h.addColorStop(1, 'rgba(62,36,18,0)'); x.fillStyle = h; x.fillRect(0, 0, CR * S2, CR * S2);
    CD.D.forEach(([dx, len, wd], i) => {
      const y0 = c + RP * 1.2 * sc, X = c + dx * sc;
      const g = x.createLinearGradient(0, y0, 0, y0 + len * sc); g.addColorStop(0, 'rgba(55,30,14,.55)'); g.addColorStop(1, 'rgba(55,30,14,.08)');
      x.fillStyle = g; x.beginPath(); x.moveTo(X - wd * sc / 2, y0);
      x.quadraticCurveTo(X - wd * sc * 0.2 + Math.sin(i) * 4, y0 + len * sc * 0.6, X, y0 + len * sc);
      x.quadraticCurveTo(X + wd * sc * 0.2, y0 + len * sc * 0.6, X + wd * sc / 2, y0); x.fill();
      x.fillStyle = 'rgba(48,25,11,.45)'; x.beginPath(); x.ellipse(X, y0 + len * sc, wd * sc * 0.45, wd * sc * 0.7, 0, 0, 7); x.fill();
    });
    x.save(); poly(CD.P); x.clip();
    x.fillStyle = '#aaa292'; x.fillRect(0, 0, CR * S2, CR * S2);
    for (let i = 0; i < 5000; i++) {
      x.fillStyle = Math.random() < 0.5 ? 'rgba(60,52,40,.18)' : 'rgba(240,236,226,.16)';
      x.fillRect(c + (Math.random() - 0.5) * RP * 3.2 * sc, c + (Math.random() - 0.5) * RP * 3.2 * sc, 1.5 * sc + Math.random() * 2 * sc, 1.5 * sc + Math.random() * 2 * sc);
    }
    const sh = x.createRadialGradient(c, c, RP * 0.9 * sc, c, c, RP * 1.6 * sc); sh.addColorStop(0, 'rgba(20,14,8,.55)'); sh.addColorStop(1, 'rgba(20,14,8,0)');
    x.fillStyle = sh; x.fillRect(0, 0, CR * S2, CR * S2); x.restore();
    poly(CD.P, 1.012); x.strokeStyle = 'rgba(28,20,12,.4)'; x.lineWidth = 3 * sc; x.stroke();
    poly(CD.P); x.strokeStyle = 'rgba(228,222,207,.85)'; x.lineWidth = 4 * sc; x.stroke();
    x.save(); x.shadowColor = 'rgba(0,0,0,.85)'; x.shadowBlur = 26 * sc; poly(CD.C); x.fillStyle = 'rgba(12,8,5,.94)'; x.fill(); x.restore();
    CD.K.forEach((k) => {
      const n = k.length;
      for (let i = 1; i < n; i++) {
        const t = i / n, [ax, ay] = k[i - 1], [bx, by] = k[i];
        x.lineWidth = Math.max(0.7, 3.2 * (1 - t)) * sc; x.strokeStyle = `rgba(20,13,8,${0.75 * (1 - t * 0.6)})`;
        x.beginPath(); x.moveTo(c + ax * sc, c + ay * sc); x.lineTo(c + bx * sc, c + by * sc); x.stroke();
        x.strokeStyle = `rgba(235,230,218,${0.16 * (1 - t)})`; x.lineWidth = 1 * sc;
        x.beginPath(); x.moveTo(c + ax * sc + 1.5 * sc, c + ay * sc + 1.5 * sc); x.lineTo(c + bx * sc + 1.5 * sc, c + by * sc + 1.5 * sc); x.stroke();
      }
    });
  }

  const map = cvs(CR, CR, (x) => drawCrater(x, 1, false));
  map.wrapS = map.wrapT = THREE.ClampToEdgeWrapping;
  const bump = cvs(CR / 2, CR / 2, (x) => drawCrater(x, 0.5, true), false);
  bump.wrapS = bump.wrapT = THREE.ClampToEdgeWrapping;
  return { map, bump };
}
