/**
 * SOUND: everything is synthesised, nothing is recorded.
 *
 * A faithful port of the original Web Audio graph. The only change is that the
 * engine no longer reaches into the DOM: it calls `onStateChange()` whenever the
 * context's running state may have changed, and the UI decides what to show.
 *
 * Graph:  voices/fx -> bus -> (dry m) + (reverb revIn)
 *         loops/drone/glass/breath -> m -> mute -> compressor -> makeup -> out
 */
export function createAudioEngine({ onStateChange = () => {} } = {}) {
  const A = {
    c: null,
    on: true,

    init() {
      if (this.c) return;
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return;
      let c;
      try { c = this.c = new C(); } catch (e) { return; }

      const comp = c.createDynamicsCompressor();
      comp.threshold.value = -24; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.25;
      const mk = c.createGain(); mk.gain.value = 2.2;
      this.mute = c.createGain();
      this.mute.connect(comp); comp.connect(mk); mk.connect(c.destination);
      this.unlock();
      this.m = c.createGain(); this.m.connect(this.mute);

      const buf = (len, fn) => {
        const n = Math.floor(c.sampleRate * len), b = c.createBuffer(1, n, c.sampleRate), d = new Float32Array(n);
        fn(d);
        if (b.copyToChannel) b.copyToChannel(d, 0); else b.getChannelData(0).set(d);
        return b;
      };
      this.white = buf(2, (d) => { for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; });
      this.brown = buf(6, (d) => { let l = 0; for (let i = 0; i < d.length; i++) { l = (l + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = l * 3.5; } });

      const loop = (f, type) => {
        const s = c.createBufferSource(); s.buffer = this.brown; s.loop = true;
        const lp = c.createBiquadFilter(); lp.type = type || 'lowpass'; lp.frequency.value = f;
        const g = c.createGain(); g.gain.value = 0;
        s.connect(lp); lp.connect(g); g.connect(this.m); s.start();
        return { g, lp };
      };
      this.room = loop(750); this.rum = loop(90); this.hall = loop(260, 'bandpass');

      // a dark room's reverb: generated impulse, ~3s tail
      const n = Math.floor(c.sampleRate * 3.4), ir = c.createBuffer(2, n, c.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const d = new Float32Array(n);
        for (let i = 0; i < n; i++) { const t = i / c.sampleRate; d[i] = (Math.random() * 2 - 1) * Math.pow(1 - t / 3.4, 2.8) * Math.min(1, t / 0.012); }
        ir.copyToChannel(d, ch);
      }
      const rev = c.createConvolver(); rev.buffer = ir;
      const rl = c.createBiquadFilter(); rl.type = 'lowpass'; rl.frequency.value = 2800;
      this.revIn = c.createGain(); this.revIn.gain.value = 0.55;
      this.revIn.connect(rev); rev.connect(rl); rl.connect(this.m);
      this.bus = c.createGain(); this.bus.connect(this.m); this.bus.connect(this.revIn);

      // the drone: detuned low saws and a tritone, breathing through a slow filter
      const dl = c.createBiquadFilter(); dl.type = 'lowpass'; dl.frequency.value = 240; dl.Q.value = 4;
      const lfo = c.createOscillator(); lfo.frequency.value = 0.045;
      const lg = c.createGain(); lg.gain.value = 110; lfo.connect(lg); lg.connect(dl.frequency); lfo.start();
      [[55, 'sawtooth', 0.5], [55.4, 'sawtooth', 0.5], [77.8, 'sine', 0.45], [110.3, 'triangle', 0.3], [164.4, 'sine', 0.12]].forEach(([fq, ty, v]) => {
        const o = c.createOscillator(); o.type = ty; o.frequency.value = fq;
        const g = c.createGain(); g.gain.value = v; o.connect(g); g.connect(dl); o.start();
      });
      this.drone = { g: c.createGain(), lp: dl };
      this.drone.g.gain.value = 0; dl.connect(this.drone.g); this.drone.g.connect(this.m); this.drone.g.connect(this.revIn);

      // glass: a high beating pair, almost inaudible
      const hg = c.createGain(); hg.gain.value = 0;
      [1760, 1763.2, 2637].forEach((fq, i) => {
        const o = c.createOscillator(); o.frequency.value = fq;
        const g = c.createGain(); g.gain.value = i < 2 ? 1 : 0.35; o.connect(g); g.connect(hg); o.start();
      });
      hg.connect(this.revIn); hg.connect(this.m); this.glass = { g: hg };

      // breathing: band-limited noise swelling slowly, like a held breath behind the wallpaper
      const bs = c.createBufferSource(); bs.buffer = this.white; bs.loop = true;
      const bb = c.createBiquadFilter(); bb.type = 'bandpass'; bb.frequency.value = 700; bb.Q.value = 0.9;
      const bm = c.createGain(); bm.gain.value = 0;
      const bl = c.createOscillator(); bl.frequency.value = 0.21;
      const blg = c.createGain(); blg.gain.value = 0.5; bl.connect(blg); blg.connect(bm.gain); bl.start();
      const bo = c.createGain(); bo.gain.value = 0;
      bs.connect(bb); bb.connect(bm); bm.connect(bo); bo.connect(this.m); bo.connect(this.revIn); bs.start();
      this.breath = { g: bo };
    },

    /** iOS/Safari need a sound started inside a gesture before the context will run. */
    unlock() {
      const c = this.c;
      if (!c) return;
      if (c.state !== 'running' && c.resume) c.resume().then(() => onStateChange()).catch(() => {});
      try { const s = c.createBufferSource(); s.buffer = c.createBuffer(1, 1, 22050); s.connect(c.destination); s.start(0); } catch (e) { /* ignore */ }
      onStateChange();
    },

    /** Is sound actually audible right now? */
    status() {
      if (!this.c) return 'none';
      if (this.c.state !== 'running') return 'blocked';
      return this.on ? 'on' : 'off';
    },

    chime() {
      if (!this.c) return;
      const c = this.c, t = c.currentTime + 0.02;
      [660, 990].forEach((f, i) => {
        const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = f;
        const g = c.createGain();
        g.gain.setValueAtTime(0, t + i * 0.12); g.gain.linearRampToValueAtTime(0.25, t + i * 0.12 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.12 + 0.9);
        o.connect(g); g.connect(this.m); o.start(t + i * 0.12); o.stop(t + i * 0.12 + 1);
      });
    },

    set(n, v, tc = 1.2) { if (this.c) n.g.gain.setTargetAtTime(v, this.c.currentTime, tc); },
    filt(n, f, tc = 1) { if (this.c) n.lp.frequency.setTargetAtTime(f, this.c.currentTime, tc); },
    fade(v, tc = 1.5) { if (this.c) this.m.gain.setTargetAtTime(v, this.c.currentTime, tc); },
    toggle() { this.on = !this.on; if (this.c) this.mute.gain.setTargetAtTime(this.on ? 1 : 0, this.c.currentTime, 0.08); return this.on; },

    burst(t, f, q, v, len, type) {
      const c = this.c, s = c.createBufferSource(); s.buffer = this.white;
      const b = c.createBiquadFilter(); b.type = type || 'bandpass'; b.frequency.value = f; b.Q.value = q;
      const g = c.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      s.connect(b); b.connect(g); g.connect(this.bus || this.m); s.start(t, Math.random() * 1.5, len + 0.05);
    },
    thump(t, f, v, len) {
      const c = this.c, o = c.createOscillator();
      o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.45, t + len);
      const g = c.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len * 1.6);
      o.connect(g); g.connect(this.bus || this.m); o.start(t); o.stop(t + len * 1.7);
    },
    tick(v = 0.1, f = 3400) { if (!this.c) return; this.burst(this.c.currentTime + 0.01, f, 2, Math.min(0.9, v * 3), 0.03); },
    type() { if (!this.c) return; const t = this.c.currentTime + 0.005; this.burst(t, 1700 + Math.random() * 600, 3, 0.2, 0.04); this.thump(t, 150, 0.08, 0.05); },
    knock(n = 3, v = 0.6) {
      if (!this.c) return;
      let t = this.c.currentTime + 0.05;
      for (let i = 0; i < n; i++) { this.thump(t, 170, v, 0.14); this.burst(t, 700, 0.7, v * 0.7, 0.07, 'lowpass'); this.burst(t, 1900, 1.4, v * 0.6, 0.035); t += 0.27 + Math.random() * 0.07; }
    },
    stamp() { if (!this.c) return; const t = this.c.currentTime + 0.01; this.thump(t, 85, 0.8, 0.12); this.burst(t, 900, 0.6, 0.6, 0.1, 'lowpass'); },
    boom(v = 0.9) {
      if (!this.c) return;
      const c = this.c, t = c.currentTime + 0.02;
      const o = c.createOscillator(); o.frequency.setValueAtTime(64, t); o.frequency.exponentialRampToValueAtTime(26, t + 1.8);
      const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.6);
      o.connect(g); g.connect(this.bus); o.start(t); o.stop(t + 2.7);
      const o2 = c.createOscillator(); o2.type = 'sawtooth'; o2.frequency.setValueAtTime(110, t); o2.frequency.exponentialRampToValueAtTime(42, t + 0.9);
      const f2 = c.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.value = 420;
      const g2 = c.createGain(); g2.gain.setValueAtTime(v * 0.5, t); g2.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
      o2.connect(f2); f2.connect(g2); g2.connect(this.bus); o2.start(t); o2.stop(t + 1.5);
      this.burst(t, 160, 0.5, v * 0.3, 0.3, 'lowpass');
    },
    riser(dur = 2.4, v = 0.22) {
      if (!this.c) return;
      const c = this.c, t = c.currentTime + 0.02, s = c.createBufferSource(); s.buffer = this.white; s.loop = true;
      const b = c.createBiquadFilter(); b.type = 'bandpass'; b.Q.value = 5; b.frequency.setValueAtTime(180, t); b.frequency.exponentialRampToValueAtTime(3600, t + dur);
      const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + dur * 0.92); g.gain.linearRampToValueAtTime(0, t + dur + 0.05);
      s.connect(b); b.connect(g); g.connect(this.bus); s.start(t); s.stop(t + dur + 0.1);
    },
    heart(v = 0.5) { if (!this.c) return; const t = this.c.currentTime + 0.01; this.thump(t, 72, v, 0.11); this.thump(t + 0.17, 64, v * 0.6, 0.12); },
    step(v = 0.26) { if (!this.c) return; const t = this.c.currentTime + 0.01; this.thump(t, 100, v, 0.08); this.burst(t, 420, 0.6, v * 0.7, 0.05, 'lowpass'); if (Math.random() < 0.3) this.creak(0.45); },
    skitter(dur = 1.4, v = 0.1) {
      if (!this.c) return;
      const t = this.c.currentTime + 0.02;
      for (let i = 0; i < dur * 38; i++) { const at = t + Math.random() * dur; this.burst(at, 2400 + Math.random() * 3200, 7, v * (0.3 + Math.random() * 0.7), 0.012); }
    },
    buzz(dur = 0.5) {
      if (!this.c) return;
      const c = this.c, t = c.currentTime + 0.01, o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 100;
      const b = c.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = 2200; b.Q.value = 2;
      const g = c.createGain(); g.gain.setValueAtTime(0, t);
      for (let i = 0; i < dur * 30; i++) g.gain.setValueAtTime(Math.random() < 0.5 ? 0.05 : 0, t + i / 30);
      g.gain.setValueAtTime(0, t + dur);
      o.connect(b); b.connect(g); g.connect(this.m); o.start(t); o.stop(t + dur + 0.05);
    },
    creak(len = 1.6) {
      if (!this.c) return;
      const c = this.c, t = c.currentTime + 0.02, o = c.createOscillator(); o.type = 'sawtooth';
      for (let i = 0; i < len * 12; i++) o.frequency.setValueAtTime(26 + Math.random() * 34, t + i / 12);
      const b = c.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = 950; b.Q.value = 7;
      const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.3, t + 0.25); g.gain.linearRampToValueAtTime(0, t + len);
      o.connect(b); b.connect(g); g.connect(this.bus || this.m); o.start(t); o.stop(t + len + 0.1);
    },
    /** Formant-filtered sawtooth "speech" with no words in it. */
    voice(kind, dur, vol = 1) {
      if (!this.c) return;
      const c = this.c, t0 = c.currentTime + 0.05, f0 = { father: 96, mother: 178, sister: 238 }[kind] || 150;
      const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f0;
      const vib = c.createOscillator(); vib.frequency.value = 5.2;
      const vg = c.createGain(); vg.gain.value = f0 * 0.018; vib.connect(vg); vg.connect(o.frequency);
      for (let t = 0; t < dur; t += 0.32) o.frequency.setTargetAtTime(f0 * (0.84 + Math.random() * 0.36), t0 + t, 0.07);
      const f1 = c.createBiquadFilter(); f1.type = 'bandpass'; f1.frequency.value = kind === 'father' ? 520 : 760; f1.Q.value = 2;
      const f2 = c.createBiquadFilter(); f2.type = 'bandpass'; f2.Q.value = 3;
      for (let t = 0; t < dur; t += 0.15) f2.frequency.setTargetAtTime(900 + Math.random() * 1400, t0 + t, 0.03);
      const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1100;
      const env = c.createGain(); env.gain.value = 0;
      let t = 0;
      while (t < dur) {
        const sl = 0.09 + Math.random() * 0.16, a = (Math.random() < 0.14 ? 0 : 0.32 + Math.random() * 0.22) * vol;
        env.gain.setTargetAtTime(a, t0 + t, 0.02); env.gain.setTargetAtTime(a * 0.22, t0 + t + sl * 0.6, 0.03);
        t += sl + (Math.random() < 0.12 ? 0.24 : 0);
      }
      env.gain.setTargetAtTime(0, t0 + dur, 0.05);
      o.connect(f1); o.connect(f2); f1.connect(lp); f2.connect(lp); lp.connect(env); env.connect(this.bus || this.m);
      o.start(t0); vib.start(t0); o.stop(t0 + dur + 0.5); vib.stop(t0 + dur + 0.5);
    },
    /** The sister's violin from the next room: eight slow notes, then silence. */
    violin(on) {
      if (!this.c) return;
      const c = this.c;
      if (on) {
        if (this.vn) return;
        const o = c.createOscillator(); o.type = 'sawtooth';
        const notes = [440, 392, 349.2, 329.6, 349.2, 293.7, 329.6, 261.6], t0 = c.currentTime;
        o.frequency.setValueAtTime(notes[0], t0);
        const lfo = c.createOscillator(); lfo.frequency.value = 5.4;
        const lg = c.createGain(); lg.gain.value = 3.2; lfo.connect(lg); lg.connect(o.frequency);
        const b = c.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = 1500;
        const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900;
        const g = c.createGain(); g.gain.setValueAtTime(0, t0);
        notes.forEach((f, i) => { const at = t0 + i * 1.8; o.frequency.setTargetAtTime(f, at, 0.06); g.gain.setTargetAtTime(0.09, at, 0.35); g.gain.setTargetAtTime(0.045, at + 1.2, 0.3); });
        o.connect(b); b.connect(lp); lp.connect(g); g.connect(this.bus || this.m); o.start(); lfo.start();
        this.vn = { o, lfo, g };
      } else if (this.vn) {
        const { o, lfo, g } = this.vn, t = c.currentTime;
        g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, 0.5); o.stop(t + 3); lfo.stop(t + 3);
        this.vn = null;
      }
    },
  };
  return A;
}
