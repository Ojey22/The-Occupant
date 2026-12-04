import * as THREE from 'three';

/**
 * TEXTURES are drawn, not downloaded.
 * Paints a 2D canvas with `draw(ctx, w, h)` and wraps it as a repeating texture.
 * The 2D context stays attached as `texture.ctx` so dynamic textures (the clock
 * face, the photograph) can be redrawn later.
 *
 * `srgb`: colour maps are authored in sRGB; data maps (roughness, bump) are not.
 * (three r152+ replaced `texture.encoding = sRGBEncoding` with `colorSpace`.)
 */
export function canvasTexture(w, h, draw, srgb = true) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const x = c.getContext('2d');
  draw(x, w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.ctx = x;
  return t;
}

/** Monochrome film-grain noise over the whole canvas, amplitude `a` in 0..255. */
export function addNoise(x, w, h, a) {
  const d = x.getImageData(0, 0, w, h);
  for (let i = 0; i < d.data.length; i += 4) {
    const n = (Math.random() - 0.5) * a;
    d.data[i] += n; d.data[i + 1] += n; d.data[i + 2] += n;
  }
  x.putImageData(d, 0, 0);
}
