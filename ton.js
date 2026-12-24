// Musik und Klänge, alles im Browser erzeugt. Opernmelodien (Verdi, Rossini, Grieg) sind gemeinfrei.
const Ton = (() => {
  let ac, aus, mus, hall, rausch, still, stumm = false, lied = null, stufe = 1, zeit = 0, anker = null, naechst = 0, tempo = 1;
  try { stumm = localStorage.getItem('oper-stumm') === '1' } catch (e) { }
  const f = n => 440 * Math.pow(2, (n - 69) / 12);
  const env = (t, d, v, an = .005) => { const g = ac.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + an); g.gain.exponentialRampToValueAtTime(.0001, t + Math.max(d, an + .02)); return g };
  const osz = (typ, fr, t, d, ziel, dt = 0) => { const o = ac.createOscillator(); o.type = typ; o.frequency.setValueAtTime(fr, t); o.detune.value = dt; o.connect(ziel); o.start(t); o.stop(t + d + .05); return o };
  const filt = (typ, fr, q = 1) => { const b = ac.createBiquadFilter(); b.type = typ; b.frequency.value = fr; b.Q.value = q; return b };
  const an = (g, w = .25, z = mus) => { g.connect(z); if (w) { const h = ac.createGain(); h.gain.value = w; g.connect(h); h.connect(hall) } };
  const I = { // Instrumente
    zupf(n, t, d, v = .2, z) { const g = env(t, .35, v), l = filt('lowpass', 1900); osz('triangle', f(n), t, .35, l); osz('square', f(n), t, .12, l).detune.value = 4; l.connect(g); an(g, .3, z) },
    streich(n, t, d, v = .07, z) { const g = ac.createGain(), l = filt('lowpass', 2300); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .05); g.gain.setValueAtTime(v, t + Math.max(.06, d * .8)); g.gain.linearRampToValueAtTime(.0001, t + d + .08); for (const x of [-9, 0, 9]) osz('sawtooth', f(n), t, d + .1, l, x); l.connect(g); an(g, .4, z) },
    blech(n, t, d, v = .1, z) { const g = env(t, d + .15, v, .025), l = filt('lowpass', 700); l.frequency.linearRampToValueAtTime(2600, t + .06); l.frequency.linearRampToValueAtTime(900, t + d); osz('sawtooth', f(n), t, d + .15, l); osz('sawtooth', f(n), t, d + .15, l, 7); l.connect(g); an(g, .35, z) },
    akk(n, t, d, v = .06, z) { const g = env(t, d + .06, v, .02), l = filt('lowpass', 2600); osz('square', f(n), t, d + .06, l, -6); osz('sawtooth', f(n), t, d + .06, l, 8); l.connect(g); an(g, .2, z) },
    sitar(n, t, d, v = .14, z) { const g = env(t, .9, v), b = filt('bandpass', f(n) * 3, 1.2), o = osz('sawtooth', f(n) * .97, t, .9, b); o.frequency.linearRampToValueAtTime(f(n), t + .06); osz('sawtooth', f(n), t, .9, b, 10); b.connect(g); an(g, .4, z) },
    glocke(n, t, d, v = .12, z) { const g = env(t, 1.4, v); osz('sine', f(n), t, 1.4, g); const h = env(t, .7, v * .5); osz('sine', f(n) * 2.76, t, .7, h); an(g, .5, z); an(h, .4, z) },
    bass(n, t, d, v = .26, z) { const g = env(t, Math.max(.18, d), v), l = filt('lowpass', 520); osz('triangle', f(n), t, d + .1, l); osz('sawtooth', f(n), t, d + .1, l); l.connect(g); an(g, 0, z) },
    trommel(n, t, d, v = .4, z) { const g = env(t, .2, v), o = osz('sine', 140, t, .2, g); o.frequency.exponentialRampToValueAtTime(48, t + .12); an(g, 0, z) },
    tabla(n, t, d, v = .25, z) { const g = env(t, .22, v), o = osz('sine', n, t, .22, g); o.frequency.exponentialRampToValueAtTime(n * .72, t + .15); an(g, .2, z) },
    rau(n, t, d, v = .1, z) { const s = ac.createBufferSource(), g = env(t, d, v), b = filt('bandpass', n, .8); s.buffer = rausch; s.connect(b); b.connect(g); an(g, .1, z); s.start(t, Math.random()); s.stop(t + d + .05) }
  };
  // Lieder: schritt = Sekunden je Schritt, takt = Schritte je Schlag im Spiel, mel = [Ton, Länge] (0 = Pause)
  const auf = (m) => { const a = []; let p = 0; for (const [n, l] of m) { a[p] = [n, l]; p += l } a.len = p; return a };
  const wdh = (m, n) => Array.from({ length: n }, () => m).flat();
  const donna = auf([[76, 2], [76, 2], [76, 2], [79, 3], [77, 1], [74, 2], [74, 2], [74, 2], [74, 2], [77, 3], [76, 1], [72, 2], [76, 2], [74, 2], [72, 2], [72, 3], [71, 1], [69, 2], [74, 2], [72, 2], [69, 2], [69, 2], [67, 4],
    [76, 2], [76, 2], [76, 2], [79, 3], [77, 1], [74, 2], [74, 2], [74, 2], [74, 2], [77, 3], [76, 1], [72, 2], [76, 2], [77, 2], [79, 2], [81, 2], [79, 2], [74, 2], [76, 2], [74, 2], [71, 2], [72, 4], [0, 2]]);
  const tell = auf([[67, 1], [67, 1], [72, 2], [67, 1], [67, 1], [72, 2], [67, 1], [67, 1], [72, 2], [74, 2], [76, 2], [67, 1], [67, 1], [72, 2], [67, 1], [67, 1], [72, 2], [76, 1], [76, 1], [74, 2], [71, 2], [67, 2],
    [67, 1], [67, 1], [72, 2], [67, 1], [67, 1], [72, 2], [67, 1], [67, 1], [72, 2], [74, 2], [76, 2], [72, 1], [76, 1], [79, 5], [77, 1], [76, 1], [74, 1], [72, 2], [76, 2], [72, 2]]);
  const grieg = auf([[57, 1], [59, 1], [60, 1], [62, 1], [64, 1], [60, 1], [64, 2], [63, 1], [59, 1], [63, 2], [62, 1], [58, 1], [62, 2], [57, 1], [59, 1], [60, 1], [62, 1], [64, 1], [60, 1], [64, 1], [69, 1], [67, 1], [64, 1], [60, 1], [64, 1], [67, 4]]);
  const raga = auf([[72, 2], [73, 1], [76, 1], [77, 2], [79, 2], [80, 2], [79, 1], [77, 1], [76, 4], [77, 1], [79, 1], [80, 2], [83, 2], [84, 2], [83, 1], [80, 1], [79, 6], [84, 2], [83, 1], [80, 1], [79, 2], [77, 2], [76, 1], [77, 1], [79, 1], [77, 1], [76, 2], [73, 2], [76, 1], [73, 1], [72, 2], [73, 2], [76, 2], [73, 2], [72, 6]]);
  const hijaz = auf([[74, 2], [75, 1], [78, 1], [79, 2], [78, 1], [75, 1], [74, 4], [81, 2], [79, 1], [78, 1], [79, 2], [81, 2], [82, 1], [81, 1], [79, 1], [78, 1], [79, 4], [82, 2], [81, 2], [79, 1], [81, 1], [79, 1], [78, 1], [75, 2], [78, 2], [79, 1], [78, 1], [75, 1], [74, 1], [75, 2], [78, 2], [75, 2], [72, 2], [74, 8]]);
  const rock = auf([[72, 1], [75, 1], [76, 2], [79, 2], [81, 2], [79, 1], [76, 1], [72, 2], [0, 4], [72, 1], [75, 1], [76, 2], [79, 2], [81, 2], [84, 2], [81, 2], [79, 4], [77, 1], [80, 1], [81, 2], [84, 2], [86, 2], [84, 1], [81, 1], [77, 2], [76, 2], [75, 2], [72, 1], [75, 1], [76, 2], [79, 2], [76, 2], [72, 4], [0, 4],
    [79, 2], [83, 2], [86, 2], [83, 2], [77, 2], [81, 2], [84, 2], [81, 2], [72, 1], [75, 1], [76, 2], [79, 2], [81, 2], [84, 4], [79, 4]]);
  const L = {
    stille: { schritt: .5, takt: 2, mel: auf([[0, 8]]), spiel() { } },
    ouv: { schritt: .3, takt: 4, mel: auf([[72, 3], [72, 1], [76, 4], [79, 3], [76, 1], [84, 4], [81, 3], [79, 1], [77, 2], [76, 2], [74, 6], [67, 2]]), spiel(s, t, n, d) { if (n) I.streich(n, t, d * .95, .05); const h = [[48, 52, 55], [48, 52, 55], [53, 57, 60], [55, 59, 62]][(s >> 3) % 4]; if (s % 4 === 0) I.bass(h[0], t, .5, .2); if (s % 2 === 0) I.zupf(h[(s / 2) % 3] + 12, t, .3, .1) } },
    schleich: { schritt: .27, takt: 2, mel: grieg, spiel(s, t, n, d) { if (n) { I.zupf(n, t, d, .17); if (stufe > 1) I.zupf(n + 12, t, d, .07) } if (s % 4 === 0) I.bass(s % 8 ? 40 : 33, t, .16, .2); if (stufe > 1 && s % 4 === 2) I.rau(5200, t, .05, .05); if (stufe > 2 && s % 8 === 6) I.tabla(90, t, .2, .25) } },
    it: { schritt: .105, takt: 6, mel: donna, spiel(s, t, n, d) { const b = Math.floor(s / 6) % 16, h = [0, 1, 1, 0, 0, 2, 1, 1, 0, 1, 1, 0, 0, 2, 1, 0][b], a = [[48, 64, 67], [43, 62, 65], [45, 60, 64]][h]; if (n) { I.akk(n, t, d, .06); if (stufe > 1) I.streich(n + (stufe > 2 ? 12 : 0), t, d, .045); if (stufe > 2) I.blech(n - 12, t, d, .06) } if (s % 6 === 0) { I.bass(a[0], t, .2, .26); I.trommel(0, t, .1, .22) } else if (s % 2 === 0) { I.zupf(a[1], t, .1, .1); I.zupf(a[2], t, .1, .1) } if (stufe > 1 && s % 2 === 0) I.rau(7500, t, .04, s % 6 ? .05 : .08) } },
    in: { schritt: .155, takt: 4, mel: raga, spiel(s, t, n, d) { if (n) { I.sitar(n, t, d, .15); if (stufe > 1) I.streich(n - 12, t, d, .04) } if (s % 8 === 0) { I.streich(48, t, 1.3, .035); I.streich(55, t, 1.3, .03) } if (s % 4 === 0) I.sitar([60, 67, 72, 67][(s >> 2) % 4], t, 1, .05); const m = [1, 0, 2, 2, 1, 0, 2, 1, 0, 2, 1, 0, 2, 0, 2, 2][s % 16]; if (m) I.tabla(m === 1 ? 95 : 330, t, .2, m === 1 ? .34 : .13); if (stufe > 1 && s % 4 === 2) I.rau(8000, t, .05, .07); if (stufe > 2 && s % 4 === 0) I.glocke(84, t, 1, .035) } },
    or: { schritt: .16, takt: 4, mel: hijaz, spiel(s, t, n, d) { if (n) { I.sitar(n - 12, t, d, .1); I.akk(n, t, d, stufe > 1 ? .045 : .025); if (stufe > 2) I.streich(n, t, d, .05) } if (s % 8 === 0) I.bass(38, t, .5, .24); if (s % 8 === 6) I.bass(45, t, .2, .16); const m = [1, 2, 0, 2, 1, 0, 2, 0][s % 8]; if (m) I.tabla(m === 1 ? 88 : 420, t, .2, m === 1 ? .38 : .12); if (stufe > 1) I.rau(9000, t, .03, s % 2 ? .035 : .06) } },
    bu: { schritt: .165, takt: 4, mel: rock, spiel(s, t, n, d) { const b = [48, 48, 48, 48, 53, 53, 48, 48, 55, 53, 48, 48][Math.floor(s / 8) % 12]; if (n) { I.blech(n, t, d * .8, .08); if (stufe > 2) I.blech(n - 5, t, d * .8, .05) } if (s % 2 === 0) { const w = [0, 4, 7, 9][(s / 2) % 4]; I.bass(b - 12 + w, t, .2, .28) } if (stufe > 1) I.akk(b + 12 + [7, 7, 9, 9][s % 4], t, .08, .045); if (s % 8 === 0) I.trommel(0, t, .1, .38); if (s % 8 === 4) I.rau(1800, t, .14, .24); if (s % 2 === 0) I.rau(8500, t, .05, .08) } },
    tell: { schritt: .1, takt: 4, mel: tell, spiel(s, t, n, d) { if (n) { I.blech(n, t, d, .09); I.streich(n + 12, t, d, .05); I.zupf(n, t, d, .1) } const q = Math.floor(s / 8) % 8, a = [48, 48, 48, 43, 48, 48, 48, 43][q]; if (s % 4 === 0) { I.bass(a, t, .15, .28); I.trommel(0, t, .1, .34) } if (s % 4 === 2) { I.zupf(64, t, .1, .1); I.zupf(67, t, .1, .1); I.rau(2600, t, .06, .12) } I.rau(9000, t, .03, .035) } }
  };
  const tick = dt => {
    if (!lied) return; const laeuft = ac && ac.state === 'running';
    if (laeuft) { if (anker === null) anker = ac.currentTime - zeit; else zeit = ac.currentTime - anker } else { anker = null; zeit += dt }
    const S = L[lied];
    while (naechst * S.schritt / tempo < zeit + .16) { const w = naechst * S.schritt / tempo; if (laeuft && w > zeit - .06) { const m = S.mel[naechst % S.mel.len]; S.spiel(naechst, Math.max(ac.currentTime + .005, anker + w), m && m[0] || 0, m ? m[1] * S.schritt / tempo : 0) } naechst++ }
  };
  const jetzt = () => ac.currentTime + .005, ok = () => ac && ac.state === 'running';
  return {
    wecken() { // muss aus einer echten Berührung kommen
      try {
        if (navigator.audioSession) try { navigator.audioSession.type = 'playback' } catch (e) { }
        if (!ac) {
          ac = new (window.AudioContext || window.webkitAudioContext)(); aus = ac.createDynamicsCompressor(); const g = ac.createGain(); Ton._g = g; g.gain.value = stumm ? 0 : 1.25; aus.connect(g); g.connect(ac.destination);
          mus = ac.createGain(); mus.gain.value = .85; mus.connect(aus); hall = ac.createConvolver(); const n = ac.sampleRate * 1.6 | 0, b = ac.createBuffer(2, n, ac.sampleRate); for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); for (let i = 0; i < n; i++)d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3) } hall.buffer = b; const h = ac.createGain(); h.gain.value = .5; hall.connect(h); h.connect(aus);
          rausch = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = rausch.getChannelData(0); for (let i = 0; i < d.length; i++)d[i] = Math.random() * 2 - 1
        }
        if (ac.state !== 'running') { ac.resume().catch(() => { }); const b = ac.createBufferSource(); b.buffer = ac.createBuffer(1, 1, 22050); b.connect(ac.destination); b.start(0) }
      } catch (e) { }
    },
    pause(p) { anker = null; if (ac) (p ? ac.suspend() : ac.resume()).catch(() => { }) },
    schalten() { stumm = !stumm; try { localStorage.setItem('oper-stumm', stumm ? '1' : '0') } catch (e) { } if (Ton._g) Ton._g.gain.value = stumm ? 0 : 1.25; return stumm },
    get stumm() { return stumm },
    lied(n, s = 1, vorlauf = 0) { lied = n; stufe = s; zeit = -vorlauf; anker = null; naechst = 0; tempo = 1 },
    tempo(x) { if (Math.abs(x - tempo) < .01 || !lied) return; const k = zeit * tempo / x; zeit = k; anker = null; tempo = x },
    tick, get zeit() { return zeit }, schlag: n => L[n].schritt * L[n].takt,
    schnitt(k = 0, gut = 1) { if (!ok()) return; const t = jetzt(); I.rau(5200, t, .12, .22, aus); I.rau(1500, t + .03, .08, .2, aus); if (gut) I.glocke(72 + [0, 4, 7, 12, 16, 19][Math.min(5, k)], t, 1, .07 + gut * .03, aus) },
    haps() { if (!ok()) return; const t = jetzt(); I.rau(900, t, .06, .3, aus); I.rau(700, t + .14, .06, .25, aus); I.tabla(200, t, .1, .2, aus) },
    wuff() { if (!ok()) return; const t = jetzt(); for (const w of [0, .17]) { const g = env(t + w, .13, .22), l = filt('lowpass', 1300), o = osz('sawtooth', 260, t + w, .13, l); o.frequency.exponentialRampToValueAtTime(120, t + w + .12); l.connect(g); an(g, .3, aus) } },
    schnueff() { if (!ok()) return; const t = jetzt(); I.rau(2600, t, .06, .07, aus); I.rau(3000, t + .11, .06, .07, aus) },
    muh(v = .2, tief = 1) { if (!ok()) return; const t = jetzt(), g = ac.createGain(), l = filt('lowpass', 420, 3); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .18); g.gain.setValueAtTime(v, t + .8); g.gain.linearRampToValueAtTime(.0001, t + 1.35); l.frequency.linearRampToValueAtTime(950, t + .45); l.frequency.linearRampToValueAtTime(500, t + 1.3); for (const x of [-7, 6]) { const o = osz('sawtooth', 118 * tief, t, 1.35, l, x); o.frequency.linearRampToValueAtTime(168 * tief, t + .4); o.frequency.linearRampToValueAtTime(128 * tief, t + 1.3) } l.connect(g); an(g, .5, aus) },
    fund() { if (!ok()) return; const t = jetzt();[72, 76, 79, 84].forEach((n, i) => I.glocke(n, t + i * .08, 1, .12, aus)) },
    klick() { if (ok()) I.zupf(76, jetzt(), .1, .15, aus) },
    bums() { if (!ok()) return; const t = jetzt(); I.trommel(0, t, .1, .6, aus); I.rau(300, t, .2, .4, aus) },
    tusch() { if (!ok()) return; const t = jetzt();[[60, 64, 67], [60, 64, 67], [65, 69, 72], [67, 72, 76, 84]].forEach((a, i) => a.forEach(n => { I.blech(n, t + [0, .16, .32, .56][i], i === 3 ? 1.3 : .13, .09, aus) })); I.trommel(0, t + .56, .1, .5, aus); I.rau(6000, t + .56, 1.2, .12, aus) },
    dunkel() { if (!ok()) return; const t = jetzt();[45, 51, 57, 60].forEach(n => I.streich(n, t, 1.1, .07, aus)); I.trommel(0, t, .1, .6, aus) },
    applaus(d = 2.6, v = 1) { if (!ok()) return; const t = jetzt(); for (let i = 0; i < d * 55; i++) { const x = Math.random(); I.rau(900 + Math.random() * 1800, t + x * d, .035, .11 * v * Math.sin(Math.PI * Math.min(1, x + .15)), aus) } },
    _ac: () => ac
  };
})();
