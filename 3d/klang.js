// Klänge des Kuhstalls, alles im Browser erzeugt
const Klang = (() => {
  let ac, aus, rausch, stumm = false;
  const pan = (p = 0) => { const n = ac.createStereoPanner ? ac.createStereoPanner() : ac.createGain(); if (n.pan) n.pan.value = Math.max(-1, Math.min(1, p)); n.connect(aus); return n };
  const huelle = (t, an, halt, ab, v) => { const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + an); g.gain.setValueAtTime(v, t + an + halt); g.gain.exponentialRampToValueAtTime(.0008, t + an + halt + ab); return g };
  const osz = (f, typ, t, d) => { const o = ac.createOscillator(); o.type = typ; o.frequency.setValueAtTime(f, t); o.start(t); o.stop(t + d); return o };
  const ges = (t, d) => { const s = ac.createBufferSource(); s.buffer = rausch; s.loop = true; s.start(t, Math.random()); s.stop(t + d); return s };
  const fil = (typ, f, q = 1) => { const b = ac.createBiquadFilter(); b.type = typ; b.frequency.value = f; b.Q.value = q; return b };
  const K = {
    start() {
      if (ac) return ac.resume(); if (navigator.audioSession) try { navigator.audioSession.type = 'playback' } catch (e) { } ac = new (window.AudioContext || window.webkitAudioContext)(); aus = ac.createGain(); aus.gain.value = stumm ? 0 : .8; const k = ac.createDynamicsCompressor(); aus.connect(k).connect(ac.destination);
      rausch = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = rausch.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const w = ac.createBufferSource(); w.buffer = rausch; w.loop = true; const f = fil('lowpass', 260), g = ac.createGain(); g.gain.value = .05; const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = .09; lg.gain.value = .03; l.connect(lg).connect(g.gain); l.start(); w.connect(f).connect(g).connect(aus); w.start();
      for (const [fr, v] of [[55, .035], [82.5, .02], [110.4, .012]]) { const o = ac.createOscillator(), a = ac.createGain(); o.type = 'triangle'; o.frequency.value = fr; a.gain.value = v; o.connect(a).connect(aus); o.start() }
      setInterval(() => { if (Math.random() < .5) K.grille() }, 1900);
    },
    stumm(s) { stumm = s; if (aus) aus.gain.value = s ? 0 : .8 },
    muh(p = 0, v = .5, h = 1, lang = 2.3) { if (ac && ac.state == 'running') macheMuh(ac, pan(p), rausch, { v: v * 1.15, h, lang }) },
    lache(p = 0) { K.muh(p, .4, 1.25, .75); for (let i = 0; i < 4; i++) setTimeout(() => K.muh(p, .42, 1.75 - i * .16, .42), 640 + i * 235) },
    wuff(p = 0) { if (!ac) return; for (const d of [0, .24]) { const t = ac.currentTime + d, o = osz(330, 'sawtooth', t, .2), g = huelle(t, .01, .05, .11, .35), f = fil('bandpass', 620, 1.4); o.frequency.exponentialRampToValueAtTime(130, t + .15); o.connect(f).connect(g).connect(pan(p)); const n = ges(t, .1), h = huelle(t, .005, .02, .06, .12); n.connect(fil('bandpass', 900)).connect(h).connect(pan(p)) } },
    glocke(f, p = 0, v = .2) { if (!ac) return; const t = ac.currentTime; for (const [k, a, d] of [[1, 1, 1.7], [2.01, .5, 1.1], [2.76, .4, .8], [5.4, .18, .4]]) { const g = huelle(t, .003, 0, d, v * a); osz(f * k, 'sine', t, d + .1).connect(g).connect(pan(p)) } },
    klapper() { if (!ac) return; for (let i = 0; i < 5; i++) { const t = ac.currentTime + i * .07 + Math.random() * .03, g = huelle(t, .002, .005, .12, .18 / (i + 1)); osz(700 + Math.random() * 900, 'square', t, .15).connect(fil('bandpass', 1700, 3)).connect(g).connect(aus) } },
    rumms(v = .6) { if (!ac) return; const t = ac.currentTime, o = osz(95, 'sine', t, .6), g = huelle(t, .005, .05, .45, v); o.frequency.exponentialRampToValueAtTime(34, t + .4); o.connect(g).connect(aus); const n = ges(t, .5), h = huelle(t, .002, .06, .35, v * .55); n.connect(fil('lowpass', 1500)).connect(h).connect(aus) },
    raschel(v = .12) { if (!ac) return; for (let i = 0; i < 4; i++) { const t = ac.currentTime + i * .09, g = huelle(t, .02, .02, .08, v); ges(t, .15).connect(fil('highpass', 2600)).connect(g).connect(aus) } },
    schritt() { if (!ac) return; const t = ac.currentTime, g = huelle(t, .004, .01, .07, .07); ges(t, .1).connect(fil('lowpass', 520 + Math.random() * 300)).connect(g).connect(aus) },
    knarr() { if (!ac) return; const t = ac.currentTime, o = osz(90, 'sawtooth', t, 1.3), g = huelle(t, .1, .8, .3, .06); for (let i = 0; i < 9; i++) o.frequency.linearRampToValueAtTime(70 + Math.random() * 90, t + i * .14); o.connect(fil('bandpass', 800, 5)).connect(g).connect(aus) },
    huhn() { if (!ac) return; for (let i = 0; i < 6; i++) { const t = ac.currentTime + i * .13, o = osz(620 + Math.random() * 200, 'sawtooth', t, .1), g = huelle(t, .005, .03, .05, .13); o.frequency.exponentialRampToValueAtTime(980, t + .07); o.connect(fil('bandpass', 1500, 2)).connect(g).connect(aus) } },
    motor() { if (!ac) return; const t = ac.currentTime, o = osz(24, 'sawtooth', t, 4.2), g = huelle(t, .05, 2.8, 1.2, .32); o.frequency.setValueAtTime(17, t); o.frequency.linearRampToValueAtTime(15, t + .8); o.frequency.linearRampToValueAtTime(46, t + 1.1); o.frequency.linearRampToValueAtTime(29, t + 2); o.connect(fil('lowpass', 420)).connect(g).connect(aus) },
    fund() { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => K.glocke(f, 0, .09), i * 95)) },
    falsch() { if (!ac) return; const t = ac.currentTime; [196, 185].forEach((f, i) => { const g = huelle(t + i * .17, .01, .1, .2, .13); osz(f, 'triangle', t + i * .17, .4).connect(g).connect(aus) }) },
    tick(f = 1200, v = .1) { if (!ac) return; const t = ac.currentTime, g = huelle(t, .001, .004, .05, v); osz(f, 'square', t, .08).connect(fil('bandpass', f * 1.5, 4)).connect(g).connect(aus) },
    ton(f, d = .8, v = .16) { if (!ac) return; const t = ac.currentTime; for (const [k, a] of [[1, 1], [2, .35], [3, .15], [4, .07]]) { const g = huelle(t, .004, 0, d / k + .1, v * a); osz(f * k, 'triangle', t, d + .2).connect(g).connect(aus) } },
    gong(f = 98) { if (!ac) return; const t = ac.currentTime; for (const [k, a, d] of [[1, 1, 2.4], [2.4, .5, 1.8], [3.9, .3, 1.1], [5.1, .2, .7]]) { const g = huelle(t, .004, 0, d, .24 * a); osz(f * k, 'sine', t, d + .1).connect(g).connect(aus) } },
    quak(p = 0) { if (!ac) return; for (const d of [0, .2]) { const t = ac.currentTime + d, o = osz(150, 'square', t, .14), g = huelle(t, .01, .06, .05, .07); o.frequency.linearRampToValueAtTime(210, t + .12); o.connect(fil('bandpass', 1100, 5)).connect(g).connect(pan(p)) } },
    maeh(p = 0, h = 1) { if (!ac) return; const t = ac.currentTime, o = osz(330 * h, 'sawtooth', t, .9), g = huelle(t, .04, .5, .3, .15), a = osz(9, 'sine', t, .9), ag = ac.createGain(); ag.gain.value = 26; a.connect(ag).connect(o.frequency); o.connect(fil('bandpass', 1250, 1.6)).connect(g).connect(pan(p)) },
    platsch() { if (!ac) return; const t = ac.currentTime, g = huelle(t, .005, .06, .4, .25), f = fil('bandpass', 700, .8); f.frequency.linearRampToValueAtTime(1800, t + .3); ges(t, .6).connect(f).connect(g).connect(aus) },
    applaus(d = 3) { if (!ac) return; for (let i = 0; i < d * 50; i++) { const x = Math.random(), t = ac.currentTime + x * d, g = huelle(t, .002, .004, .03, .1 * Math.sin(Math.PI * Math.min(1, x + .15))); ges(t, .06).connect(fil('bandpass', 900 + Math.random() * 1800)).connect(g).connect(aus) } },
    ruhe(p) { if (ac) (p ? ac.suspend() : ac.resume()).catch(() => { }) }, _ac: () => ac,
    grille() { if (!ac) return; const t = ac.currentTime, p = pan(Math.random() * 2 - 1); for (let i = 0; i < 5; i++) { const g = huelle(t + i * .055, .006, .015, .02, .009); osz(4300, 'sine', t + i * .055, .06).connect(g).connect(p) } }
  };
  return K;
})();
