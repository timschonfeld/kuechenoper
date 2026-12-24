'use strict';
/* Das Phantom der Küchenoper – Ablauf, Suche, Schneiden, Finale, Gutschein */
const $ = q => document.querySelector(q), cv = $('#c'), X = cv.getContext('2d'), rahmen = $('#rahmen');
const TAU = Math.PI * 2, klemm = (v, a, b) => Math.max(a, Math.min(b, v)), misch = (a, b, t) => a + (b - a) * t, zuf = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const weich = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2, feder = t => t >= 1 ? 1 : 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);
const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
let s = 1, VW = 390, VH = 844, links = 0, oben = 0, dpr = 1, zeit = 0;

/* ---- Bilder ---- */
const B = {};
const lade = n => B[n] || (B[n] = new Promise(ok => { let v = 0; const los = () => { const i = new Image(); i.onload = () => { B[n] = i; ok(i) }; i.onerror = () => ++v < 6 ? setTimeout(los, 500 * v) : (setTimeout(() => delete B[n], 3000), ok()); i.src = 'bilder/' + n + '.webp' }; los() }));
const ladeAlle = l => Promise.all(l.map(lade));
// Wie ladeAlle, zeigt aber nach kurzer Zeit einen Hinweis, wenn die Verbindung langsam ist
const brauche = async l => { const t = setTimeout(() => zeig('#warten'), 450); await ladeAlle(l); clearTimeout(t); zeig('#warten', false) };
const raumBilder = r => { const R = RUNDEN[r]; return [R.raum, R.raum + '_d', R.kul[0], R.kul[0] + '_d', R.spur[0], R.spur[0] + '_d', 'schleife', 'w_akt' + (r + 1), ...({ truhe: ['truhe_auf', 'truhe_zu'], kiste: ['kiste'], schachtel: ['schachtel_u', 'schachtel_d'] }[R.beh[0]]).flatMap(n => [n, n + '_d'])] };
const LUNA = ['strahl', 'schein', 'luna_k', 'luna_arm', 'luna_kopf', 'luna_kopf2', 'leni', 'leni2', 'w_luna', 'w_finale'], kuechenBilder = w => ['bg_' + w, 'g_' + w, 'cloche', ...KUECHE[w].fund.concat(KUECHE[w].mehr).map(z => 'z_' + z)];
// Zeichnet ein Bild so, dass sein Nullpunkt auf x,y liegt
function mal(n, x, y, q = 1, r = 0, a = 1, k = X, qy = Math.abs(q)) {
  const i = B[n], m = BILDER[n]; if (!m || !i || !i.width) { if (m && !i) lade(n); return }
  k.save(); k.translate(x, y); if (r) k.rotate(r); if (q !== 1 || qy !== 1) k.scale(q, qy); if (a < 1) k.globalAlpha *= Math.max(0, a); k.drawImage(i, m[2], m[3], m[0], m[1]); k.restore();
}
function groesse() {
  const w = innerWidth, h = innerHeight; let rw = Math.min(w, h * .8); rahmen.style.width = rw + 'px'; rahmen.style.height = h + 'px';
  VH = klemm(h / rw * 390, 700, 900); s = h / VH; VW = rw / s; links = 195 - VW / 2; oben = 844 - VH;
  dpr = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(rw * dpr); cv.height = Math.round(h * dpr); if (szene.neu) szene.neu();
}

/* ---- Papierschnipsel ---- */
let teile = [];
const schnipsel = (x, y, n, farben, v = 260) => { for (let i = 0; i < (ruhig ? n / 3 : n); i++) { const a = zuf(TAU), w = zuf(.3, 1) * v; teile.push({ x, y, vx: Math.cos(a) * w, vy: Math.sin(a) * w - v * .35, r: zuf(TAU), vr: zuf(-9, 9), g: zuf(3, 6.5), f: farben[i % farben.length], t: zuf(.7, 1.5) }) } if (teile.length > 260) teile.splice(0, teile.length - 260) };
function teileMal(dt) {
  teile = teile.filter(p => (p.t -= dt) > 0);
  for (const p of teile) { p.vy += 520 * dt; p.vx *= 1 - dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; X.save(); X.translate(p.x, p.y); X.rotate(p.r); X.globalAlpha = Math.min(1, p.t * 3); X.fillStyle = 'rgba(20,0,10,.25)'; X.fillRect(-p.g + 1, -p.g * .6 + 2, p.g * 2, p.g * 1.2); X.fillStyle = p.f; X.fillRect(-p.g, -p.g * .6, p.g * 2, p.g * 1.2 * Math.abs(Math.cos(p.r * 1.7)) + .8); X.restore() }
}
const BUNT = ['#fff4d6', '#b51d32', '#4f9a95', '#f2c21f', '#e98aa0'];

/* ---- Wischspur mit Messer ---- */
let spur = [], finger = { x: 195, y: 400, an: false };
function spurMal() {
  const j = performance.now(); spur = spur.filter(p => j - p.t < 170); if (spur.length < 2) return;
  X.save(); X.lineCap = 'round'; for (const [w, f] of [[13, 'rgba(255,226,150,.35)'], [7, 'rgba(255,246,214,.9)'], [2.5, '#fff']]) for (let i = 1; i < spur.length; i++) { X.lineWidth = w * i / spur.length; X.strokeStyle = f; X.beginPath(); X.moveTo(spur[i - 1].x, spur[i - 1].y); X.lineTo(spur[i].x, spur[i].y); X.stroke() } X.restore();
  const a = spur[Math.max(0, spur.length - 4)], b = spur[spur.length - 1]; mal('messer', b.x, b.y, .46, Math.atan2(b.y - a.y, b.x - a.x) + Math.PI);
}
const abstand = (px, py, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, l = dx * dx + dy * dy, t = l ? klemm(((px - a.x) * dx + (py - a.y) * dy) / l, 0, 1) : 0; return Math.hypot(px - a.x - t * dx, py - a.y - t * dy) };

/* ---- Eingabe ---- */
const punkt = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / s + links, y: (e.clientY - r.top) / s + oben, t: performance.now() } };
let zeiger = null, runter = null;
cv.addEventListener('pointerdown', e => { Ton.wecken(); if (zeiger !== null) return; zeiger = e.pointerId; try { cv.setPointerCapture(zeiger) } catch (x) { } const p = punkt(e); finger = { ...p, an: true }; runter = p; spur = [p]; szene.runter && szene.runter(p) });
cv.addEventListener('pointermove', e => {
  if (e.pointerId !== zeiger) return; for (const q of (e.getCoalescedEvents ? e.getCoalescedEvents() : [e]).concat(e)) {
    const p = punkt(q), a = spur[spur.length - 1] || p; if (Math.hypot(p.x - a.x, p.y - a.y) < 1) continue; spur.push(p); const alt = spur.find(z => p.t - z.t < 90) || a; vor < .3 && szene.zug && szene.zug(a, p, Math.hypot(p.x - alt.x, p.y - alt.y)); Object.assign(finger, p)
  }
});
const hoch = e => { if (e.pointerId !== zeiger) return; zeiger = null; finger.an = false; const p = punkt(e); if (e.type === 'pointerup' && runter && Math.hypot(p.x - runter.x, p.y - runter.y) < 14 && p.t - runter.t < 600 && vor < .3) { if (dialogOk && !(szene.durch && szene.durch())) dialogOk(); else szene.tipp && szene.tipp(p) } szene.hoch && szene.hoch(p) };
cv.addEventListener('pointerup', hoch); cv.addEventListener('pointercancel', hoch);
addEventListener('pointerup', () => Ton.wecken(), true); addEventListener('touchend', () => Ton.wecken(), true);
document.addEventListener('contextmenu', e => e.target.tagName !== 'INPUT' && e.preventDefault()); document.addEventListener('gesturestart', e => e.preventDefault());

/* ---- Oberfläche ---- */
const zeig = (id, an = true) => $(id).classList.toggle('weg', !an);
function tonKnopf() { $('#ton').innerHTML = `<svg viewBox="0 0 24 24" fill="#3a0a16" stroke="#3a0a16" stroke-width="2" stroke-linecap="round"><path d="M3 9h4l5-5v16l-5-5H3z"/>${Ton.stumm ? '<path d="M16 9l6 6M22 9l-6 6" fill="none"/>' : '<path d="M15.500 9c1.600 1.700 1.600 4.300 0 6M18.500 6c3.300 3.400 3.300 8.600 0 12" fill="none"/>'}</svg>`; $('#ton').setAttribute('aria-pressed', Ton.stumm); zeig('#stumm-hinweis', Ton.stumm) }
$('#ton').onclick = () => { Ton.wecken(); Ton.schalten(); tonKnopf() }; tonKnopf();
let dialogOk = null, dialogReihe = Promise.resolve();
const dialogZu = () => { const f = dialogOk; dialogOk = null; zeig('#dialog', false); if (f) f(true) };
const sag = (wer, text) => dialogReihe = dialogReihe.then(() => dialogZeigen(wer, text));
const dialogZeigen = (wer, text) => new Promise(ok => { const d = $('#dialog'); d.querySelector('b').textContent = wer; d.querySelector('b').style.display = wer ? '' : 'none'; d.querySelector('span').textContent = text; d.classList.add('weg'); void d.offsetWidth; d.classList.remove('weg'); const ab = performance.now(); dialogOk = still => { if (still === true) return ok(); if (performance.now() - ab < 320) return; dialogOk = null; d.classList.add('weg'); Ton.klick(); ok() } });
$('#dialog').onclick = () => dialogOk && dialogOk();
const warte = t => new Promise(ok => { const ende = zeit + t, f = () => zeit >= ende ? (warter.delete(f), ok()) : 0; warter.add(f) }), warter = new Set();
const spaeter = (t, f) => warte(t).then(f);
const auftrag = t => { $('#auftrag').textContent = t };
function plaetze(z, n) { $('#plaetze').innerHTML = z.map((k, i) => i < n ? `<span class="da"><img alt="" src="bilder/z_${k}.webp"></span>` : '<span>?</span>').join('') }

/* ---- Vorhang als Übergang ---- */
let vor = 1, vorZiel = 1, vorOk = null;
const vorhang = z => new Promise(ok => { vorZiel = z; if (vor === z) return ok(); vorOk = ok });
function vorhangMal(dt) {
  if (vor !== vorZiel) { vor = vorZiel > vor ? Math.min(vorZiel, vor + dt / .75) : Math.max(vorZiel, vor - dt / .85); if (vor === vorZiel && vorOk) { const f = vorOk; vorOk = null; f() } }
  if (vor <= 0) return; const w = (1 - weich(vor)) * 345, b = Math.sin(zeit * 1.6) * 2;
  X.save(); X.translate(195 + 8 - 330 - w + b, 0); mal('zu', 0, 0); X.restore(); X.save(); X.translate(195 - 8 + 330 + w + b, 0); X.scale(-1, 1); mal('zu', 0, 0); X.restore();
}

/* ---- Spielstand ---- */
const KEY = 'kuechenoper-1'; let stand = {}; try { stand = JSON.parse(localStorage.getItem(KEY)) || {} } catch (e) { }
const merke = o => { Object.assign(stand, o); try { localStorage.setItem(KEY, JSON.stringify(stand)) } catch (e) { } };

/* ---- Küchen ---- */
const FLEISCH = { tomate: '#ef6a50', basilikum: '#8fce6d', knoblauch: '#fffaf0', pilz: '#f6e9d0', zitrone: '#fbe88a', farfalle: '#f8dc93', chili: '#ffd0a0', ingwer: '#f6e08f', zwiebel: '#f6dcec', kokos: '#ffffff', limette: '#dff0a6', curry: '#9ccf7c', aubergine: '#f3ecc8', granat: '#ff6f86', minze: '#b8efd4', feige: '#f08a8a', salat: '#e4f6b8', gurke: '#e2f3bd', kaese: '#fffbe9', broetchen: '#fff0c8' };
const KUECHE = {
  it: { name: 'Italienisch', fund: ['knoblauch', 'tomate', 'basilikum'], mehr: ['pilz', 'zitrone', 'farfalle'] },
  in: { name: 'Indisch', fund: ['ingwer', 'chili', 'zwiebel'], mehr: ['kokos', 'limette', 'curry'] },
  or: { name: 'Orientalisch', fund: ['aubergine', 'granat', 'minze'], mehr: ['feige', 'zitrone', 'knoblauch'] },
  bu: { name: 'Burger', fund: ['zwiebel', 'gurke', 'kaese'], mehr: ['tomate', 'salat', 'broetchen'] }
};
const NAME = { tomate: 'die Tomate', basilikum: 'das Basilikum', knoblauch: 'der Knoblauch', ingwer: 'der Ingwer', chili: 'die Chili', zwiebel: 'die rote Zwiebel', aubergine: 'die Aubergine', granat: 'der Granatapfel', minze: 'die Minze', gurke: 'die Gurke', kaese: 'der Halloumi' };
const GEMEIN = ['titel', 'zu', 'hundkopf', 'hund', 'laterne', 'messer', 'vor_l', 'vor_r', 'volant', 'giebel', 'graben', 'graben_v', 'besen', 'hals', 'kelle', 'note1', 'note2', 'w_bravo', 'w_bravissimo', 'w_naja', 'w_da_capo', 'phantom', 'phantomklein', 'herz'];

/* ================= Titel ================= */
let szene = {
  mal() { X.fillStyle = '#5d0a18'; X.fillRect(links, oben, VW, VH) },
  drueber() { const y = oben + VH * .33, w = Math.min(1.08, VW / 385); mal('titel', 195, y + Math.sin(zeit * 1.3) * 3, w, Math.sin(zeit * .9) * .012); const g = klemm((zeit - .6) / .5, 0, 1); mal('hundkopf', 195 + Math.sin(zeit * .7) * 18, 850 - 64 * weich(g) + Math.abs(Math.sin(zeit * 2.2)) * -4, 1.05, Math.sin(zeit * 1.1) * .09) }
};

/* ================= Suche hinter der Bühne ================= */
const RUNDEN = [
  { raum: 'raum1', kul: ['kulisse', 128, 245], ph: [296, 405], klein: [300, 545], start: 60, spur: ['spur', 365, 668], beh: ['truhe', 505, 636], ruf: 'Such mit der Laterne eine Spur!',
    sage: 'Hufabdrücke! Große und kleine. Mitten in einem Opernhaus.', behText: 'Die Truhe ist zugebunden. Schneid das Seil durch!',
    deko: [[112, 196, 48, 'Der Mond ist aus Pappe. Er hängt trotzdem sehr überzeugend.'], [505, 176, 60, 'Eine Wolke. Regnet nur Konfetti.'], [298, 330, 34, 'Die Leiter führt nach oben. Dort ist es auch dunkel.'], [605, 575, 50, 'Leere Kisten. Es riecht nach Heu.'], [470, 410, 62, 'Ein Baum von hinten. Sehr flach, der Baum.']] },
  { raum: 'raum2', kul: ['kulisse2', 545, 245], ph: [548, 405], klein: [545, 545], start: 330, spur: ['blatt', 170, 655], beh: ['kiste', 338, 405], ruf: 'Noch eine Spur. Der Hund riecht schon etwas.',
    sage: 'Ein Stück der Partitur! Angeknabbert. Das war keine Maus.', behText: 'Eine Kiste hängt am Seil. Schneid es durch!',
    deko: [[82, 235, 40, 'Die Krone der Königin der Nacht. Steht dir.'], [238, 215, 36, 'Auf dem Globus ist nur eine Weide eingezeichnet.'], [212, 340, 46, 'Das Grammophon spielt leise: Muh.'], [470, 208, 60, 'Eine Maske lacht, eine weint. Beide haben Hunger.'], [590, 200, 40, 'Drei Kerzen. Zum Essen später mitnehmen!'], [60, 540, 56, 'Im Fass ist Applaus. Reserve.']] },
  { raum: 'raum3', kul: ['kulisse2', 283, 245], ph: [432, 405], klein: [430, 545], start: 160, spur: ['glocke', 175, 655], beh: ['schachtel', 500, 634], ruf: 'Die letzte Spur. Das Phantom ist ganz nah.',
    sage: 'Ein Glöckchen mit einem Herz. Es ist noch warm!', behText: 'Eine Hutschachtel mit Schleife. Schneid das Band durch!',
    deko: [[70, 310, 56, 'Im Spiegel: eine Meisterdetektivin mit Messer.'], [232, 405, 36, 'Eine Perücke mit deutlichen Leckspuren.'], [588, 310, 44, 'Goldenes Kostüm, Größe: Kuh.'], [510, 300, 40, 'Türkis. Steht jemandem hier besonders gut.'], [605, 585, 46, 'Ein Geschenk. Aber noch nicht deins.']] }
];
const LR = 158; let lichtBild = null, maske = null;
function sucheSzene(nr, wahl) {
  const R = RUNDEN[nr], zut = KUECHE[wahl].fund[nr], [bt, bx, by] = R.beh, seilY = { truhe: by - 22, kiste: by - 84, schachtel: by - 4 }[bt];
  let cam = 0, l = { x: R.start, y: 470 }, ziel = { ...l }, hund = { x: -40, r: 1, t: 0 }, hin = 0, auf = 0, offen = 0, seil = true, gesehen = 0, seitFund = zeit, fund = null, fertig, ph = { da: 1, x: 0, weg: 0, art: 0 }, meld = 0, schn = 0, gerufen = false;
  const zielObj = () => !hin ? { x: R.spur[1], y: R.spur[2] } : !offen ? { x: bx, y: by } : null, inLicht = (x, y, r = 20) => Math.hypot(x - l.x, y - l.y) < LR * .72 + r;
  const rx = x => x + links - cam, zu = p => ({ x: p.x - links + cam, y: p.y });
  auftrag(R.ruf);
  const kiste = (k, d, hell) => { // Behälter mit Seil; d = '' oder '_d'
    const f1 = hell ? '#b98549' : '#33418f', f2 = hell ? '#efcf94' : '#5a6bc4';
    const st = (a, b, c2, e, w = 9) => { k.lineCap = 'round'; k.strokeStyle = 'rgba(10,0,10,.35)'; k.lineWidth = w; k.beginPath(); k.moveTo(a + 2, b + 4); k.lineTo(c2 + 2, e + 4); k.stroke(); k.strokeStyle = f1; k.beginPath(); k.moveTo(a, b); k.lineTo(c2, e); k.stroke(); k.strokeStyle = f2; k.lineWidth = 2; k.setLineDash([5, 6]); k.beginPath(); k.moveTo(a, b); k.lineTo(c2, e); k.stroke(); k.setLineDash([]) };
    if (bt === 'truhe') { mal(offen ? 'truhe_auf' + d : 'truhe_zu' + d, bx, by, 1, 0, 1, k); if (seil) { st(bx - 80, by - 22, bx + 80, by - 22); st(bx, by - 54, bx, by + 58) } }
    if (bt === 'kiste') { const fall = seil ? 0 : Math.min(1, offen * 2.6), y = by + (640 - by) * fall * fall - (fall >= 1 ? Math.abs(Math.sin(klemm((offen - .385) * 9, 0, 3.14))) * 14 : 0); if (seil) { st(bx, oben - 20, bx, by - 48); const w = Math.sin(zeit * 1.4) * .035; mal('kiste' + d, bx, by, 1, w, 1, k) } else { st(bx, oben - 20, bx, seilY - 12 - offen * 40); mal('kiste' + d, bx, y, 1, offen > .4 ? .05 : 0, 1, k) } }
    if (bt === 'schachtel') { mal('schachtel_u' + d, bx, by + 14, 1, 0, 1, k); if (offen < .9 || true) { const o = seil ? 0 : Math.min(1, offen * 1.6); mal('schachtel_d' + d, bx + o * 78, by - 32 - Math.sin(o * Math.PI) * 120 + o * 88, 1, o * 1.9, 1, k) } if (seil) { st(bx - 62, by - 4, bx + 62, by - 4, 11); if (hell) mal('schleife', bx, by - 48, .8, 0, 1, k) } }
  };
  const alles = (k, d, hell) => { // im Raumkoordinatensystem
    mal(R.raum + d, 0, 0, 1, 0, 1, k); const a = 1 - ph.weg; if (ph.weg < 1) { const versteck = R.ph[0] > R.kul[1] + 75 ? -1 : 1; if (ph.art) mal('phantomklein', R.klein[0] + versteck * ph.weg * 90, R.klein[1], 1, 0, 1, k); else mal('phantom', R.ph[0] + versteck * ph.weg * 120, R.ph[1] + Math.sin(zeit * 1.2) * 3, 1, Math.sin(zeit * .8) * .04, 1, k) }
    mal(R.kul[0] + d, R.kul[1], R.kul[2], 1, 0, 1, k); if (!hin) mal(R.spur[0] + d, R.spur[1], R.spur[2], 1, 0, 1, k); kiste(k, d, hell);
  };
  const S = {
    ende: new Promise(ok => fertig = ok),
    neu() { const g = Math.ceil(LR * 2 * s * dpr); lichtBild = document.createElement('canvas'); lichtBild.width = lichtBild.height = g; maske = document.createElement('canvas'); maske.width = maske.height = g; const m = maske.getContext('2d'), v = m.createRadialGradient(g / 2, g / 2, 0, g / 2, g / 2, g / 2); v.addColorStop(0, '#fff'); v.addColorStop(.6, '#fff'); v.addColorStop(.84, 'rgba(255,255,255,.42)'); v.addColorStop(1, 'rgba(255,255,255,0)'); m.fillStyle = v; m.fillRect(0, 0, g, g) },
    setz(p) { const q = zu(p); ziel.x = klemm(q.x, 10, 670); ziel.y = klemm(q.y - 26, oben + 110, 700) },
    runter(p) { if (!fund) S.setz(p) },
    zug(a, p, weg) { if (fund || dialogOk) return; S.setz(p); const m = { x: bx, y: seilY }; if (seil && gesehen > .35 && weg > 26 && abstand(m.x, m.y, zu(a), zu(p)) < 40) S.schneid() },
    schneid() { seil = false; offen = .001; seitFund = zeit; Ton.schnitt(2); if (navigator.vibrate) navigator.vibrate(18); schnipsel(rx(bx), seilY, 14, ['#b98549', '#efcf94', '#fff4d6']); spaeter(bt === 'kiste' ? .4 : .1, () => { if (bt === 'kiste') { Ton.bums(); schnipsel(rx(bx), 640, 26, ['#a9713f', '#dcab70', '#fff1d0'], 330) } }); spaeter(bt === 'kiste' ? .95 : .5, () => { fund = { t: 0, x: rx(bx), y: bt === 'kiste' ? 600 : by - 20 }; Ton.fund(); schnipsel(fund.x, fund.y, 22, BUNT); spaeter(.9, async () => { await sag('Gefunden', `Da ist ${NAME[zut]}! ${['Eine Zutat aus dem Geheimrezept.', 'Die zweite Zutat.', 'Jetzt ist das Rezept komplett.'][nr]}`); fund.ab = zeit; Ton.fund(); await warte(.6); plaetze(KUECHE[wahl].fund, nr + 1); fund = null; S.pruef() }) }) },
    async pruef() { if (hin && offen) { auftrag('Auf die Bühne!'); await warte(.5); fertig() } else auftrag(hin ? R.behText : 'Jetzt fehlt noch eine Spur vom Phantom.') },
    tipp(p) {
      if (fund || dialogOk) return; const q = zu(p), nah = (x, y, r) => Math.hypot(q.x - x, q.y - y) < r;
      if (!hin && nah(R.spur[1], R.spur[2], 62) && inLicht(R.spur[1], R.spur[2], 40)) return S.finde();
      if (seil && nah(bx, seilY, 74) && inLicht(bx, by, 60)) { auftrag('Nicht tippen, wischen! Quer über das Seil.'); return Ton.klick() }
      for (const [x, y, r, t] of R.deko) if (nah(x, y, r) && inLicht(x, y, 10)) { auftrag(t); meld = zeit + 4; schnipsel(p.x, p.y, 8, ['#f0cd76', '#fff4d6']); return Ton.klick() }
      if (nah(hund.x, 750, 60)) { Ton.wuff(); hund.t = 0; hund.huepf = .5 }
    },
    async finde() { hin = 1; seitFund = zeit; Ton.fund(); schnipsel(rx(R.spur[1]), R.spur[2], 18, BUNT); await sag('Eine Spur', R.sage); if (nr === 2) Ton.muh(.12); S.pruef() },
    mal(dt) {
      l.x += (ziel.x - l.x) * Math.min(1, dt * 11); l.y += (ziel.y - l.y) * Math.min(1, dt * 11);
      const cz = klemm(l.x - VW / 2, 0, 680 - VW), alt = cam; cam += (cz - cam) * Math.min(1, dt * 1.9); if (finger.an && !fund) ziel.x = klemm(ziel.x + (cam - alt), 10, 670);
      if (offen) offen = Math.min(1, offen + dt * 1.15); if (meld && zeit > meld) { meld = 0; auftrag(!hin ? R.ruf : offen ? 'Jetzt fehlt noch eine Spur vom Phantom.' : R.behText) }
      if (seil && inLicht(bx, seilY, 6)) { gesehen += dt; if (gesehen > .5 && !gerufen) { gerufen = true; auftrag(R.behText) } }
      // Phantom duckt sich weg, sobald das Licht kommt
      const pz = ph.art ? R.klein : R.ph; if (!ph.flucht && ph.weg < .1 && Math.hypot(pz[0] - l.x, pz[1] - l.y) < LR * .62) { ph.flucht = zeit; Ton.muh(.07, ph.art ? 1.5 : 1); if (!meld) { auftrag(ph.art ? 'Da war etwas Kleines!' : 'War da jemand?'); meld = zeit + 2.6 } }
      if (ph.flucht) { ph.weg = Math.min(1, ph.weg + dt * 4); if (zeit > ph.flucht + 7) { ph.flucht = 0; ph.art = 1 - ph.art; ph.zurueck = 1 } } else ph.weg = Math.max(0, ph.weg - dt * .8);
      X.save(); X.translate(links - cam, 0); alles(X, '_d', false); X.restore(); X.fillStyle = 'rgba(4,5,30,.36)'; X.fillRect(links, oben, VW, VH);
      if (!ph.art && ph.weg < .6) { X.save(); X.globalCompositeOperation = 'screen'; const hx = rx(R.ph[0]), hy = R.ph[1] - 40, g = X.createRadialGradient(hx, hy, 0, hx, hy, 62); g.addColorStop(0, `rgba(190,206,255,${(.55 + .2 * Math.sin(zeit * 2)) * (1 - ph.weg)})`); g.addColorStop(1, 'rgba(110,140,255,0)'); X.fillStyle = g; X.beginPath(); const kante = rx(R.kul[1] + (R.ph[0] > R.kul[1] + 75 ? 138 : 12)); if (R.ph[0] > R.kul[1] + 75) X.rect(kante, hy - 70, 200, 140); else X.rect(kante - 200, hy - 70, 200, 140); X.clip(); X.fillRect(hx - 62, hy - 62, 124, 124); X.restore() }
      // Hilfe, falls es länger dauert
      const z = zielObj(), lang = zeit - seitFund; if (z && lang > 14) { const a = Math.min(.8, (lang - 14) / 8) * (.55 + .45 * Math.sin(zeit * 3)); const g = X.createRadialGradient(rx(z.x), z.y, 0, rx(z.x), z.y, 78); g.addColorStop(0, `rgba(255,214,120,${a * .7})`); g.addColorStop(1, 'rgba(255,214,120,0)'); X.fillStyle = g; X.fillRect(rx(z.x) - 80, z.y - 80, 160, 160) }
      // Lichtkegel
      const g = lichtBild.width, k = lichtBild.getContext('2d'), q = g / (LR * 2), fl = 1 + Math.sin(zeit * 9) * .008 + Math.sin(zeit * 23) * .006; k.setTransform(1, 0, 0, 1, 0, 0); k.globalCompositeOperation = 'source-over'; k.clearRect(0, 0, g, g); k.setTransform(q, 0, 0, q, (LR - l.x) * q, (LR - l.y) * q); alles(k, '', true); k.setTransform(1, 0, 0, 1, 0, 0); k.globalCompositeOperation = 'destination-in'; k.drawImage(maske, 0, 0);
      X.drawImage(lichtBild, rx(l.x) - LR * fl, l.y - LR * fl, LR * 2 * fl, LR * 2 * fl);
      X.save(); X.globalCompositeOperation = 'screen'; const w = X.createRadialGradient(rx(l.x), l.y - 60, 0, rx(l.x), l.y, LR * 1.2); w.addColorStop(0, 'rgba(255,196,100,.42)'); w.addColorStop(.5, 'rgba(255,150,60,.16)'); w.addColorStop(1, 'rgba(255,130,40,0)'); X.fillStyle = w; X.fillRect(rx(l.x) - 200, l.y - 200, 400, 400); X.restore();
      if (!hin && inLicht(R.spur[1], R.spur[2], 0)) ringMal(rx(R.spur[1]), R.spur[2], 58);
      if (seil && gesehen > .35 && inLicht(bx, seilY, 20)) { const t = (zeit * .8) % 1, a = Math.sin(t * Math.PI), quer = bt === 'kiste', dx = quer ? misch(-70, 70, t) : misch(-46, 46, t), dy = quer ? 0 : misch(-46, 46, t); X.save(); X.strokeStyle = `rgba(255,248,220,${.9 * a})`; X.lineWidth = 4; X.setLineDash([3, 9]); X.lineCap = 'round'; X.beginPath(); X.moveTo(rx(bx) - (quer ? 70 : 46), seilY - (quer ? 0 : 46)); X.lineTo(rx(bx) + dx, seilY + dy); X.stroke(); X.restore(); mal('messer', rx(bx) + dx, seilY + dy, .42, quer ? Math.PI : Math.PI * 1.25, a) }
      mal('laterne', rx(l.x), l.y - 92, .92, Math.sin(zeit * 2.1) * .06 + klemm((ziel.x - l.x) * .004, -.4, .4));
      // Labrador: läuft mit und zeigt zur Spur
      const hz = z ? klemm(misch(l.x, z.x, .55), 60, 620) : l.x, d = hz - hund.x; hund.x += klemm(d, -170 * dt, 170 * dt); const lauf = Math.abs(d) > 6; if (lauf) hund.r = Math.sign(d); else if (z) hund.r = Math.sign(z.x - hund.x) || 1; hund.t += dt * (lauf ? 9 : 2.4); hund.huepf = Math.max(0, (hund.huepf || 0) - dt);
      const nahe = z && Math.abs(z.x - hund.x) < 130; schn -= dt; if (nahe && !fund && schn < 0) { schn = 3.2; Ton.schnueff() }
      mal('hund', rx(hund.x) - hund.r * 66, 716 - Math.abs(Math.sin(hund.t)) * (lauf ? 9 : 1.5) - Math.sin((hund.huepf || 0) * TAU) * 16, hund.r * .72, Math.sin(hund.t) * (lauf ? .045 : .012), 1, X, .72);
      if (nahe) { const a = Math.sin(zeit * 6) * .5 + .5; X.save(); X.fillStyle = '#ffe9ae'; X.font = 'italic 700 34px "Bodoni 72",Didot,Georgia,serif'; X.textAlign = 'center'; X.globalAlpha = .55 + a * .45; X.fillText('!', rx(hund.x) + hund.r * 48, 738 - a * 5); X.restore() }
      const v = X.createLinearGradient(0, oben, 0, 844); v.addColorStop(0, 'rgba(3,4,24,.75)'); v.addColorStop(.24, 'rgba(3,4,24,0)'); v.addColorStop(.86, 'rgba(3,4,24,0)'); v.addColorStop(1, 'rgba(3,4,24,.8)'); X.fillStyle = v; X.fillRect(links, oben, VW, VH);
      if (fund) { fund.t += dt; const e = feder(Math.min(1, fund.t / .6)); let x = misch(fund.x, 195, e), y = misch(fund.y, oben + VH * .42, e), q = misch(.5, 1.75, e); if (fund.ab) { const t = weich(klemm((zeit - fund.ab) / .5, 0, 1)); x = misch(x, links + 34 / s + nr * 52 / s, t); y = misch(y, oben + 34 / s, t); q = misch(q, .4, t) } else { X.save(); X.translate(x, y); X.rotate(zeit * .4); X.globalAlpha = .5 * e; X.fillStyle = '#ffe9a9'; for (let i = 0; i < 12; i++) { X.rotate(TAU / 12); X.beginPath(); X.moveTo(0, 0); X.lineTo(-17, -160); X.lineTo(17, -160); X.fill() } X.restore() } mal('z_' + zut, x, y, q, Math.sin(zeit * 2) * .08) }
    }
  };
  S.probe = { l, ziel, hinweis: () => S.finde(), seil: () => S.schneid(), pos: () => ({ spur: [rx(R.spur[1]), R.spur[2]], seil: [rx(bx), seilY] }) };
  S.neu(); return S;
}
function ringMal(x, y, r) { const p = (zeit * 1.1) % 1; X.save(); X.strokeStyle = `rgba(255,236,170,${1 - p})`; X.lineWidth = 3.5; X.beginPath(); X.arc(x, y, r * (.7 + p * .5), 0, TAU); X.stroke(); X.strokeStyle = 'rgba(255,236,170,.85)'; X.setLineDash([3, 9]); X.lineCap = 'round'; X.beginPath(); X.arc(x, y, r, zeit * .5, zeit * .5 + TAU); X.stroke(); X.restore() }

/* ================= Bühne ================= */
const kopfY = () => VH < 780 ? -34 : 0;
function buehneHinten(w) { mal('bg_' + w, 0, 0) }
function buehneVorn(schlag, hund = { x: 195, y: 0, r: 0 }, maul = null) {
  mal('vor_l', links - 4, 0); const m = BILDER.vor_r; if (m) { X.save(); X.translate(links + VW + 4 - 390, 0); mal('vor_r', 0, 0); X.restore() }
  mal('volant', 0, oben + kopfY()); mal('giebel', 0, oben + kopfY()); mal('graben', 0, 0);
  const b = i => Math.sin((schlag + i * .5) * Math.PI) * 5; mal('besen', 45, 768 + b(0), 1, -.24 + b(0) * .01); mal('kelle', 88, 776 + b(1), .9, .14 + b(1) * .01); mal('hals', 332, 748 + b(1), 1, .2); mal('hals', 294, 758 + b(0), .86, -.07);
  mal('hundkopf', hund.x, 768 + hund.y + Math.abs(b(0)) * -.8, .95, hund.r + b(0) * .012); if (maul) mal('z_' + maul, hund.x, 806 + hund.y, .55, .2); mal('graben_v', 0, 0);
}
let stuecke = [];
function halbiere(z, r, w, v = 1) { const k = 'z_' + z.art, q = z.q || 1; for (const m of [-1, 1]) stuecke.push({ k, f: FLEISCH[z.art], x: z.x, y: z.y, m, w, q, r: z.r, vx: Math.cos(w + Math.PI / 2) * m * 150 * v + (z.vx || 0) * .3, vy: Math.sin(w + Math.PI / 2) * m * 150 * v - 150, vr: m * zuf(1.5, 4), t: 1.6 }); schnipsel(z.x, z.y, 12, [FLEISCH[z.art], '#fff4d6', FLEISCH[z.art], '#f3b64a'], 300) }
function stueckeMal(dt) {
  stuecke = stuecke.filter(h => (h.t -= dt) > 0 && h.y < 1000);
  for (const h of stuecke) { h.vy += 720 * dt; h.x += h.vx * dt; h.y += h.vy * dt; h.w += h.vr * dt; h.r += h.vr * dt; X.save(); X.translate(h.x, h.y); X.rotate(h.w); X.save(); X.beginPath(); X.rect(-80, h.m > 0 ? 0 : -80, 160, 80); X.clip(); X.rotate(h.r - h.w); X.scale(h.q, h.q); const i = B[h.k], m = BILDER[h.k]; if (i && i.width) X.drawImage(i, m[2], m[3], m[0], m[1]); X.restore(); X.scale(h.q, h.q); X.fillStyle = 'rgba(40,0,10,.22)'; X.beginPath(); X.ellipse(0, h.m * 2.5, 30, 7.500, 0, 0, TAU); X.fill(); X.fillStyle = h.f; X.beginPath(); X.ellipse(0, 0, 30, 6.500, 0, 0, TAU); X.fill(); X.strokeStyle = 'rgba(255,255,255,.6)'; X.lineWidth = 1.2; X.stroke(); X.restore() }
}
let worte = []; const wort = (n, x, y, q = 1, d = .9) => worte.push({ n, x, y, q, t: 0, d, r: zuf(-.09, .03) });
function worteMal(dt) { worte = worte.filter(w => (w.t += dt) < w.d); for (const w of worte) mal('w_' + w.n, klemm(w.x, links + 150 * w.q, links + VW - 150 * w.q), w.y - w.t * 26, w.q * (.5 + .5 * feder(Math.min(1, w.t / .22))), w.r, Math.min(1, (w.d - w.t) * 5)) }

function schnittSzene(nr, wahl) {
  const sek = Ton.schlag(wahl), K = KUECHE[wahl], abst = Math.max(1, Math.ceil([1.35, 1, .78][nr] / sek - .15)), dauer = [27, 30, 33][nr], VORL = 1.25, bekannt = K.fund.slice(0, nr + 1);
  const plan = []; let k = Math.ceil(3 / sek), i = 0, alt = 195;
  while (k * sek < dauer) { const T = k * sek, b = Math.min(VW, 430) / 2 - 78, doppelt = nr > 0 && i % (nr === 1 ? 5 : 4) === 3; let x; do x = 195 + zuf(-b, b); while (Math.abs(x - alt) < 45); alt = x; const y = zuf(oben + 262 + kopfY(), 540), art = Math.random() < .5 ? bekannt[i % bekannt.length] : K.mehr[i % 3]; if (doppelt) { const x1 = 195 - b * .62, x2 = 195 + b * .62, y1 = zuf(-45, 45); plan.push({ T, x: x1, yz: y + y1, art, d: 1 }, { T, x: x2, yz: y - y1, art: K.mehr[(i + 1) % 3], d: 1 }) } else plan.push({ T, x, yz: y, art }); i++; k += abst }
  let kette = 0, best = 0, treffer = 0, fertig, aus = false, hund = { x: 195, y: 0, r: 0, sprung: 0 }, maul = null, hell = 0, tipp = nr === 0, letzter = -9; const G = 560;
  $('#stand').innerHTML = `<i>${['Erster', 'Zweiter', 'Dritter'][nr]} Akt</i><br><span></span>`; const punkte = $('#stand span'), zeigKette = () => punkte.textContent = kette > 1 ? `${kette} in Folge` : 'Schneide im Takt!'; zeigKette();
  Ton.lied(wahl, nr + 1, 1.2); wort('akt' + (nr + 1), 195, oben + VH * .42, .95, 2.4);
  const lage = (z, t) => { const d = t - z.T; z.x0 = z.x0 ?? misch(195, z.x, .3); return { x: z.x + (z.x - z.x0) * d * .35, y: z.yz + .5 * G * d * d, r: d * 1.5 } };
  const S = {
    ende: new Promise(ok => fertig = ok), plan,
    zug(a, p, weg) { if (weg < 16) return; const w = Math.atan2(p.y - a.y, p.x - a.x); for (const z of plan) if (z.da && !z.weg && abstand(z.px, z.py, a, p) < 50) S.treffer(z, w) },
    treffer(z, w) { z.weg = 1; treffer++; kette++; best = Math.max(best, kette); const d = Math.abs(Ton.zeit - z.T), g = d < .15 ? 2 : d < .32 ? 1 : 0; halbiere({ art: z.art, x: z.px, y: z.py, r: z.pr, q: 1.12 }, 0, w); Ton.schnitt(kette % 6, g); if (navigator.vibrate) navigator.vibrate(g > 1 ? 16 : 9); hell = Math.min(1, hell + .25); letzter = zeit; if (kette % 10 === 0) { wort('bravissimo', 195, oben + VH * .5, 1, 1.2); Ton.applaus(1.1, .6); schnipsel(195, oben + VH * .5, 40, BUNT, 420) } else if (g > 1) wort('bravo', z.px, z.py - 56, .5, .7); zeigKette(); tipp = false },
    mal(dt) {
      const t = Ton.zeit, sch = t / sek; buehneHinten(wahl); hell = Math.max(0, hell - dt * .5);
      if (hell) { X.save(); X.globalCompositeOperation = 'screen'; const g = X.createRadialGradient(195, 430, 0, 195, 430, 330); g.addColorStop(0, `rgba(255,226,150,${hell * .4})`); g.addColorStop(1, 'rgba(255,200,100,0)'); X.fillStyle = g; X.fillRect(links, oben, VW, VH); X.restore() }
      // Ziele hinter dem Graben hochwerfen
      for (const z of plan) { const d = t - z.T; if (z.weg || d < -VORL) continue; const q = lage(z, t); z.da = d > -.95; z.px = q.x; z.py = q.y; z.pr = q.r; if (d > .78) { z.weg = 1; kette = 0; zeigKette(); hund.sprung = .55; hund.zx = klemm(z.x, 90, 300); maul = z.art; Ton.haps(); if (Math.random() < .4) wort('naja', z.x, 640, .5, .8); spaeter(1.3, () => maul = null); continue }
        const n = klemm(1 + d / .95, 0, 1); if (d < .2 && d > -.95) { X.save(); X.lineWidth = 4; X.strokeStyle = `rgba(255,246,214,${n * .9})`; X.setLineDash([3, 8]); X.lineCap = 'round'; X.beginPath(); X.arc(q.x, q.y, 48 + (1 - n) * 62, 0, TAU); X.stroke(); X.setLineDash([]); if (Math.abs(d) < .17) { X.strokeStyle = '#f3c14f'; X.lineWidth = 6; X.beginPath(); X.arc(q.x, q.y, 47, 0, TAU); X.stroke() } X.restore() } mal('z_' + z.art, q.x, q.y, 1.12, q.r) }
      const dz = plan.filter(z => z.d && z.da && !z.weg); if (dz.length > 1 && dz[0].T === dz[1].T) { X.save(); X.strokeStyle = 'rgba(255,248,220,.75)'; X.lineWidth = 3; X.setLineDash([2, 9]); X.lineCap = 'round'; X.beginPath(); X.moveTo(dz[0].px, dz[0].py); X.lineTo(dz[1].px, dz[1].py); X.stroke(); X.restore() }
      stueckeMal(dt); if (tipp && t > 1.7) { const z = plan.find(z => !z.weg && z.da); if (z) { const u = (zeit * 1.5) % 1; mal('messer', z.px + misch(-62, 62, u), z.py + misch(40, -40, u), .46, Math.PI * .8, Math.sin(u * Math.PI)) } }
      hund.sprung = Math.max(0, hund.sprung - dt); if (hund.zx) hund.x += (hund.zx - hund.x) * Math.min(1, dt * 12); hund.y = -Math.sin(hund.sprung / .55 * Math.PI) * 62; hund.r = Math.sin(zeit * 2) * .05; buehneVorn(sch, hund, maul); teileMal(dt); worteMal(dt);
      if (!aus && t > dauer + .9) { aus = true; Ton.applaus(3); wort(treffer > plan.length * .75 ? 'da_capo' : 'bravo', 195, oben + VH * .45, 1, 2); schnipsel(120, 420, 34, BUNT, 420); schnipsel(270, 420, 34, BUNT, 420); spaeter(2.1, () => fertig({ treffer, von: plan.length, best })) }
    }
  }; return S;
}

/* ================= Enthüllung und großes Finale ================= */
function lunaSzene(wahl) {
  let an = 0, licht = 0, kauen = true, maskeAn = true, titel = 0, weiter, modus = 'dunkel', wuerfe = [], naechst = 0, ab = 0, app = 0, geheilt; const dy = () => klemm((844 - VH) * .42, 0, 60), D = 25, K = KUECHE[wahl], alle = [...K.fund, ...K.mehr];
  const S = {
    herz: new Promise(ok => weiter = ok), durch: () => modus === 'dunkel',
    aufdecken() { if (modus !== 'dunkel') return; modus = 'hell'; an = zeit; weiter() }, zeigTitel() { titel = zeit }, schlucken() { kauen = false; Ton.haps(); schnipsel(195, 520 + dy(), 26, ['#fbf0d6', '#f6ead0', '#6b5a4a']) }, demaskieren() { maskeAn = false; schnipsel(130, 670 + dy(), 14, ['#fffaf0', '#d9a441']) },
    tipp(p) { if (modus === 'dunkel' && Math.hypot(p.x - 195, p.y - 300 - dy()) < 95) S.aufdecken() }, zug(a, p, weg) { if (modus === 'dunkel' && abstand(195, 300 + dy(), a, p) < 40) return S.aufdecken(); if (modus !== 'finale' || weg < 14) return; const w = Math.atan2(p.y - a.y, p.x - a.x); for (const z of wuerfe) if (!z.weg && abstand(z.x, z.y, a, p) < 50) { z.weg = 1; app++; halbiere(z, 0, w, 1.2); Ton.schnitt(app % 6, 1); if (navigator.vibrate) navigator.vibrate(9); if (app % 12 === 0) { wort(['bravo', 'bravissimo', 'da_capo'][(app / 12) % 3], 195, oben + VH * .5, 1, 1); Ton.applaus(1, .6); schnipsel(195, oben + VH * .5, 40, BUNT, 460) } $('#stand span').textContent = `${app} Schnitte` } },
    finale() { modus = 'finale'; ab = zeit; Ton.lied('tell', 3, .8); wort('finale', 195, oben + VH * .5, 1, 1.8); $('#stand').innerHTML = '<i>Finale</i><br><span>Schneide alles, was fliegt!</span>'; return new Promise(ok => geheilt = ok) },
    mal(dt) {
      const o = dy(); if (modus === 'dunkel') { X.fillStyle = '#05071c'; X.fillRect(links, oben, VW, VH); const p = .5 + .5 * Math.sin(zeit * 2.6), g = X.createRadialGradient(195, 300 + o, 0, 195, 300 + o, 150); g.addColorStop(0, `rgba(160,184,255,${.35 + p * .3})`); g.addColorStop(1, 'rgba(100,130,255,0)'); X.fillStyle = g; X.fillRect(links, oben, VW, VH); mal('herz', 195, 300 + o, 1.12 + p * .07); return }
      const t = zeit - an, e = feder(Math.min(1, t / .7)), sch = Ton.zeit / Ton.schlag('tell'), takt = modus === 'finale' ? Math.sin(sch * Math.PI) : Math.sin(zeit * 1.7); mal('strahl', 0, o * .5); mal('schein', 195, 362 + o, .4 + .6 * e, zeit * .1);
      if (modus === 'finale') { const u = zeit - ab; Ton.tempo(1 + klemm((u - 8) / 17, 0, 1) * .22); if (u > 1.4 && u < D && zeit > naechst) { naechst = zeit + misch(.42, .2, u / D); const seite = Math.random(), x = seite < .2 ? links - 20 : seite > .8 ? links + VW + 20 : zuf(links + 60, links + VW - 60); wuerfe.push({ art: alle[Math.random() * 6 | 0], x, y: 860, vx: (195 - x) * zuf(.15, .7), vy: -zuf(760, 960), r: 0, vr: zuf(-3, 3), q: 1.05 }) } if (u > D + 1.6 && geheilt) { const f = geheilt; geheilt = null; Ton.lied('stille'); Ton.tusch(); f(app) } }
      const lb = 844 + o + 200; mal('luna_k', 0, o + (1 - e) * 200 + (o ? 0 : 0)); if (o) { X.fillStyle = '#1b1a24' }
      X.save(); X.translate(322, 648 + o + (1 - e) * 200); X.rotate(takt * (modus === 'finale' ? .2 : .05)); X.translate(-322, -648); mal('luna_arm', 0, 0); X.restore();
      mal(kauen ? 'luna_kopf' : 'luna_kopf2', 195, 366 + o + (1 - e) * 260 + takt * 3, 1.02, takt * .035 - .02);
      mal('vor_l', links - 62, 0); X.save(); X.translate(links + VW + 62 - 390, 0); mal('vor_r', 0, 0); X.restore(); mal('volant', 0, oben - 66 + kopfY());
      const lx = Math.max(links + 88, 92); mal(maskeAn ? 'leni' : 'leni2', lx, 640 + o * .8 + (1 - feder(klemm((t - .35) / .6, 0, 1))) * 330 - takt * 3, .96, takt * -.03 + .02);
      if (titel) mal('w_luna', 195, oben + (VH < 780 ? 106 : 138), (VH < 780 ? .72 : 1) * feder(klemm((zeit - titel) / .4, 0, 1)));
      wuerfe = wuerfe.filter(z => !z.weg && z.y < 940); for (const z of wuerfe) { z.vy += 780 * dt; z.x += z.vx * dt; z.y += z.vy * dt; z.r += z.vr * dt; mal('z_' + z.art, z.x, z.y, z.q, z.r) } stueckeMal(dt); teileMal(dt); worteMal(dt);
      if (t < .5) { X.fillStyle = `rgba(255,248,222,${1 - t * 2})`; X.fillRect(links, oben, VW, VH) }
      if (modus === 'finale') { const u = klemm((zeit - ab) / D, 0, 1), w = Math.min(300, VW - 60); X.fillStyle = 'rgba(40,4,16,.75)'; X.fillRect(195 - w / 2 - 4, 808, w + 8, 18); X.fillStyle = '#f3c14f'; X.fillRect(195 - w / 2, 812, w * u, 10) }
    }
  }; return S;
}

/* ================= Gericht ================= */
function gerichtSzene(wahl) {
  let auf = 0, ok; const S = {
    ende: new Promise(r => ok = r), tipp() { if (!auf) { auf = zeit; Ton.tusch(); Ton.applaus(3); schnipsel(195, 480, 60, BUNT, 520); spaeter(2.2, ok) } },
    mal(dt) { buehneHinten(wahl); const e = auf ? weich(klemm((zeit - auf) / .8, 0, 1)) : 0; X.save(); X.translate(195, 470); X.rotate(zeit * .15); X.globalAlpha = .25 + .4 * e; X.fillStyle = '#fff1c0'; for (let i = 0; i < 16; i++) { X.rotate(TAU / 16); X.beginPath(); X.moveTo(0, 0); X.lineTo(-30, -420); X.lineTo(30, -420); X.fill() } X.restore(); const q = Math.min(1.12, VW / 380); mal('g_' + wahl, 195, 520, q * (1 + (auf ? Math.sin(klemm((zeit - auf) * 5, 0, 3.14)) * .08 : 0))); mal('cloche', 195, 520 - e * 460, q * (1 + (auf ? 0 : Math.abs(Math.sin(zeit * 2.4)) * .02)), e * .35, 1 - klemm(e * 1.4 - .6, 0, 1)); if (!auf) ringMal(195, 520, 130); buehneVorn(zeit * 2); teileMal(dt) }
  }; return S;
}

/* ================= Plakat und Band ================= */
function bandSzene(bild) {
  let ab = 0, ok, w0 = 0, sp = { x: 195, y: 470 }; const S = {
    ende: new Promise(r => ok = r),
    zug(a, p, weg) { if (ab || weg < 24) return; if (abstand(195, 470, a, p) < 95 && Math.abs(p.y - 470) < 90 && (p.y - 470) * (a.y - 470) <= 0 || (!ab && weg > 60 && abstand(195, 470, a, p) < 60)) { ab = zeit; Ton.schnitt(5, 2); Ton.tusch(); Ton.applaus(3); schnipsel(195, 470, 80, BUNT, 560); if (navigator.vibrate) navigator.vibrate([20, 40, 30]); spaeter(1.9, ok) } },
    mal(dt) {
      X.fillStyle = '#12081e'; X.fillRect(links, oben, VW, VH); const g = X.createRadialGradient(195, 440, 30, 195, 440, 380); g.addColorStop(0, 'rgba(255,200,110,.55)'); g.addColorStop(1, 'rgba(255,160,60,0)'); X.fillStyle = g; X.fillRect(links, oben, VW, VH); const e = ab ? weich(klemm((zeit - ab - .35) / 1.2, 0, 1)) : 0, q = Math.min(1.32, VW / 270), m = BILDER['pl_' + bild], i = B['pl_' + bild]; if (i && i.width) { if (e) { X.save(); X.globalAlpha = e; X.fillStyle = '#fff1c9'; X.fillRect(195 - 108 * q, 470 - 156 * q, 216 * q, 312 * q); X.restore(); mal(KUECHE[bild] ? 'g_' + bild : 'cloche', 195, 470, .72 * q, 0, e) } for (const k of [-1, 1]) { X.save(); X.translate(195 + k * e * 190, 470); X.rotate(k * e * .16); X.scale(q, q); X.beginPath(); X.rect(k < 0 ? -140 : 0, -190, 140, 380); X.clip(); X.drawImage(i, m[2], m[3], m[0], m[1]); X.restore() } }
      const f = ab ? (zeit - ab) : 0; for (const k of [-1, 1]) { X.save(); X.translate(195 + k * f * 150, 470 + f * f * 620); X.rotate(k * f * .9); X.beginPath(); X.rect(k < 0 ? -230 : 0, -50, 230, 100); X.clip(); mal('band', 0, 0, 1.12); X.restore() } if (!ab) mal('schleife', 195, 462, 1.25);
      if (!ab) { const u = (zeit * .7) % 1, a = Math.sin(u * Math.PI); X.save(); X.strokeStyle = `rgba(255,250,226,${a})`; X.lineWidth = 5; X.setLineDash([3, 11]); X.lineCap = 'round'; X.beginPath(); X.moveTo(195, 380); X.lineTo(195, misch(380, 580, u)); X.stroke(); X.restore(); mal('messer', 195, misch(380, 580, u), .55, -Math.PI / 2, a) } teileMal(dt);
      X.save(); X.fillStyle = '#ffefc9'; X.textAlign = 'center'; X.font = 'italic 700 27px "Bodoni 72",Didot,Georgia,serif'; X.globalAlpha = ab ? 0 : 1; X.fillText('Schneid das Band durch!', 195, oben + (VH < 780 ? 62 : 96)); X.restore()
    }
  }; return S;
}

/* ================= Ablauf ================= */
const wechsel = async (f) => { await vorhang(1); worte = []; stuecke = []; teile = []; spur = []; szene = f(); await warte(.12); vorhang(0) };
const waehle = () => new Promise(ok => { const n = $('#karte .netz'); n.innerHTML = ''; for (const k in KUECHE) { const b = document.createElement('button'); b.innerHTML = `<img alt="" src="bilder/m_${k}.webp"><span>${KUECHE[k].name}</span>`; b.onclick = () => { zeig('#karte', false); Ton.fund(); ok(k) }; n.append(b) } zeig('#karte') });
async function spiel(ab = 0, wahl = null) {
  zeig('#start', false); if (!wahl) { szene = { mal: szene.mal }; Ton.lied('ouv', 1); wahl = await waehle(); merke({ wahl, runde: 0 }) }
  const K = KUECHE[wahl]; await brauche([...GEMEIN, ...kuechenBilder(wahl)]);
  if (ab === 0) {
    ladeAlle(raumBilder(0)); let dunkel = 0; const buehne = { mal(dt) { buehneHinten(wahl); buehneVorn(zeit * 2); if (dunkel) { X.fillStyle = `rgba(3,4,22,${Math.min(.93, (zeit - dunkel) * 3)})`; X.fillRect(links, oben, VW, VH) } } };
    szene = buehne; await warte(.1); await vorhang(0); Ton.applaus(1.6, .7); await sag('Der Labrador', 'Willkommen zur Premiere, Rika! Gleich beginnt die große Küchenoper.'.replace('Rika', TEXTE.name)); Ton.lied('stille'); Ton.dunkel(); dunkel = zeit; await warte(.9); Ton.muh(.09); await warte(1);
    await sag('Der Labrador', 'Wuff! Die Partitur ist weg! Und auf der Rückseite stand das Geheimrezept.'); await sag('Der Labrador', 'Ein Phantom geht um. Nimm dein Messer und die Laterne. Ich komme mit!'); Ton.wuff();
  }
  for (let r = ab; r < 3; r++) {
    merke({ runde: r }); await brauche(raumBilder(r));
    let S; await wechsel(() => { S = sucheSzene(r, wahl); Ton.lied('schleich', r + 1, .3); plaetze(K.fund, r); $('#stand').innerHTML = ''; zeig('#plaetze'); zeig('#auftrag'); zeig('#leiste'); return S }); await S.ende;
    ladeAlle(r < 2 ? raumBilder(r + 1) : LUNA); let C; Ton.lied('stille'); await vorhang(1); zeig('#plaetze', false); zeig('#auftrag', false); worte = []; stuecke = []; teile = []; szene = C = schnittSzene(r, wahl); vorhang(0); await C.ende;
  }
  await finale(wahl);
}
async function finale(wahl) {
  merke({ runde: 3 }); await brauche([...GEMEIN, ...LUNA]); zeig('#leiste', false); let S;
  await wechsel(() => { Ton.lied('stille'); return S = lunaSzene(wahl) }); await warte(.7); sag('Der Labrador', 'Psst. Da leuchtet etwas. Tipp auf das Herz!'); spaeter(8, () => S.aufdecken()); await S.herz; dialogZu();
  Ton.tusch(); schnipsel(195, 400, 70, BUNT, 520); await warte(.8); S.zeigTitel(); Ton.muh(.26); Ton.applaus(2.2, .7); await warte(1.5);
  await sag('Luna', 'Muh. Ertappt! Ich bin das Phantom. Das Rezept lag da so herum, und ich hatte Hunger.'); S.schlucken(); await warte(.7); S.demaskieren(); Ton.muh(.13, 1.55);
  await sag('Leni', 'Ich habe nur Schmiere gestanden. Und ein winziges Stück probiert.'); await sag('Luna', 'Dafür kann ich es jetzt auswendig. Orchester, bereit? Rika, du schneidest!'.replace('Rika', TEXTE.name));
  zeig('#plaetze', false); zeig('#auftrag', false); zeig('#leiste'); await S.finale(); Ton.applaus(3.5); await warte(1.2);
  let G; await wechsel(() => { zeig('#leiste', false); return G = gerichtSzene(wahl) }); auftragGericht(); await G.ende; zeig('#leiste', false); Ton.lied('ouv', 2);
  await sag('Luna', 'Ein Meisterwerk! Leider aus Papier. Zeit für etwas Echtes, oder?'); merke({ runde: 4 }); await kurswahl();
}
const auftragGericht = () => { $('#leiste').classList.remove('weg'); zeig('#auftrag'); zeig('#plaetze', false); $('#stand').innerHTML = ''; auftrag('Tipp auf die Haube!') };
const dunkelSzene = () => ({ mal() { X.fillStyle = '#1b0a1c'; X.fillRect(links, oben, VW, VH); const g = X.createRadialGradient(195, 440, 20, 195, 440, 420); g.addColorStop(0, 'rgba(255,190,100,.4)'); g.addColorStop(1, 'rgba(120,20,50,0)'); X.fillStyle = g; X.fillRect(links, oben, VW, VH); mal('vor_l', links - 40, 0); X.save(); X.translate(links + VW + 40 - 390, 0); mal('vor_r', 0, 0); X.restore() } });
async function kurswahl() {
  zeig('#leiste', false); await wechsel(dunkelSzene); await brauche(['band', 'schleife', ...TEXTE.kurse.map(k => 'pl_' + k.bild)]);
  const k = await new Promise(ok => {
    const b = $('#band'), p = $('#punkte'); b.innerHTML = p.innerHTML = ''; TEXTE.kurse.forEach((k, i) => { const e = document.createElement('button'); e.setAttribute('aria-label', k.name || 'Eigener Wunsch'); e.innerHTML = `<img alt="" src="bilder/pl_${k.bild}.webp">`; e.onclick = async () => { Ton.klick(); if (k.name) { zeig('#plakate', false); return ok(k) } zeig('#plakate', false); zeig('#wunsch'); $('#eigen').focus(); $('#zurueck').onclick = () => { zeig('#wunsch', false); zeig('#plakate') }; $('#wunsch form').onsubmit = v => { v.preventDefault(); const t = $('#eigen').value.trim(); if (!t) return $('#eigen').focus(); $('#eigen').blur(); zeig('#wunsch', false); ok({ ...k, name: /kurs/i.test(t) ? t : 'Kochkurs: ' + t }) } }; b.append(e); p.append(document.createElement('i')) });
    b.onscroll = () => { const m = b.scrollLeft + b.clientWidth / 2; let j = 0, d = 1e9;[...b.children].forEach((e, i) => { const q = Math.abs(e.offsetLeft + e.offsetWidth / 2 - m); if (q < d) { d = q; j = i } });[...p.children].forEach((e, i) => e.classList.toggle('an', i === j)) }; zeig('#plakate'); b.scrollLeft = 0; b.onscroll()
  });
  await brauche(['pl_' + k.bild, KUECHE[k.bild] ? 'g_' + k.bild : 'cloche']); let S; teile = []; szene = S = bandSzene(k.bild); Ton.lied('stille'); await S.ende; merke({ kurs: k, runde: 5 }); gutschein(k);
}
function gutschein(k) {
  const z = $('#zettel'), t = (q, w) => { const e = z.querySelector(q); e.textContent = w; e.style.display = w ? '' : 'none' }; t('h1', TEXTE.gutscheinTitel); t('.fuer', (TEXTE.name ? `für ${TEXTE.name}: ` : '') + TEXTE.gutscheinText); t('.kurs', k.name); t('.oper', `„${k.oper}“`); t('.gruss', TEXTE.gruss); t('.von', TEXTE.absender);
  z.querySelector('img').src = 'bilder/' + (KUECHE[k.bild] ? 'g_' + k.bild : 'cloche') + '.webp'; const text = TEXTE.nachricht(k.name); szene = dunkelSzene(); schnipsel(195, 300, 60, BUNT, 500); const alt = szene.mal; szene.mal = dt => { alt(); teileMal(dt) }; Ton.lied('ouv', 2); zeig('#start', false); zeig('#schein'); $('#schein').scrollTop = 0;
  $('#senden').textContent = 'Wahl verschicken'; $('#senden').onclick = async () => { if (navigator.share) { try { await navigator.share({ text }) } catch (e) { if (e.name !== 'AbortError') location.href = 'https://wa.me/?text=' + encodeURIComponent(text) } } else window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener') };
  $('#bild').onclick = () => bildSichern(k); $('#anders').onclick = () => { zeig('#schein', false); kurswahl() }; $('#nochmal').onclick = async () => { zeig('#schein', false); await vorhang(1); stand = { kurs: stand.kurs }; merke({ runde: 0, wahl: null }); titelbild() };
}
async function bildSichern(k) {
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1500; const g = c.getContext('2d'), F = '"Bodoni 72",Didot,Georgia,serif'; g.fillStyle = '#8d1325'; g.fillRect(0, 0, 1080, 1500); g.fillStyle = '#fff4dc'; g.fillRect(50, 50, 980, 1400); g.strokeStyle = '#d9a441'; g.lineWidth = 6; g.strokeRect(80, 80, 920, 1340); g.lineWidth = 2; g.strokeRect(94, 94, 892, 1312); g.textAlign = 'center';
  const zeile = (t, y, gr, f, st = '') => { g.fillStyle = f; let q = gr; do g.font = `${st} ${q}px ${F}`; while (g.measureText(t).width > 840 && (q -= 2) > 18); g.fillText(t, 540, y) }; const wn = KUECHE[k.bild] ? 'g_' + k.bild : 'cloche'; await lade(wn); zeile(TEXTE.gutscheinTitel, 240, 130, '#8d1325', 'italic 700'); zeile((TEXTE.name ? `für ${TEXTE.name}: ` : '') + TEXTE.gutscheinText, 315, 50, '#3a0a16'); g.save(); g.translate(540, 640); g.scale(2.15, 2.15); mal(wn, 0, 0, 1, 0, 1, g); g.restore(); zeile(k.name, 1010, 84, '#8d1325', '700'); zeile(`„${k.oper}“`, 1085, 48, '#3a0a16', 'italic');
  const w = TEXTE.gruss.split(' '), zl = ['']; g.font = `italic 46px ${F}`; for (const x of w) { const n = zl[zl.length - 1] + (zl[zl.length - 1] ? ' ' : '') + x; if (g.measureText(n).width > 620) zl.push(x); else zl[zl.length - 1] = n } zl.forEach((t, i) => zeile(t, 1200 + i * 58, 46, '#3a0a16', 'italic')); if (TEXTE.absender) zeile(TEXTE.absender, 1370, 44, '#3a0a16');
  const b = await new Promise(r => c.toBlob(r, 'image/png')), d = new File([b], 'gutschein-kochkurs.png', { type: 'image/png' }); try { if (navigator.canShare && navigator.canShare({ files: [d] })) return await navigator.share({ files: [d] }) } catch (e) { if (e.name === 'AbortError') return } const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = d.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
const titelSzene = szene;
function titelbild() {
  szene = titelSzene; vor = vorZiel = 1; Ton.lied('stille'); zeig('#start'); const w = $('#weiter'), r = stand.runde; let f = null;
  if (stand.kurs) { w.textContent = 'Zum Gutschein'; f = async () => { zeig('#start', false); szene = dunkelSzene(); await brauche([...GEMEIN, 'cloche']); gutschein(stand.kurs); vorhang(0) } } else if (stand.wahl && r > 0) { w.textContent = r > 3 ? 'Zur Kurswahl' : r === 3 ? 'Weiter zum Finale' : `Weiter mit Akt ${r + 1}`; f = async () => { zeig('#start', false); if (r > 3) return kurswahl(); if (r === 3) { await brauche(kuechenBilder(stand.wahl)); return finale(stand.wahl) } spiel(r, stand.wahl) } }
  zeig('#weiter', !!f); w.onclick = () => { Ton.wecken(); f() }; $('#los').onclick = () => { Ton.wecken(); Ton.applaus(1.2, .4); spiel() };
}

/* ---- Schleife ---- */
let vorher = 0;
function bild(j) {
  requestAnimationFrame(bild); const dt = Math.min(.05, (j - vorher) / 1000 || 0); vorher = j; zeit += dt; Ton.tick(dt); for (const f of [...warter]) f();
  X.setTransform(s * dpr, 0, 0, s * dpr, -links * s * dpr, -oben * s * dpr); X.globalAlpha = 1; szene.mal(dt); vorhangMal(dt); if (szene.drueber) szene.drueber(dt); if (vor < .5) spurMal();
}
addEventListener('resize', groesse); if (window.visualViewport) visualViewport.addEventListener('resize', () => { if (document.activeElement !== $('#eigen')) groesse() });
document.addEventListener('visibilitychange', () => { Ton.pause(document.hidden); vorher = performance.now() });
groesse(); ladeAlle(['titel', 'zu', 'hundkopf']).then(() => { zeig('#laden', false); titelbild(); ladeAlle(['m_it', 'm_in', 'm_or', 'm_bu']).then(() => ladeAlle(GEMEIN)).then(() => ladeAlle(raumBilder(0))) }); requestAnimationFrame(bild);
