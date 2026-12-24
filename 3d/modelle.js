// 3D-Figuren im Papierfalt-Look: Labrador, Kühe, Phantom, Huhn, Trecker, Zutaten
const M3 = (() => {
  let sd = 11; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647, V = (x, y, z) => new THREE.Vector3(x, y, z);
  function tex(w, h, f, korn = 24) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); f(x, w, h);
    if (korn) { const d = x.getImageData(0, 0, w, h); for (let i = 0; i < d.data.length; i += 4) { const n = (rnd() - .5) * korn; d.data[i] += n; d.data[i + 1] += n; d.data[i + 2] += n } x.putImageData(d, 0, 0) }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  }
  const korn = tex(256, 256, (x, w, h) => { x.fillStyle = '#f2f2f2'; x.fillRect(0, 0, w, h) }, 34);
  const speicher = {}, pap = (f, o = {}) => speicher[f + JSON.stringify(o)] ||= new THREE.MeshStandardMaterial({ color: f, map: korn, roughness: .92, flatShading: true, ...o });
  const hell = f => speicher['h' + f] ||= new THREE.MeshBasicMaterial({ color: f, toneMapped: false });
  const m = (geo, mat, x = 0, y = 0, z = 0, p) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p && p.add(o); return o };
  const gr = (x = 0, y = 0, z = 0, p) => { const o = new THREE.Group(); o.position.set(x, y, z); p && p.add(o); return o };
  const box = (w, h, d, mat, x, y, z, p) => m(new THREE.BoxGeometry(w, h, d), mat, x, y, z, p);
  const zyl = (a, b, h, mat, x, y, z, p, n = 16) => m(new THREE.CylinderGeometry(a, b, h, n), mat, x, y, z, p);
  const kug = (r, mat, x, y, z, p, n = 10) => m(new THREE.SphereGeometry(r, n, n * .75 | 0), mat, x, y, z, p);

  // Schlauch aus Ellipsen: Ringe = [x, y, z, halbe Breite, halbe Höhe, Wellen]
  function loft(R, n = 12) {
    const P = R.map(r => V(r[0], r[1], r[2])), ges = P[P.length - 1].clone().sub(P[0]).normalize(), ref = Math.abs(ges.y) > .8 ? V(0, 0, 1) : V(0, 1, 0), pos = [], uv = [], ix = [];
    R.forEach((r, i) => {
      const t = P[Math.min(i + 1, P.length - 1)].clone().sub(P[Math.max(i - 1, 0)]).normalize(), s = ref.clone().cross(t).normalize(), u = t.clone().cross(s);
      for (let j = 0; j <= n; j++) { const a = j / n * Math.PI * 2, w = 1 + (r[5] || 0) * Math.sin(a * 7); const q = P[i].clone().addScaledVector(s, Math.cos(a) * r[3] * w).addScaledVector(u, Math.sin(a) * r[4] * w); pos.push(q.x, q.y, q.z); uv.push(j / n, i / (R.length - 1)) }
    });
    const N = n + 1; for (let i = 0; i < R.length - 1; i++) for (let j = 0; j < n; j++) { const a = i * N + j, b = a + 1, c = a + N, d = c + 1; ix.push(a, b, c, b, d, c) }
    for (const [i, um] of [[0, 1], [R.length - 1, 0]]) { const k = pos.length / 3; pos.push(P[i].x, P[i].y, P[i].z); uv.push(.5, um ? 0 : 1); for (let j = 0; j < n; j++) um ? ix.push(k, i * N + j + 1, i * N + j) : ix.push(k, i * N + j, i * N + j + 1) }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
  }
  const herzForm = s => { const h = new THREE.Shape(), k = (x, y) => [x * s, (-y - 60) * s]; h.moveTo(...k(0, -28)); h.bezierCurveTo(...k(-9, -45), ...k(-30, -60), ...k(-27, -83)); h.bezierCurveTo(...k(-24, -99), ...k(-7, -98), ...k(0, -85)); h.bezierCurveTo(...k(7, -98), ...k(24, -99), ...k(27, -83)); h.bezierCurveTo(...k(30, -60), ...k(9, -45), ...k(0, -28)); return h };

  /* ---------- Labrador, blickt nach +z ---------- */
  function hund() {
    const F = pap('#cf9a4c'), D = pap('#a86f33'), H = pap('#e6c07c'), S = pap('#1d1416', { roughness: .35 }), g = gr(), k = gr(0, 0, 0, g);
    m(loft([[0, .52, -.43, .04, .05], [0, .52, -.38, .1, .115], [0, .5, -.26, .135, .15], [0, .485, -.08, .125, .135], [0, .475, .08, .135, .155], [0, .48, .21, .148, .175], [0, .5, .31, .12, .15], [0, .53, .37, .06, .08]], 12), F, 0, 0, 0, k);
    m(loft([[0, .37, .02, .05, .02], [0, .345, .12, .085, .04], [0, .36, .24, .085, .05], [0, .41, .345, .05, .04]], 8), H, 0, 0, 0, k);
    const hals = gr(0, .55, .27, k); m(loft([[0, -.06, -.04, .1, .13], [0, .06, .06, .085, .105], [0, .17, .13, .075, .085], [0, .22, .16, .06, .07]], 10), F, 0, 0, 0, hals);
    const band = m(new THREE.TorusGeometry(.092, .015, 6, 16), pap('#3f9a94'), 0, .075, .065, hals); band.rotation.x = -.86; band.scale.y = 1.15; kug(.02, pap('#e8b64a', { metalness: .5, roughness: .4 }), 0, .0, .165, hals, 8);
    const kopf = gr(0, .23, .15, hals); m(loft([[0, .0, -.1, .045, .05], [0, .012, -.07, .082, .08], [0, .018, 0, .096, .09], [0, .008, .06, .082, .08], [0, -.012, .1, .055, .056], [0, -.022, .15, .05, .046], [0, -.026, .2, .046, .042], [0, -.026, .225, .028, .028]], 12), F, 0, 0, 0, kopf);
    m(loft([[0, -.035, .1, .05, .04], [0, -.036, .15, .052, .04], [0, -.036, .205, .046, .036], [0, -.034, .222, .025, .02]], 10), H, 0, 0, 0, kopf);
    const n = kug(.02, S, 0, 0, .226, kopf, 8); n.scale.set(1.25, .85, .8);
    const kiefer = gr(0, -.06, .07, kopf); m(loft([[0, 0, 0, .035, .012], [0, -.006, .07, .034, .012], [0, 0, .125, .022, .01]], 8), D, 0, 0, 0, kiefer); box(.03, .006, .1, pap('#d8606a'), 0, .012, .085, kiefer);
    for (const s of [-1, 1]) {
      kug(.0155, S, s * .057, .04, .074, kopf, 8); kug(.0045, hell('#fff'), s * .06, .047, .087, kopf, 6);
      const o = gr(s * .078, .062, -.02, kopf); m(loft([[0, .012, 0, .012, .03], [s * .022, -.02, .005, .015, .052], [s * .034, -.08, .012, .013, .055], [s * .03, -.128, .02, .008, .03]], 8), D, 0, 0, 0, o); (kopf.ohren ||= []).push(o);
    }
    const beine = []; for (const [x, z, v] of [[-.082, .23, 1], [.082, .23, 1], [-.085, -.29, 0], [.085, -.29, 0]]) {
      const b = gr(x, .43, z, k); m(loft(v ? [[0, .08, 0, .05, .08], [0, -.04, -.005, .047, .06], [0, -.19, 0, .034, .037]] : [[0, .1, 0, .055, .1], [0, -.04, .012, .055, .085], [0, -.18, -.03, .034, .04]], 8), F, 0, 0, 0, b);
      const u = gr(0, -.18, v ? 0 : -.03, b); m(loft(v ? [[0, .02, 0, .034, .036], [0, -.1, .002, .027, .028], [0, -.21, .004, .03, .032]] : [[0, .02, 0, .034, .038], [0, -.06, -.03, .026, .028], [0, -.21, .02, .03, .032]], 8), F, 0, 0, 0, u);
      m(loft([[0, -.228, -.03, .026, .018], [0, -.226, .01, .039, .025], [0, -.232, .06, .034, .018], [0, -.236, .075, .018, .01]], 8), H, 0, 0, v ? 0 : .015, u); beine.push({ b, u, v });
    }
    const rute = gr(0, .57, -.4, k); m(loft([[0, 0, .03, .038, .038], [0, .05, -.09, .034, .034], [0, .13, -.19, .025, .027], [0, .23, -.26, .012, .014]], 8), F, 0, 0, 0, rute);
    let ph = 0, tief = 0; g.traverse(o => { if (o.isMesh) o.frustumCulled = false });
    return { g, kopf, hals, bewege(t, dt, v, art = '') {
      ph += dt * (4 + v * 5.2) * (v > .05 ? 1 : 0); const a = Math.min(1, v / 1.6) * .62;
      beine.forEach(({ b, u, v: vorn }, i) => { const s = Math.sin(ph + ([0, 3].includes(i) ? 0 : Math.PI)); b.rotation.x = -s * a; u.rotation.x = Math.max(0, -Math.cos(ph + ([0, 3].includes(i) ? 0 : Math.PI))) * a * (vorn ? 1.3 : 1.1) });
      k.position.y = v > .05 ? Math.abs(Math.sin(ph)) * .022 : Math.sin(t * 2.4) * .003; k.rotation.z = Math.sin(ph) * a * .04;
      tief += ((art == 'schnueffel' ? 1 : 0) - tief) * Math.min(1, dt * 5); hals.rotation.x = tief * 1.18 + (v > .05 ? .1 : Math.sin(t * 1.1) * .04); kopf.rotation.x = -tief * .35 + Math.sin(t * 17) * .05 * tief; hals.rotation.y = tief * Math.sin(t * 2.3) * .35 + (v < .05 ? Math.sin(t * .7) * .18 * (1 - tief) : 0);
      rute.rotation.y = Math.sin(t * (art ? 17 : 9)) * (art ? .75 : .4); kiefer.rotation.x = art == 'wuff' ? .25 + Math.max(0, Math.sin(t * 19)) * .5 : tief ? .03 : .12 + Math.sin(t * 9) * .07; kopf.ohren.forEach((o, i) => o.rotation.z = (i ? 1 : -1) * (.06 + a * .35 * Math.abs(Math.sin(ph))));
    } };
  }

  /* ---------- Kopf für Kühe und Phantom ---------- */
  function kuhkopf(F, maul, { hoerner = 1, herz = 0, augen, halfter = '#8c5a3a', ohr = '#c98f86' } = {}) {
    const g = gr(), S = pap('#171114', { roughness: .3 });
    m(loft([[0, -.01, -.17, .08, .08], [0, .015, -.11, .15, .14], [0, .02, 0, .165, .155], [0, .005, .13, .135, .13], [0, -.01, .26, .108, .105], [0, -.012, .36, .115, .105]], 12), F, 0, 0, 0, g);
    m(loft([[0, -.012, .31, .1, .092], [0, -.014, .345, .125, .112], [0, -.02, .43, .132, .115], [0, -.02, .485, .1, .085], [0, -.018, .5, .05, .04]], 12), maul, 0, 0, 0, g);
    const kiefer = gr(0, -.09, .12, g); m(loft([[0, 0, 0, .07, .04], [0, -.012, .16, .08, .04], [0, 0, .32, .08, .035], [0, .01, .36, .04, .02]], 10), maul, 0, 0, 0, kiefer);
    for (const s of [-1, 1]) {
      kug(augen ? .043 : .034, augen ? hell(augen) : S, s * (augen ? .128 : .143), .062, augen ? .085 : .055, g, 10); if (augen) kug(.02, S, s * .143, .078, .118, g, 8); else kug(.009, hell('#fff'), s * .168, .08, .075, g, 6);
      const n = kug(.021, S, s * .062, .008, .488, g, 6); n.scale.z = .5;
      const o = gr(s * .14, .05, -.09, g); m(loft([[0, 0, 0, .025, .03], [s * .1, .015, -.01, .02, .072], [s * .2, -.01, -.005, .018, .07], [s * .29, -.05, 0, .006, .015]].map(r => [r[0], r[1], r[2], r[4], r[3]]), 8), F, 0, 0, 0, o); m(loft([[s * .06, .012, .02, .04, .012], [s * .14, .008, .022, .048, .012], [s * .23, -.02, .02, .02, .006]], 6), pap(ohr), 0, 0, 0, o); (g.ohren ||= []).push(o);
      if (hoerner) m(loft([[s * .08, .1, -.11, .032, .032], [s * .17, .14, -.12, .026, .026], [s * .23, .21, -.1, .017, .017], [s * .23, .27, -.07, .004, .004]], 8), pap('#efe2c2'), 0, 0, 0, g);
    }
    if (halfter) { m(loft([[0, -.008, .2, .127, .124], [0, -.008, .235, .122, .119]], 12), pap(halfter), 0, 0, 0, g); for (const s of [-1, 1]) { const b = box(.012, .03, .3, pap(halfter), s * .152, -.02, .07, g); b.rotation.y = -s * .14 } }
    if (herz) { const h = m(new THREE.ExtrudeGeometry(herzForm(.0032), { depth: .012, bevelEnabled: false }), new THREE.MeshStandardMaterial({ color: '#fff', emissive: '#c9d6ff', emissiveIntensity: herz, roughness: 1 }), 0, .172, .02, g); h.rotation.x = -Math.PI / 2 + .1 }
    else { const b = m(loft([[0, .155, -.08, .03, .012], [0, .172, 0, .05, .012], [0, .125, .16, .03, .014], [0, .1, .24, .015, .012]], 8), pap('#f7eedd'), 0, 0, 0, g) }
    const schopf = pap(herz ? '#0d0b12' : '#6d3d22'); for (let i = -2; i < 3; i++) { const b = m(new THREE.ConeGeometry(.028, .13, 5), schopf, i * .035, .13, -.1, g); b.rotation.set(1.2, 0, i * .22) }
    g.kiefer = kiefer; return g;
  }
  function kuh(farbe = '#9c5a2e', fleck = '#f4e9d4') {
    const T = tex(256, 256, (x, w, h) => { x.fillStyle = farbe; x.fillRect(0, 0, w, h); x.fillStyle = fleck; for (let i = 0; i < 7; i++) { const X = rnd() * w, Y = rnd() * h; for (const ox of [-w, 0, w]) { x.beginPath(); for (let a = 0; a < 12; a++) { const r = 20 + rnd() * 18; x.lineTo(X + ox + Math.cos(a / 12 * 6.28) * r, Y + Math.sin(a / 12 * 6.28) * r) } x.fill() } } });
    const F = new THREE.MeshStandardMaterial({ map: T, flatShading: true, roughness: .95 }), E = pap(farbe), M = pap('#e0a79a'), g = gr(), k = gr(0, 0, 0, g);
    m(loft([[0, 1.1, -1.02, .1, .15], [0, 1.08, -.94, .27, .29], [0, 1.04, -.66, .37, .39], [0, .98, -.15, .43, .44], [0, 1.0, .3, .39, .42], [0, 1.06, .6, .3, .37], [0, 1.12, .78, .16, .22]], 14), F, 0, 0, 0, k);
    m(loft([[0, .62, -.72, .1, .06], [0, .55, -.55, .17, .12], [0, .6, -.35, .1, .06]], 10), M, 0, 0, 0, k); for (const [x, z] of [[-.07, -.6], [.07, -.6], [-.07, -.48], [.07, -.48]]) zyl(.02, .014, .09, M, x, .43, z, k, 6);
    for (const [x, z, v] of [[-.23, .5, 1], [.23, .5, 1], [-.24, -.72, 0], [.24, -.72, 0]]) { m(loft([[x, .95, z, .12, .17], [x, .66, z, .09, .11], [x, .42, z + (v ? .01 : -.05), .062, .068], [x, .14, z, .05, .055], [x, .09, z, .06, .068]], 8), E, 0, 0, 0, k); zyl(.062, .075, .1, pap('#2b2220'), x, .05, z + .01, k, 8) }
    const hals = gr(0, 1.14, .6, k); m(loft([[0, -.06, -.1, .22, .3], [0, .08, .16, .17, .24], [0, .2, .38, .135, .17], [0, .25, .47, .1, .12]], 12), E, 0, 0, 0, hals);
    const kopf = kuhkopf(E, M); kopf.position.set(0, .27, .5); hals.add(kopf); const glocke = gr(0, -.02, .32, hals); zyl(.03, .07, .12, pap('#d9a441', { metalness: .55, roughness: .4 }), 0, -.06, 0, glocke, 8);
    const schw = gr(0, 1.2, -1.0, k); m(loft([[0, .02, .02, .035, .035], [0, -.1, -.08, .025, .025], [0, -.6, -.07, .016, .016]], 6), E, 0, 0, 0, schw); m(loft([[0, -.56, -.07, .02, .02], [0, -.72, -.06, .05, .05], [0, -.85, -.06, .01, .01]], 6), pap('#4a2a1a'), 0, 0, 0, schw);
    const ph = rnd() * 9; return { g, kopf, hals, bewege(t, frisst) { t += ph; kopf.rotation.x = .55 + Math.sin(t * .8) * .05; hals.rotation.x = (frisst ? .85 : .1) + Math.sin(t * .6) * .05; hals.rotation.y = Math.sin(t * .37) * .28 * (frisst ? .3 : 1); kopf.kiefer.rotation.x = .06 + Math.max(0, Math.sin(t * 5)) * .16; kopf.kiefer.position.x = Math.sin(t * 5) * .012; schw.rotation.z = Math.sin(t * 1.9) * .35; kopf.ohren.forEach((o, i) => o.rotation.z = Math.sin(t * 2.3 + i * 2) > .93 ? (i ? .4 : -.4) : 0); k.scale.y = 1 + Math.sin(t * 1.5) * .006 } };
  }

  /* ---------- Phantom: Kuh im Umhang ---------- */
  function phantom() {
    const g = gr(), C = pap('#0b0716', { side: 2, roughness: 1, emissive: '#0a0b22', emissiveIntensity: .6 }), R = pap('#5e0a18', { side: 2 }), F = pap('#08070d', { roughness: 1 }), k = gr(0, 0, 0, g);
    m(loft([[0, .0, 0, .62, .55, .09], [0, .35, 0, .52, .45, .08], [0, .85, 0, .4, .33, .06], [0, 1.22, 0, .33, .26, .03], [0, 1.4, 0, .17, .15, 0]], 42), C, 0, 0, 0, k);
    for (const s of [-1, 1]) { const f = new THREE.Shape([[0, 0], [s * .36, .5], [s * .1, .34]].map(a => new THREE.Vector2(...a))), o = m(new THREE.ExtrudeGeometry(f, { depth: .02, bevelEnabled: false }), R, s * .06, 1.2, -.03, k); o.rotation.y = -s * .5 }
    box(.12, .05, .03, pap('#e8b64a', { metalness: .5, roughness: .4 }), 0, 1.3, .17, k);
    const kopf = kuhkopf(F, pap('#15131b'), { hoerner: 0, herz: .75, augen: '#ffe9a0', halfter: '#3f9a94', ohr: '#1c121c' }); kopf.position.set(0, 1.6, .02); kopf.scale.setScalar(1.12); kopf.rotation.x = .85; k.add(kopf);
    const licht = new THREE.Sprite(new THREE.SpriteMaterial({ map: schein, color: '#8fa8ff', transparent: true, opacity: .5, toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending })); licht.scale.set(2.6, 2.6, 1); licht.position.set(0, 1.55, -.3); k.add(licht);
    return { g, k, kopf, bewege(t) { k.position.y = Math.sin(t * 1.7) * .03; k.rotation.z = Math.sin(t * 1.1) * .035; kopf.rotation.z = Math.sin(t * .9) * .12; kopf.ohren.forEach((o, i) => o.rotation.z = Math.sin(t * 3 + i) * .12) } };
  }
  const schein = tex(128, 128, (x, w) => { const g = x.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.12, 'rgba(255,255,255,.55)'); g.addColorStop(.45, 'rgba(255,255,255,.14)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, w) }, 0);

  function huhn(f = '#f3e6cf') {
    const F = pap(f), g = gr(); m(loft([[0, .2, -.2, .02, .05], [0, .17, -.12, .08, .09], [0, .14, 0, .11, .11], [0, .17, .1, .08, .1], [0, .25, .15, .05, .06], [0, .33, .16, .035, .035]], 10), F, 0, 0, 0, g); kug(.05, F, 0, .34, .17, g, 8); const s = m(new THREE.ConeGeometry(.018, .05, 5), pap('#e8a13a'), 0, .335, .235, g); s.rotation.x = Math.PI / 2;
    for (let i = 0; i < 3; i++) kug(.018, pap('#d02f2f'), 0, .395 - i * .006, .19 - i * .028, g, 6); kug(.014, pap('#d02f2f'), 0, .295, .215, g, 6); const fl = []; for (const x of [-1, 1]) { kug(.008, pap('#111'), x * .04, .35, .2, g, 6); const w = gr(x * .095, .2, .03, g); m(loft([[0, 0, .04, .012, .05], [x * .01, -.02, -.06, .014, .07], [x * .01, .0, -.16, .006, .02]], 8), pap('#d9b98a'), 0, 0, 0, w); fl.push([w, x]) }
    return { g, bewege(t, flug) { fl.forEach(([w, x]) => w.rotation.z = flug ? x * (.8 + Math.sin(t * 34) * .8) : 0); g.rotation.x = flug ? -.2 : Math.max(0, Math.sin(t * 1.3)) * .06 } };
  }
  function maus() { const g = gr(), F = pap('#8f8791'); m(loft([[0, .025, -.05, .01, .01], [0, .03, -.02, .026, .028], [0, .028, .03, .02, .022], [0, .022, .06, .005, .005]], 8), F, 0, 0, 0, g); for (const s of [-1, 1]) kug(.013, pap('#d9a0a6'), s * .018, .05, .02, g, 6); m(loft([[0, .02, -.05, .004, .004], [0.02, .02, -.13, .002, .002]], 5), pap('#d9a0a6'), 0, 0, 0, g); return g }

  /* ---------- Trecker, blickt nach -z ---------- */
  function trecker() {
    const g = gr(), R = pap('#b3262c', { roughness: .5 }), G = pap('#2a2a30', { roughness: .7 }), W = pap('#f1dfb8'), Ch = pap('#aeb9c6', { metalness: .6, roughness: .35 }), Gu = pap('#1c1b20');
    box(.72, .55, 1.5, R, 0, 1.0, -.85, g); m(loft([[0, 1.28, -1.6, .34, .08], [0, 1.31, -1.2, .36, .1], [0, 1.31, -.1, .36, .1]], 10), R, 0, 0, 0, g); box(.6, .5, .05, G, 0, .98, -1.62, g); for (let i = 0; i < 6; i++) box(.03, .44, .03, Ch, -.24 + i * .096, .98, -1.65, g); box(.5, .3, 1.6, G, 0, .62, -.7, g);
    box(.74, .1, .9, G, 0, .72, .35, g); box(.6, .5, .3, R, 0, .95, -.02, g); box(.5, .1, .42, Gu, 0, 1.05, .55, g); const l = box(.5, .42, .08, Gu, 0, 1.27, .78, g); l.rotation.x = -.15;
    const lr = m(new THREE.TorusGeometry(.19, .022, 8, 22), Gu, 0, 1.42, .16, g); lr.rotation.x = -.95; const ls = zyl(.02, .02, .4, Ch, 0, 1.28, .04, g, 8); ls.rotation.x = .62; zyl(.035, .035, .75, Ch, .22, 1.68, -.7, g, 10); zyl(.05, .05, .22, G, .22, 1.62, -.7, g, 10);
    const rad = (r, b, x, z) => { const o = gr(x, r, z, g); o.rotation.z = Math.PI / 2; m(new THREE.CylinderGeometry(r, r, b, 26), Gu, 0, 0, 0, o); for (const s of [-1, 1]) { zyl(r * .6, r * .6, .02, W, 0, s * b * .5, 0, o, 20); zyl(r * .5, r * .5, .03, R, 0, s * b * .5, 0, o, 18); zyl(r * .14, r * .14, .06, Ch, 0, s * b * .52, 0, o, 8) } const n = Math.round(r * 26); for (let i = 0; i < n; i++) { const a = i / n * 6.283, s = box(.05, b * 1.06, .07, Gu, Math.cos(a) * r, 0, Math.sin(a) * r, o); s.rotation.y = -a } return o };
    rad(.72, .34, -.62, .5); rad(.72, .34, .62, .5); rad(.4, .2, -.52, -1.25); rad(.4, .2, .52, -1.25);
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const a = -.5 + i * .42, b = box(.4, .04, .36, R, s * .62, .72 + Math.cos(a) * .82, .5 + Math.sin(a) * .82, g); b.rotation.x = a }
    const L = []; for (const s of [-1, 1]) { const o = zyl(.12, .09, .14, Ch, s * .3, 1.36, -1.5, g, 14); o.rotation.x = Math.PI / 2; const gl = zyl(.1, .1, .02, new THREE.MeshBasicMaterial({ color: '#5a5648' }), s * .3, 1.36, -1.58, g, 14); gl.rotation.x = Math.PI / 2; const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: schein, color: '#ffe9b0', transparent: true, opacity: 0, toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending })); sp.position.set(s * .3, 1.36, -1.66); sp.scale.set(1.3, 1.3, 1); g.add(sp); L.push([gl, sp]) }
    return { g, an(k) { L.forEach(([a, b]) => { a.material.color.set(k ? '#fff6d8' : '#5a5648'); b.material.opacity = k * .75 }) } };
  }

  /* ---------- Zutaten und Kleinkram ---------- */
  const kopfsalat = (g, n, r, f) => { for (let i = 0; i < n; i++) { const a = i * 2.4, k = i / n, b = m(loft([[0, 0, 0, .02, .008], [0, .05, .05 + r * .4 * (1 - k * .5), .07, .012], [0, .1 + k * .07, r * (1 - k * .6), .05, .01], [0, .13 + k * .08, r * (.85 - k * .6), .01, .004]], 6), pap(f[i % f.length]), 0, .01, 0, g); b.rotation.y = a } };
  const zweig = (g, f, n = 14) => { for (let j = 0; j < 3; j++) { const s = gr((j - 1) * .035, 0, 0, g); s.rotation.z = (1 - j) * .32; zyl(.006, .008, .26, pap('#4a7a3a'), 0, .13, 0, s, 5); for (let i = 0; i < n / 2; i++) { const b = m(loft([[0, 0, 0, .006, .004], [0, .01, .035, .026, .006], [0, 0, .075, .003, .002]], 6), pap(f[i % f.length]), 0, .07 + i * .03, 0, s); b.rotation.set(-.3, i * 2.4 + j, 0) } } };
  const kugelig = (r, f, y = 1, o = {}) => { const g = gr(), k = kug(r, pap(f, { roughness: .5, flatShading: false, ...o }), 0, r * y, 0, g, 18); k.scale.y = y; return g };
  const MEHR = {
    zitrone() { const g = kugelig(.09, '#f2c81f', .95); g.children[0].scale.x = 1.3; for (const s of [-1, 1]) { const c = m(new THREE.ConeGeometry(.03, .05, 8), pap('#e3b515'), s * .125, .086, 0, g); c.rotation.z = -s * 1.571 } return g },
    limette() { const g = kugelig(.085, '#7fb53a', .95); g.children[0].scale.x = 1.18; const c = m(new THREE.ConeGeometry(.022, .035, 8), pap('#5f9030'), .105, .08, 0, g); c.rotation.z = -1.571; return g },
    farfalle() { const g = gr(); for (let i = 0; i < 4; i++) { const n = gr((i % 2 - .5) * .13, .04 + (i > 1 ? .055 : 0), (i > 1 ? 0 : .06) - i * .02, g); n.rotation.set(.3 * (i - 1), i * 1.1, .2); for (const s of [-1, 1]) m(loft([[0, 0, 0, .012, .02], [s * .045, .008, 0, .04, .008], [s * .09, -.004, 0, .055, .008], [s * .1, 0, 0, .05, .004]].map(r => [r[0], r[1], r[2], r[4], r[3]]), 8), pap(i % 2 ? '#f0c465' : '#e6b450'), 0, 0, 0, n); kug(.02, pap('#d9a243'), 0, 0, 0, n, 6) } return g },
    ingwer() { const g = gr(), F = pap('#d3a86b'), D = pap('#e8d08a'); for (const r of [[[-.13, .05, 0, .02, .02], [-.09, .055, 0, .05, .05], [0, .06, .01, .055, .05], [.09, .055, 0, .045, .045], [.14, .05, 0, .02, .02]], [[-.02, .07, 0, .035, .035], [-.05, .13, .01, .04, .035], [-.07, .18, .01, .03, .03]], [[.05, .06, .02, .03, .03], [.09, .08, .08, .036, .034], [.11, .09, .12, .02, .02]]]) m(loft(r.map(a => [a[0], a[1], a[2], a[4], a[3]]), 8), F, 0, 0, 0, g); const s = zyl(.029, .029, .006, D, -.072, .187, .01, g, 10); s.rotation.z = .3; return g },
    chili() { const g = gr(); for (const s of [-1, 1]) { const c = gr(s * .03, .02, s * .02, g); c.rotation.y = s * .5; m(loft([[-.1, .035, 0, .02, .02], [-.05, .035, 0, .032, .032], [.02, .035, .01, .026, .026], [.09, .05, .03, .014, .014], [.13, .075, .04, .002, .002]].map(a => [a[0], a[1], a[2], a[3], a[4]]), 9), pap('#cf2a20', { roughness: .4 }), 0, 0, 0, c); zyl(.018, .024, .02, pap('#4b8f3f'), -.108, .036, 0, c, 8).rotation.z = 1.571; const st = zyl(.005, .007, .06, pap('#4b8f3f'), -.14, .046, 0, c, 5); st.rotation.z = 1.2 } return g },
    zwiebel() { const g = gr(); m(new THREE.LatheGeometry([[0, 0], [.05, .008], [.1, .05], [.105, .09], [.07, .14], [.022, .175], [.016, .22], [.024, .24]].map(a => new THREE.Vector2(...a)), 14), pap('#9c3560', { roughness: .5 }), 0, 0, 0, g); for (let i = 0; i < 6; i++) { const f = zyl(.002, .003, .03, pap('#d9c49a'), Math.cos(i) * .015, -.004, Math.sin(i) * .015, g, 4); f.rotation.z = Math.cos(i) } return g },
    kokos() { const g = gr(), h = m(new THREE.SphereGeometry(.12, 14, 8, 0, 6.283, 1.571, 1.571), pap('#6d4327', { side: 2 }), -.05, .12, 0, g); h.rotation.z = -.35; const w = zyl(.117, .117, .008, pap('#fdfaf2'), -.05, .121, 0, g, 18); w.rotation.z = -.35; const i = zyl(.085, .085, .006, pap('#e4e2da'), -.048, .126, 0, g, 18); i.rotation.z = -.35; kug(.095, pap('#7a4c2c'), .13, .09, -.03, g, 10); return g },
    curry() { const g = gr(); zweig(g, ['#3f7d35', '#5b9a45'], 18); return g }, minze() { const g = gr(); zweig(g, ['#4fae83', '#7fd0a5'], 16); return g },
    aubergine() { const g = gr(); m(loft([[-.15, .07, 0, .03, .03], [-.11, .075, 0, .068, .068], [-.03, .072, 0, .075, .075], [.06, .062, 0, .056, .056], [.12, .06, 0, .04, .04], [.14, .06, 0, .02, .02]], 12), pap('#4c2160', { roughness: .32, flatShading: false }), 0, 0, 0, g); for (let i = 0; i < 5; i++) { const b = m(new THREE.ConeGeometry(.022, .08, 4), pap('#5a8a3f'), .1, .06 + Math.sin(i * 1.257) * .042, Math.cos(i * 1.257) * .042, g); b.rotation.z = 1.4 } zyl(.01, .014, .06, pap('#5a8a3f'), .16, .062, 0, g, 6).rotation.z = 1.45; return g },
    granat() { const g = kugelig(.11, '#c22f45', .95); for (let i = 0; i < 6; i++) { const c = m(new THREE.ConeGeometry(.013, .05, 4), pap('#a82539'), Math.cos(i * 1.047) * .026, .225, Math.sin(i * 1.047) * .026, g); c.rotation.set(Math.sin(i * 1.047) * .35, 0, -Math.cos(i * 1.047) * .35) } return g },
    feige() { const g = gr(); for (const [x, z] of [[-.06, 0], [.07, .02]]) m(new THREE.LatheGeometry([[0, 0], [.05, .01], [.072, .05], [.055, .1], [.02, .145], [.012, .17], [0, .172]].map(a => new THREE.Vector2(...a)), 12), pap(x < 0 ? '#5b2f62' : '#7a3f6d'), x, 0, z, g); return g },
    salat() { const g = gr(); kug(.07, pap('#cfe79a'), 0, .08, 0, g, 9); kopfsalat(g, 14, .16, ['#6fae3f', '#8cc653', '#a9d86c']); return g },
    gurke() { const g = gr(); m(loft([[-.17, .05, 0, .02, .02], [-.15, .05, 0, .044, .044], [0, .052, 0, .05, .05, .02], [.13, .05, 0, .046, .046], [.165, .05, 0, .02, .02]], 12), pap('#3f7d35', { roughness: .5 }), 0, 0, 0, g); const s = zyl(.047, .047, .014, pap('#d8edb0'), .15, .055, .1, g, 14); s.rotation.x = 1.2; zyl(.049, .049, .01, pap('#3f7d35'), .15, .053, .096, g, 14).rotation.x = 1.2; return g },
    broetchen() { const g = gr(); m(new THREE.LatheGeometry([[0, 0], [.115, 0], [.125, .025], [.12, .045], [0, .045]].map(a => new THREE.Vector2(...a)), 18), pap('#d99a4e'), 0, 0, 0, g); m(new THREE.LatheGeometry([[0, .05], [.125, .05], [.13, .08], [.1, .13], [.05, .155], [0, .16]].map(a => new THREE.Vector2(...a)), 18), pap('#cf8a3c'), 0, 0, 0, g); for (let i = 0; i < 16; i++) { const a = i * 2.4, r = .02 + i * .0055, k = kug(.008, pap('#fbeecb'), Math.cos(a) * r, .163 - r * r * 4.2, Math.sin(a) * r, g, 5); k.scale.set(1, .6, 1.6) } return g }
  };
  const Z = {
    tomate() { const g = gr(), k = kug(.115, pap('#d8342b', { roughness: .45, flatShading: false }), 0, .1, 0, g, 18); k.scale.y = .86; for (let i = 0; i < 5; i++) { const b = m(new THREE.ConeGeometry(.02, .09, 4), pap('#4b8f3f'), Math.cos(i * 1.257) * .035, .2, Math.sin(i * 1.257) * .035, g); b.rotation.set(Math.sin(i * 1.257) * 1.35, 0, -Math.cos(i * 1.257) * 1.35) } zyl(.007, .009, .05, pap('#3b6f31'), 0, .22, 0, g, 6); return g },
    pilz() { const g = gr(); m(new THREE.LatheGeometry([[0, 0], [.05, 0], [.042, .05], [.036, .11], [0, .11]].map(a => new THREE.Vector2(...a)), 14), pap('#f3e4c8'), 0, 0, 0, g); m(new THREE.LatheGeometry([[0, .1], [.09, .095], [.12, .11], [.105, .16], [.06, .2], [0, .215]].map(a => new THREE.Vector2(...a)), 16), pap('#b98456'), 0, 0, 0, g); return g },
    knoblauch() { const g = gr(); for (let i = 0; i < 7; i++) m(loft([[Math.cos(i * .9) * .05, .01, Math.sin(i * .9) * .05, .02, .02], [Math.cos(i * .9) * .065, .06, Math.sin(i * .9) * .065, .045, .045], [Math.cos(i * .9) * .035, .13, Math.sin(i * .9) * .035, .03, .03], [0, .2, 0, .012, .012]], 8), pap(i % 2 ? '#f7efe2' : '#eadfe6'), 0, 0, 0, g); zyl(.008, .014, .08, pap('#d8c7a8'), 0, .22, 0, g, 6); return g },
    kaese() { const g = gr(), s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(.3, -.11); s.absarc(0, 0, .32, -.36, .36, false); s.lineTo(0, 0); const k = m(new THREE.ExtrudeGeometry(s, { depth: .14, bevelEnabled: false }), pap('#f2c53d'), -.15, .0, 0, g); k.rotation.x = -Math.PI / 2; for (const [x, y, r] of [[-.02, .05, .025], [.05, .1, .018], [.08, .04, .022], [-.06, .1, .014]]) { const l = kug(r, pap('#c9942a'), x, y, .045 + x * .37 + .002, g, 8); l.scale.z = .3 } return g },
    ...MEHR,
    basilikum() { const g = gr(); zyl(.1, .075, .13, pap('#c4633d'), 0, .065, 0, g, 12); zyl(.11, .11, .03, pap('#d37a4e'), 0, .14, 0, g, 12); for (let i = 0; i < 16; i++) { const a = i * 2.4, r = .03 + (i % 4) * .025, b = m(loft([[0, 0, 0, .008, .006], [0, .012, .05, .036, .008], [0, 0, .11, .004, .003]], 6), pap(i % 2 ? '#4b8f3f' : '#69ab4e'), Math.cos(a) * r * .5, .17 + (i % 5) * .028, Math.sin(a) * r * .5, g); b.rotation.set(-.35, -a + 1.57, 0) } return g }
  };
  return { rnd, tex, pap, hell, m, gr, box, zyl, kug, loft, herzForm, hund, kuh, phantom, huhn, maus, trecker, Z, schein, korn };
})();
