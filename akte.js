'use strict';
/* Drehrad, Übergang in die 3D-Orte, Schneiden nach Rezept, Verfolgungsjagd. Nutzt die Helfer aus spiel.js */

/* ================= Drehrad ================= */
const RAD = [{ k: 'it', s: 'Italien! Das Orchester stimmt schon die Nudeln.' }, { muh: 1 }, { k: 'in', s: 'Indien! Es duftet nach Curry.' }, { frei: 1, s: 'Freie Wahl! Such dir aus, worauf du Lust hast.' }, { k: 'bu', s: 'Burger! Die Brötchen singen im Chor.' }, { wuff: 1, s: 'Wuff! Der Labrador will das noch mal sehen.' }, { k: 'or', s: 'Orient! Ab in den Basar.' }, { muh: 1 }];
function radSzene() {
  let w = 0, v = 0, lauf = null, feld = -1, schlag = 0, fertig, kuh = 0, kuhZiel = 0, fress = false, U = 0, ky = 2000, hunger = 0, heu = [], kau = 0, hund = 0, drehs = 0, letzteKuh = -1, kuhN = 0, wackel = 0; const q = () => Math.min(1.02, (VW - 14) / 380), cy = () => oben + VH * (VH < 780 ? .45 : .43), G = TAU / 8, K = $('#rad');
  const text = t => { const e = $('#radtext'); e.textContent = t; e.classList.toggle('weg', !t); e.style.animation = 'none'; void e.offsetWidth; e.style.animation = '' }, knopf = (a, f, b, g) => { const x = $('#radja'), y = $('#radneu'); x.classList.toggle('weg', !a); x.textContent = a || ''; x.onclick = f; y.classList.toggle('weg', !b); y.textContent = b || ''; y.onclick = g };
  const S = {
    ende: new Promise(ok => fertig = ok), davor: true, get steht() { return !lauf && !hunger }, get feld() { return feld },
    dreh(ziel) {
      if (lauf || hunger) return; Ton.wecken(); text(''); knopf(); kuhZiel = 0; hund = 0; drehs++; if (ziel === undefined) { if (drehs < 3) ziel = letzteKuh < 0 ? (Math.random() < .5 ? 1 : 7) : 8 - letzteKuh; else do ziel = Math.random() * 8 | 0; while (ziel === feld || (RAD[ziel].muh && drehs < 5)) } if (RAD[ziel].muh) letzteKuh = ziel;
      const e = w - (w % TAU) + TAU * (ruhig ? 2 : 5) - ziel * G + zuf(-.28, .28) * G; lauf = { a: w, e: e < w + TAU ? e + TAU : e, t: zeit, d: ruhig ? 1.6 : 4.4, ziel }
    },
    async steh(i) {
      feld = i; const F = RAD[i]; schnipsel(195, cy() - 170 * q(), 26, BUNT, 360);
      if (F.k) { Ton.fund(); text(F.s); knopf('Das wird gespielt!', () => S.nimm(F.k), 'Noch mal drehen', () => S.dreh()) }
      else if (F.frei) { Ton.tusch(); text(F.s); knopf('Küche aussuchen', () => S.nimm(null), 'Noch mal drehen', () => S.dreh()) }
      else if (F.wuff) { hund = zeit; Ton.wuff(); text(F.s); knopf('Noch mal drehen', () => S.dreh()) }
      else if (++kuhN % 2) { kuhZiel = 1; fress = false; Ton.muh(.34); text('Moooooo! Nochmal!'); knopf('Noch mal drehen', () => S.dreh()) }
      else { hunger = 3; kuhZiel = 1; fress = true; $('#radselbst').style.visibility = 'hidden'; Ton.muh(.34, .94, 2.7); text('Moooo, ich hab Hunger!'); await warte(1.1); $('#radtext').textContent = 'Moooo, ich hab Hunger! Tippe auf das Heu.'; heu = [0, 1, 2].map(j => ({ x: 195 + (j - 1) * 112, get y() { return U - 58 }, t0: zeit + j * .12, r: zuf(-.2, .2) })) }
    },
    fuetter(h) { if (h.weg) return; h.weg = zeit; Ton.klick(); spaeter(.42, () => { Ton.haps(); kau = zeit; schnipsel(195, maul(), 16, ['#e8c163', '#f3d98a', '#b98b36'], 240); if (--hunger === 0) spaeter(1, () => { heu = []; Ton.muh(.24, 1.04, 1.5); text('Mampf. Danke! Jetzt darfst du weiterdrehen.'); $('#radselbst').style.visibility = ''; fress = false; spaeter(1.6, () => kuhZiel = 0); knopf('Weiterdrehen', () => S.dreh()) }) }) },
    nimm(k) { K.classList.add('weg'); knopf(); text(''); Ton.fund(); fertig(k) },
    heuPos: () => heu.filter(h => !h.weg)[0],
    runter(p) { if (!hunger) return; const h = heu.filter(h => !h.weg).sort((a, b) => Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(p.x - b.x, p.y - b.y))[0]; if (h && Math.hypot(p.x - h.x, p.y - h.y) < 95) S.fuetter(h) },
    tipp(p) { if (heu.some(h => zeit - h.weg < .7)) return; if (kuh > .4 && Math.hypot(p.x - 195, p.y - (maul() - 70)) < 110) { wackel = zeit; return Ton.muh(.2, 1.02, 1.4) } if (Math.hypot(p.x - 195, p.y - cy()) < 195 && !lauf && (feld < 0 || RAD[feld].wuff || RAD[feld].muh)) S.dreh() },
    zug(a, p) { if (!lauf && !hunger && runter && Math.hypot(p.x - runter.x, p.y - runter.y) > 32 && Math.hypot(runter.x - 195, runter.y - cy()) < 205 && (feld < 0 || RAD[feld].wuff || RAD[feld].muh)) { runter = { ...runter, x: 1e4 }; S.dreh() } },
    mal() { X.fillStyle = '#5d0a18'; X.fillRect(links, oben, VW, VH) },
    drueber(dt) {
      const g = X.createRadialGradient(195, cy(), 60, 195, cy(), 330); g.addColorStop(0, 'rgba(255,206,120,.42)'); g.addColorStop(1, 'rgba(255,170,80,0)'); X.fillStyle = g; X.fillRect(links, oben, VW, VH);
      if (lauf) { const k = Math.min(1, (zeit - lauf.t) / lauf.d), alt = w; w = lauf.a + (lauf.e - lauf.a) * (1 - Math.pow(1 - k, 3.3)); v = (w - alt) / Math.max(dt, .001); const s0 = Math.floor((w + G / 2) / G); if (s0 !== schlag) { schlag = s0; Ton.tack(); wackel = zeit } if (k >= 1) { const z = lauf.ziel; lauf = null; S.steh(z) } }
      const Y = cy(), z = q(); mal('radfuss', 195, Y + 218 * z, z); mal('rad', 195, Y, z, w); mal('radnabe', 195, Y, z * (lauf ? 1 : 1 + Math.sin(zeit * 3) * .025)); mal('zeiger', 195, Y - 184 * z, z, lauf ? -Math.min(.5, Math.max(0, .5 - (zeit - wackel) * 4)) : 0);
      kuh += (kuhZiel - kuh) * Math.min(1, dt * 5); if (kuh < .02) ky = 2000; U = ($('#radunten').getBoundingClientRect().top - cv.getBoundingClientRect().top) / s + oben; if (kuh > .02) { const zy = fress ? U - 262 : U - 6; if (ky > 1900) ky = zy; ky += (zy - ky) * Math.min(1, dt * 7); const y = misch(oben + VH + 180, ky, kuh), m = zeit - kau < 1 ? Math.sin((zeit - kau) * 24) * 4 : 0; X.fillStyle = `rgba(10,3,12,${kuh * .32})`; X.fillRect(links, oben, VW, VH); mal('kuhschatten', 195, y + m, 1.05, Math.sin(zeit * 1.3) * .03); const zu = (zeit % 3.4) < .14 ? .15 : 1; for (const s1 of [-1, 1]) { X.fillStyle = '#fff4dc'; X.beginPath(); X.ellipse(195 + s1 * 46, y - 22 + m, 10, 11 * zu, 0, 0, TAU); X.fill(); X.fillStyle = '#0a0e24'; X.beginPath(); X.ellipse(195 + s1 * 45, y - 19 + m, 5.5, 6.5 * zu, 0, 0, TAU); X.fill() } }
      if (hund) { const u = zeit - hund, h = Math.min(1, u * 3) * (u > 2.6 ? Math.max(0, 1 - (u - 2.6) * 3) : 1); mal('hundkopf', 195, oben + VH + 90 - h * 165 - Math.abs(Math.sin(u * 7)) * 12, 1.25, Math.sin(u * 9) * .06) }
      for (const h of heu) { let x = h.x, y = h.y, a = 1, r = h.r + Math.sin(zeit * 3 + h.x) * .05, gr0 = .82 * feder(klemm((zeit - h.t0) / .4, 0, 1)); if (h.weg) { const u = (zeit - h.weg) / .42; if (u >= 1) continue; x = misch(h.x, 195, u); y = misch(h.y, maul(), u) - Math.sin(u * Math.PI) * 90; r += u * 3; gr0 *= 1 - u * .45 } mal('heu', x, y, gr0, r, a) } teileMal(dt)
    }
  }; const maul = () => misch(oben + VH + 180, ky, kuh) + 84;
  K.classList.remove('weg'); text(''); knopf('Drehen!', () => S.dreh()); $('#radselbst').onclick = () => !lauf && !hunger && S.nimm(null); return S;
}

/* ================= 3D-Orte ================= */
let ortAn = null; const inset = n => { const e = document.createElement('i'); e.style.cssText = `position:absolute;visibility:hidden;height:env(safe-area-inset-${n},0px)`; document.body.append(e); const h = e.offsetHeight; e.remove(); return h };
function ort3d(nr, wahl) { return new Promise(ok => { const f = document.createElement('iframe'); f.id = 'ort'; f.title = 'Suche in 3D'; f.allow = 'autoplay; fullscreen'; f.src = `3d/ort.html?nr=${nr + 1}&k=${wahl}&o=${inset('top')}&u=${inset('bottom')}${Ton.stumm ? '&stumm=1' : ''}`; Ton.lied('stille'); Ton.pause(true); ortAn = f; window.ortFertig = gut => { if (!ortAn) return; ortAn = null; window.ortFertig = null; Ton.pause(document.hidden); Ton.wecken(); f.remove(); vorher = performance.now(); ok(gut) }; document.body.append(f); f.focus() }) }
window.tonGleich = st => { if (Ton.stumm !== st) { Ton.schalten(); tonKnopf() } };

/* ================= Schneiden nach Rezept ================= */
const FALSCH = ['schuh', 'ente', 'hut'];
function schnittSzene(nr, wahl) {
  const sek = Ton.schlag(wahl), K = KUECHE[wahl], abst = Math.max(1, Math.ceil([1.45, 1.15, .92][nr] / sek - .15)), soll = [10, 14, 18][nr], anteil = [.24, .36, .44][nr], MAX = 95, VORL = 1.25, alle = [...K.fund, ...K.mehr];
  const rezept = []; while (rezept.length < soll) { const a = alle[Math.random() * 6 | 0]; if (a !== rezept[rezept.length - 1]) rezept.push(a) }
  let da = [], naechst = Math.ceil(3 / sek), i = 0, alt = 195, falschInFolge = 0, z0 = 0, kette = 0, best = 0, fehler = 0, fertig, aus = 0, hund = { x: 195, y: 0, r: 0, sprung: 0 }, maul = null, hell = 0, rot = 0, tipp = nr === 0, gezeigt = -1; const G = 560;
  $('#stand').innerHTML = `<i>${['Erster', 'Zweiter', 'Dritter'][nr]} Akt</i><br><span></span>`; const punkte = $('#stand span'), zeigKette = () => punkte.textContent = kette > 2 ? `${kette} in Folge` : `${z0} von ${soll}`, streifen = $('#rezept'); zeigKette();
  const zeigRezept = () => { if (gezeigt === z0) return; gezeigt = z0; streifen.innerHTML = '<b>Rezept</b>' + rezept.slice(z0, z0 + 5).map((a, j) => `<img class="${j ? '' : 'jetzt'}" alt="" src="bilder/z_${a}.webp">`).join('') }; zeigRezept(); streifen.classList.remove('weg');
  Ton.lied(wahl, nr + 1, 1.2); wort('akt' + (nr + 1), 195, oben + VH * .46, .95, 2.2);
  const lage = (z, t) => { const d = t - z.T; return { x: z.x + (z.x - z.x0) * d * .35, y: z.yz + .5 * G * d * d, r: d * 1.5 } };
  const wirf = (T, x) => { // Was fliegt, wird erst beim Wurf entschieden: Es muss immer die nächste Zutat zu bekommen sein
    const luft = da.filter(z => z.gut && !z.weg).length, ziel = rezept[z0 + luft], falsch = !ziel || (i > (nr ? 0 : 2) && falschInFolge < 2 && Math.random() < anteil), y = zuf(oben + 300 + kopfY(), 540); let art = ziel; if (falsch) { falschInFolge++; const tabu = rezept.slice(z0, z0 + 3), m = alle.filter(a => !tabu.includes(a)); art = Math.random() < .5 || !m.length ? FALSCH[Math.random() * 3 | 0] : m[Math.random() * m.length | 0] } else falschInFolge = 0; da.push({ T, x, x0: misch(195, x, .3), yz: y, art, gut: !falsch }) };
  const S = {
    ende: new Promise(ok => fertig = ok), get offen() { return da.filter(z => z.da && !z.weg).map(z => ({ x: z.px, y: z.py, art: z.art, ok: z.art === rezept[z0] })) }, get stand() { return { z0, soll, fehler } },
    zug(a, p, weg) { if (weg < 16 || aus) return; const w = Math.atan2(p.y - a.y, p.x - a.x); for (const z of da) if (z.da && !z.weg && abstand(z.px, z.py, a, p) < 48) S.treffer(z, w) },
    treffer(z, w) {
      if (z.art !== rezept[z0]) { if (z.prall && zeit - z.prall < .5) return; z.prall = zeit; z.gut = false; kette = 0; fehler++; rot = 1; zeigKette(); wort('naja', z.px, z.py - 58, .5, .8); FALSCH.includes(z.art) ? (Ton.klong(z.art === 'ente'), z.weg = 1, stuecke.push({ ganz: 1, k: 'z_' + z.art, x: z.px, y: z.py, w: 0, q: 1.12, r: z.pr, vx: Math.cos(w) * 260, vy: -260, vr: 9, t: 1.6 })) : (Ton.klong(), z.weg = 1, stuecke.push({ ganz: 1, k: 'z_' + z.art, x: z.px, y: z.py, w: 0, q: 1.12, r: z.pr, vx: Math.cos(w) * 200, vy: -200, vr: 7, t: 1.6 })); if (navigator.vibrate) navigator.vibrate([12, 40, 12]); if (fehler === 1) zeigTipp('Hoppla! Schneide nur, was im Rezept als Nächstes leuchtet.'); return }
      z.weg = 1; z0++; kette++; best = Math.max(best, kette); const d = Math.abs(Ton.zeit - z.T), g = d < .15 ? 2 : d < .32 ? 1 : 0; halbiere({ art: z.art, x: z.px, y: z.py, r: z.pr, q: 1.12 }, 0, w); Ton.schnitt(kette % 6, g); if (navigator.vibrate) navigator.vibrate(g > 1 ? 16 : 9); hell = Math.min(1, hell + .25); if (kette % 8 === 0) { wort('bravissimo', 195, oben + VH * .5, 1, 1.2); Ton.applaus(1.1, .6); schnipsel(195, oben + VH * .5, 40, BUNT, 420) } else if (g > 1) wort('bravo', z.px, z.py - 56, .5, .7); zeigKette(); zeigRezept(); tipp = false
    },
    mal(dt) {
      const t = Ton.zeit, sch = t / sek; buehneHinten(wahl); hell = Math.max(0, hell - dt * .5); rot = Math.max(0, rot - dt * 2.5);
      while (!aus && z0 < soll && t < MAX && naechst * sek - VORL <= t) { const T = naechst * sek, b = Math.min(VW, 430) / 2 - 78; if (nr > 0 && i % (nr === 1 ? 5 : 3) === 2) { const m = Math.random() < .5 ? 1 : -1; wirf(T, 195 - m * b * .66); wirf(T + (nr === 1 ? .1 : .16), 195 + m * b * .66) } else { let x; do x = 195 + zuf(-b, b); while (Math.abs(x - alt) < 45); alt = x; wirf(T, x) } i++; naechst += abst }
      if (hell) { X.save(); X.globalCompositeOperation = 'screen'; const g = X.createRadialGradient(195, 430, 0, 195, 430, 330); g.addColorStop(0, `rgba(255,226,150,${hell * .4})`); g.addColorStop(1, 'rgba(255,200,100,0)'); X.fillStyle = g; X.fillRect(links, oben, VW, VH); X.restore() }
      for (const z of da) { const d = t - z.T; if (z.weg) continue; const q = lage(z, t), jetzt = z.art === rezept[z0]; z.da = d > -.95; z.px = q.x; z.py = q.y; z.pr = q.r; if (d > .8) { z.weg = 1; if (z.gut && jetzt) { kette = 0; zeigKette() } if (!FALSCH.includes(z.art)) { hund.sprung = .55; hund.zx = klemm(z.x, 90, 300); maul = z.art; Ton.haps(); spaeter(1.3, () => maul = null) } continue }
        if (jetzt && d < .3 && d > -.95) { const n = klemm(1 + d / .95, 0, 1); X.save(); X.lineWidth = 4; X.strokeStyle = `rgba(255,236,170,${n * .95})`; X.setLineDash([3, 8]); X.lineCap = 'round'; X.beginPath(); X.arc(q.x, q.y, 48 + (1 - n) * 52, 0, TAU); X.stroke(); X.restore() } mal('z_' + z.art, q.x, q.y, 1.12, q.r) }
      da = da.filter(z => !z.weg); stueckeMal(dt); if (tipp && t > 1.7) { const z = da.find(z => z.da && z.art === rezept[z0]); if (z) { const u = (zeit * 1.5) % 1; mal('messer', z.px + misch(-62, 62, u), z.py + misch(40, -40, u), .46, Math.PI * .8, Math.sin(u * Math.PI)) } }
      hund.sprung = Math.max(0, hund.sprung - dt); if (hund.zx) hund.x += (hund.zx - hund.x) * Math.min(1, dt * 12); hund.y = -Math.sin(hund.sprung / .55 * Math.PI) * 62; hund.r = Math.sin(zeit * 2) * .05; buehneVorn(sch, hund, maul);
      // Das Phantom schaut abwechselnd links und rechts herein, wenn es etwas Falsches wirft
      const f = da.find(z => !z.gut && t - z.T > -1.2 && t - z.T < 0); S.ph = klemm((S.ph || 0) + (f ? 1 : -1) * dt * 5, 0, 1); if (f) S.phS = f.x > 195 ? 1 : -1; if (S.ph) mal('phantomklein', 195 + S.phS * (VW / 2 + 60 - S.ph * 74), 640, .95, -S.phS * .16 * S.ph);
      teileMal(dt); worteMal(dt); if (rot) { X.fillStyle = `rgba(180,16,40,${rot * .22})`; X.fillRect(links, oben, VW, VH) }
      if (!aus && (z0 >= soll || t >= MAX)) { aus = zeit; streifen.classList.add('weg'); Ton.applaus(3); wort(fehler < 2 ? 'da_capo' : 'bravo', 195, oben + VH * .45, 1, 2); schnipsel(120, 420, 34, BUNT, 420); schnipsel(270, 420, 34, BUNT, 420); spaeter(2.1, () => fertig({ treffer: z0, von: soll, best, fehler })) }
    }
  }; return S;
}
function zeigTipp(s) { const e = $('#zuruf'); e.textContent = s; e.classList.remove('weg'); clearTimeout(zeigTipp.t); zeigTipp.t = setTimeout(() => e.classList.add('weg'), 3400) }

/* ================= Verfolgungsjagd hinter der Bühne ================= */
function jagdSzene() {
  let x = 0, tempo = 0, y = 0, vy = 0, luft = 0, nah = 0, dinge = [], naechst = 2.4, t0 = zeit, fertig, stolper = 0, zaehl = 0, modus = 'lauf', kiste = { y: 0, seil: true, t: 0 }, fall = 0, erster = true; const BODEN = 742, S = {
    ende: new Promise(ok => fertig = ok), get stand() { return { modus, nah, luft, d: dinge.filter(d => !d.durch).map(d => d.x)[0] } },
    sprung() { if (modus === 'lauf' && luft < 2) { vy = luft ? -560 : -690; luft++; Ton.klick(); erster = false } },
    runter() { if (modus === 'lauf') S.sprung() },
    zug(a, p, weg) { if (modus === 'falle' && kiste.seil && weg > 22 && abstand(kiste.px, oben + 210, a, p) < 95) S.schneid() },
    schneid() { if (!kiste.seil) return; kiste.seil = false; kiste.t = zeit; zeigTipp.t && $('#zuruf').classList.add('weg'); Ton.schnitt(5, 2); if (navigator.vibrate) navigator.vibrate([20, 40, 30]); schnipsel(kiste.px, oben + 210, 20, ['#b98549', '#efcf94', '#fff4d6']) },
    mal(dt) {
      const u = zeit - t0; if (modus === 'lauf') { tempo += ((stolper > 0 ? 130 : 330 + Math.min(110, u * 5)) - tempo) * Math.min(1, dt * 4); x += tempo * dt; stolper = Math.max(0, stolper - dt); nah = klemm(nah + dt * (stolper ? 0 : .038 + Math.max(0, u - 22) * .003), 0, 1); vy += 1750 * dt; y = Math.min(0, y + vy * dt); if (y === 0) { vy = 0; luft = 0 }
        if (u > naechst && nah < .9) { naechst = u + zuf(1.15, 1.9) - Math.min(.35, u * .015); dinge.push({ x: 520, art: ['truhe_zu', 'schachtel_u', 'z_hut', 'schachtel_u'][zaehl++ % 4] }) }
        for (const d of dinge) { d.x -= tempo * dt; if (!d.durch && d.x < 118 && d.x > 40 && y > -46) { d.durch = 1; stolper = .7; nah = Math.max(0, nah - (u > 30 ? 0 : .04)); Ton.bums(); schnipsel(d.x, 730, 14, BUNT, 260); d.fl = 1 } if (!d.durch && d.x <= 40) { d.durch = 1; nah = Math.min(1, nah + .055); Ton.schnitt(zaehl % 6, 1) } if (d.fl) { d.hoch = (d.hoch || 0) + 420 * dt; d.x += 500 * dt } } dinge = dinge.filter(d => d.x > -120 && d.x < 700);
        if (nah >= 1 && !dinge.some(d => !d.durch) && y === 0) { modus = 'falle'; Ton.lied('stille'); Ton.dunkel(); zeigTipp('Es sitzt in der Falle! Schneid das Seil durch!'); clearTimeout(zeigTipp.t) } } else tempo *= 1 - Math.min(1, dt * 6), x += tempo * dt;
      const r0 = Math.floor(x / 680); for (const k of [r0, r0 + 1]) mal('raum' + (((k % 3) + 3) % 3 + 1), links + k * 680 - x, 0); X.fillStyle = 'rgba(8,6,40,.34)'; X.fillRect(links, oben, VW, VH);
      const px = misch(330, 278, nah) + (modus === 'falle' ? -83 : 0), angst = modus === 'falle' ? Math.sin(zeit * 30) * 3 : 0, hop = modus === 'lauf' ? Math.abs(Math.sin(zeit * 11)) * 16 : 0; const licht = X.createRadialGradient(px, 560, 20, px, 560, 230); licht.addColorStop(0, 'rgba(255,214,140,.42)'); licht.addColorStop(1, 'rgba(255,190,100,0)'); X.fillStyle = licht; X.fillRect(links, oben, VW, VH);
      { const f = modus === 'lauf' ? 1 : .25, cx = px + angst, o = 590 - hop, wind = i => Math.sin(zeit * 12 * (.4 + f * .6) + i * 1.4) * 9 * f; for (let i = 0; i < 4; i++) { const bx = cx - 34 + i * 23, b = Math.sin(zeit * 22 + (i % 2) * 3.1) * 15 * f; X.strokeStyle = '#0a0e24'; X.lineWidth = 15; X.lineCap = 'round'; X.beginPath(); X.moveTo(bx, 700 - hop); X.lineTo(bx + b, 762 - Math.max(0, b) * .5); X.stroke() } for (const [fa, d0] of [['#6d1226', 8], ['#171331', 0]]) { X.fillStyle = fa; X.beginPath(); X.moveTo(cx - 30, o - 60); X.lineTo(cx + 40, o - 60); X.bezierCurveTo(cx + 62, o + 30, cx + 58, o + 90, cx + 66 + d0, 738 - hop); for (let i = 0; i < 5; i++) { const x1 = cx + 66 - (i + 1) * (26 + f * 12), yy = 738 - hop + (i % 2 ? 0 : 10) - (i * f * 9) + wind(i) + d0; X.quadraticCurveTo(x1 + 15, yy + 14, x1, yy) } X.bezierCurveTo(cx - 90 - f * 34, o + 70, cx - 46, o + 10, cx - 30, o - 60); X.fill() } }
      mal('phantom', px + angst, 548 - hop, 1.02, modus === 'lauf' ? .1 + Math.sin(zeit * 11) * .05 : Math.sin(zeit * 3) * .03);
      for (const d of dinge) { X.fillStyle = 'rgba(0,0,10,.35)'; X.beginPath(); X.ellipse(d.x, 768, 44, 8, 0, 0, TAU); X.fill(); mal(d.art, d.x, (d.art === 'z_hut' ? 738 : d.art === 'truhe_zu' ? 726 : 736) - (d.hoch || 0), d.art === 'z_hut' ? 1.15 : d.art === 'truhe_zu' ? .62 : .72, d.fl ? zeit * 9 : 0) }
      X.fillStyle = 'rgba(0,0,10,.35)'; X.beginPath(); X.ellipse(92, 770, 62 + y * .2, 9, 0, 0, TAU); X.fill(); const lf = modus === 'lauf' && luft === 0; mal('hund', 92 - 66, 716 + y - (lf ? Math.abs(Math.sin(zeit * 13)) * 11 : 0), .74, (lf ? Math.sin(zeit * 13) * .05 : 0) + klemm(vy * .0004, -.22, .22) + (stolper ? Math.sin(zeit * 40) * .08 : 0));
      if (modus === 'falle') { kiste.px = px; const f = kiste.seil ? 0 : zeit - kiste.t, ky = kiste.seil ? oben + 300 + Math.sin(zeit * 1.6) * 5 : Math.min(500, oben + 300 + f * f * 1500); X.lineCap = 'round'; X.strokeStyle = '#b98549'; X.lineWidth = 9; X.beginPath(); X.moveTo(px, oben - 20); X.lineTo(px, kiste.seil ? ky - 50 : oben + 200); X.stroke(); X.strokeStyle = '#efcf94'; X.lineWidth = 2; X.setLineDash([5, 6]); X.stroke(); X.setLineDash([]); mal('kiste', px, ky, 1.25, kiste.seil ? Math.sin(zeit * 1.6) * .03 : 0); if (kiste.seil) { const w = (zeit * .8) % 1, a = Math.sin(w * Math.PI); mal('messer', px + misch(-80, 80, w), oben + 210, .5, Math.PI, a) } else if (ky >= 500 && !fall) { fall = zeit; Ton.bums(); Ton.muh(.4, 1.1, 1.2); schnipsel(px, 520, 60, ['#a9713f', '#dcab70', '#fff1d0', '#f2c21f'], 460); spaeter(1.1, fertig) } if (fall) { X.fillStyle = `rgba(4,4,22,${klemm((zeit - fall - .5) * 2, 0, 1)})`; X.fillRect(links, oben, VW, VH) } }
      else { const w = Math.min(270, VW - 110), x0 = 195 - w / 2, y0 = 806; X.fillStyle = 'rgba(14,6,30,.75)'; X.fillRect(x0 - 4, y0 - 4, w + 8, 16); X.fillStyle = '#f3c14f'; X.fillRect(x0, y0, w * nah, 8); mal('hundkopf', x0 + w * nah, y0 + 4, .3); mal('herz', x0 + w + 12, y0 + 6, .42); if (erster && u > .8) { X.save(); X.fillStyle = '#ffefc9'; X.strokeStyle = 'rgba(40,4,20,.85)'; X.lineWidth = 6; X.lineJoin = 'round'; X.textAlign = 'center'; X.font = 'italic 700 30px "Bodoni 72",Didot,Georgia,serif'; X.strokeText('Tippen zum Springen!', 195, oben + 250); X.fillText('Tippen zum Springen!', 195, oben + 250); X.restore() } } teileMal(dt); worteMal(dt)
    }
  }; return S;
}
