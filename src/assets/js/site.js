{
const d = document, root = d.documentElement, G = window.gsap;
const $ = (s, c = d) => c.querySelector(s);
const $$ = (s, c = d) => [...c.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)');
const still = () => !G || RM.matches;
/* Texte, die erst im Script entstehen. Alles andere kommt aus dem HTML der jeweiligen Sprache (src/_data/ui.yml). */
const TX = root.lang === 'en'
  ? {qn: 'Quick navigation', anfang: 'Top', kp: 'Profile', kontakt: 'Contact', hoch: 'Back to top', von: 'of', frueher: 'Earlier', weiter: 'Next', kopiert: 'Copied', hand: 'Please copy by hand'}
  : {qn: 'Schnellnavigation', anfang: 'Anfang', kp: 'Kurzprofil', kontakt: 'Kontakt', hoch: 'Nach oben', von: 'von', frueher: 'Früher', weiter: 'Weiter', kopiert: 'Kopiert', hand: 'Bitte von Hand kopieren'};

/* Hell und dunkel: ohne eigene Wahl gilt das System. Der Schalter setzt data-theme auf html und merkt sich die Wahl;
   entspricht sie wieder dem System, wird sie vergessen, damit die Seite dem System weiter folgt. aria-pressed heißt: dunkel. */
const darkQ = matchMedia('(prefers-color-scheme: dark)'), themeBtn = $('.theme');
const isDark = () => root.dataset.theme ? root.dataset.theme === 'dark' : darkQ.matches;
let themeHook = () => {};
const themeSync = () => { themeBtn?.setAttribute('aria-pressed', String(isDark())); themeHook(); };
function themeSet(dark) {
  const apply = () => {
    if (dark === darkQ.matches) { delete root.dataset.theme; try { localStorage.removeItem('theme'); } catch (e) {} }
    else { root.dataset.theme = dark ? 'dark' : 'light'; try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {} }
    themeSync();
  };
  if (d.startViewTransition && !RM.matches) d.startViewTransition(apply); else apply();
}
themeBtn?.addEventListener('click', () => themeSet(!isDark()));
darkQ.addEventListener?.('change', themeSync);
themeSync();

const world = $('#world'), claimWrap = $('.claim-wrap'), claim = $('.claim'), route = $('.route');
const line = $('.line'), lit = $('.lit'), dash = $('.dash'), token = $('.token');
const dlg = $('#station'), sc = $('.st', dlg), closeBtn = $('.close', dlg);
const main = $('.main', dlg), mid = $('.mid', dlg), countEl = $('.count', dlg), zoneEl = $('.zl', dlg), periodEl = $('.pl', dlg);
const bigSr = $('.big .sr', dlg), bigV = $('.big .v', dlg), titleEl = $('#st-title'), subEl = $('.sub', main), bodyEl = $('.body', main);
const prevBtn = $('.prev', dlg), nextBtn = $('.next', dlg), strip = $('.strip', dlg), live = $('.live', dlg);

const stations = $$('.halt').map((li, i) => ({
  i, li, id: li.dataset.id, short: li.dataset.short, period: li.dataset.period || '', dur: li.dataset.dur || '',
  years: $('.y', li).textContent.trim(), zone: li.dataset.zoneLabel || '', bereich: li.dataset.bereich || 'arbeit',
  title: $('.go', li).textContent.trim(), sub: $('.sub', li).textContent.trim(),
  more: $('.more', li), btn: $('.go', li), node: $('.node', li)
}));
const N = stations.length;
const byId = id => stations.findIndex(s => s.id === id);
let started = false, cur = -1, busy = false, wantClose = false, fraf = 0, k = -1, scr, FY = 1e9, PY = 1e9;

/* Rastpunkte: jede Station rastet mit ihrer Oberkante oben ein (S = Scrollposition), der Punkt sitzt auf ihrem Knoten (y, ab Oberkante der Strecke) */
const targets = stations.map(s => ({node: s.node, s, y: 0}));
const S = stations.map(() => 0);

/* Icons: jede Linie ist eine eigene Ebene mit Tiefe. Beim Einrasten baut sich das Bild Strich für Strich auf und fliegt von allen Seiten ein,
   dahinter schwebt ein blasses Echo. Beim Scrollen und mit dem Zeiger schieben sich die Ebenen gegeneinander (Parallax). */
const SVGNS = 'http://www.w3.org/2000/svg', GHOST = .5;
const g2 = cls => { const g = d.createElementNS(SVGNS, 'g'); g.setAttribute('class', cls); return g; };
for (const s of stations) {
  const svg = $('.pic', s.li);
  if (!svg) continue;
  const ic = s.ic = {svg, shapes: [], echo: null, tl: null, float: null, on: false};
  $$('path,line,circle,rect,polyline,polygon,ellipse', svg).forEach((el, i) => {
    const par = g2('par');
    par.style.setProperty('--d', (((i * 7) % 5 - 2) / 2 || .4).toFixed(2));
    el.replaceWith(par); par.append(el);
    el._len = el.getTotalLength ? el.getTotalLength() : 24;
    const dd = +par.style.getPropertyValue('--d'), a = (s.i * 57 + i * 137.5) * Math.PI / 180, r = 5 + Math.abs(dd) * 5 + (i % 2) * 2;
    el._fly = {x: Math.cos(a) * r, y: Math.sin(a) * r, rot: dd * 22};
    ic.shapes.push(el);
  });
  const par = g2('par'), echo = g2('echo');
  par.style.setProperty('--d', '-1.8');
  ic.shapes.forEach(el => echo.append(el.cloneNode(false)));
  par.append(echo); svg.prepend(par);
  ic.echo = echo;
  // Ruhezustand: die Linien sind weg, nur die blasse Punktkontur steht da wie ein Bauplan
  if (!still()) { G.set(ic.shapes, {opacity: 0}); G.set(echo, {opacity: GHOST, scale: 1, svgOrigin: '12 12'}); }
}
let mx = 0, my = 0;
function iconStroke() {
  for (const s of stations) {
    if (!s.ic) continue;
    const sc = s.ic.svg.getBoundingClientRect().width / 24 || 1;
    s.ic.svg.style.strokeWidth = (2.25 / sc).toFixed(3);
    s.ic.echo.style.strokeWidth = (1.1 / sc).toFixed(3);
  }
}
function iconIn(s) {
  const ic = s.ic;
  if (!ic || ic.on || still()) return;
  ic.on = true;
  ic.tl && ic.tl.kill(); ic.float && ic.float.kill();
  G.killTweensOf([...ic.shapes, ic.echo, ic.svg]);
  s.li.style.setProperty('--mx', mx.toFixed(3)); s.li.style.setProperty('--my', my.toFixed(3));
  const tl = ic.tl = G.timeline({defaults: {ease: 'expo.out'}});
  ic.shapes.forEach((el, i) => {
    const f = el._fly;
    tl.fromTo(el,
      {strokeDasharray: el._len + ' ' + el._len * 2, strokeDashoffset: el._len, x: f.x, y: f.y, rotation: f.rot, scale: .72, opacity: 0, transformOrigin: '50% 50%'},
      {strokeDashoffset: 0, x: 0, y: 0, rotation: 0, scale: 1, opacity: 1, duration: 1.15, onComplete: () => G.set(el, {clearProps: 'strokeDasharray,strokeDashoffset'})},
      i * .09);
  });
  // die Punktkontur weitet sich aus dem Bauplan nach außen
  tl.fromTo(ic.echo, {opacity: GHOST, scale: 1, rotation: 0, svgOrigin: '12 12'}, {opacity: .34, scale: 1.3, rotation: 0, duration: 1.7}, 0)
    .add(() => { ic.float = G.to(ic.echo, {y: .7, rotation: 1.6, duration: 3.4, ease: 'sine.inOut', yoyo: true, repeat: -1}); });
}
function iconOut(s) {
  const ic = s && s.ic;
  if (!ic || !ic.on) return;
  ic.on = false;
  ic.tl && ic.tl.kill(); ic.float && ic.float.kill();
  G.killTweensOf([...ic.shapes, ic.echo, ic.svg]);
  // Gegenstück zum Aufbau: die Linien laufen über ihr Ende hinaus, fliegen zur anderen Seite weg, in umgekehrter Reihenfolge
  const n = ic.shapes.length;
  const tl = ic.tl = G.timeline({defaults: {ease: 'power3.in'}});
  ic.shapes.forEach((el, i) => {
    const f = el._fly;
    if (!el.style.strokeDasharray) G.set(el, {strokeDasharray: el._len + ' ' + el._len * 2, strokeDashoffset: 0});
    tl.to(el, {strokeDashoffset: -el._len, x: -f.x, y: -f.y, rotation: -f.rot, scale: .72, opacity: 0, transformOrigin: '50% 50%', duration: .75}, (n - 1 - i) * .06);
  });
  tl.to(ic.echo, {opacity: GHOST, scale: 1, rotation: 0, y: 0, duration: .9, ease: 'expo.out'}, 0)
    .to(s.li, {'--mx': 0, '--my': 0, duration: .6, ease: 'power2.out'}, 0);
}
// Parallax beim Scrollen: Abstand der Station zur Rastlage (-1 bis 1) als Variable, die CSS pro Ebene mit der Tiefe verrechnet (siehe frame)
// Parallax mit dem Zeiger (nur Maus): die Ebenen der aktiven Station folgen weich
const fine = matchMedia('(hover: hover) and (pointer: fine)');
let tx = 0, ty = 0, zraf = 0;
function glide() {
  zraf = 0;
  mx += (tx - mx) * .1; my += (ty - my) * .1;
  const s = k > -1 && stations[k];
  if (s && s.ic && s.ic.on) { s.li.style.setProperty('--mx', mx.toFixed(3)); s.li.style.setProperty('--my', my.toFixed(3)); }
  if (Math.abs(tx - mx) > .003 || Math.abs(ty - my) > .003) zraf = requestAnimationFrame(glide);
}
addEventListener('pointermove', e => {
  if (still() || !fine.matches || root.classList.contains('lock')) return;
  tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1;
  if (!zraf) zraf = requestAnimationFrame(glide);
}, {passive: true});

/* Streckenband in der Detailansicht */
for (const s of stations) {
  const li = d.createElement('li'), b = d.createElement('button');
  b.type = 'button';
  b.innerHTML = '<span class="dot" aria-hidden="true"></span><span class="sy"></span><span class="sn"></span>';
  $('.sy', b).textContent = s.years;
  $('.sn', b).textContent = s.short;
  b.addEventListener('click', () => go(s.i));
  li.append(b);
  strip.append(li);
}
const stripBtns = $$('button', strip);

/* Claim exakt auf die Breite setzen */
function fit() {
  claimWrap.style.fontSize = '';
  claim.classList.add('measure');
  const fs = parseFloat(getComputedStyle(claim).fontSize);
  const w = Math.max(...$$('.ln', claim).map(l => l.getBoundingClientRect().width));
  claim.classList.remove('measure');
  const avail = claim.clientWidth;
  if (w > avail) claimWrap.style.fontSize = Math.floor(fs * avail / w * 0.96) + 'px';
}

/* Jeder Eintrag soll in eine Bildschirmhöhe abzüglich Vorschau passen, damit die nächste Zeile unten sichtbar bleibt.
   Passt er nicht, fällt zuerst die Faktenliste weg, dann der Teaser, dann die Tags, dann das Bild, dann wird die Schrift kleiner, dann fällt die Zeile mit Bereich und Zeitraum weg, zuletzt werden die Abstände enger. */
/* Die Startseite soll bis zur Überschrift "Der Verlauf" genau in den Bildschirm passen. Reicht die Höhe nicht, wird stufenweise enger gesetzt. */
function heroFit() {
  const hero = $('.hero'), steps = ['s1', 's2', 's3', 's4', 's5'];
  hero.classList.remove(...steps);
  const room = parseFloat(getComputedStyle(hero).minHeight) || 0;
  for (const k of steps) {
    if (hero.offsetHeight <= room + 1) break;
    hero.classList.add(k);
    if (k === 's3') claimWrap.style.fontSize = Math.floor(parseFloat(getComputedStyle(claim).fontSize) * .76) + 'px';
  }
}

/* Die Vorschau unten zeigt den Titel der nächsten Station vollständig: jede Station bekommt dessen Zeilenzahl (--nl), die Höhe rechnet CSS */
function peeks() {
  stations.forEach(({ li }, i) => {
    const t = stations[i + 1] && $('.t', stations[i + 1].li);
    if (!t) { li.style.removeProperty('--nl'); return; }
    const cs = getComputedStyle(t), inner = t.offsetHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    li.style.setProperty('--nl', Math.max(1, Math.round(inner / parseFloat(cs.lineHeight))));
  });
}

function squeeze() {
  for (const { li } of stations) {
    li.classList.remove('t1', 't2', 't3', 't4', 't5', 't6', 't7');
    // Ein einzelnes langes Wort im Hook (zum Beispiel "Versorgungswirtschaft:") darf nicht über den Rand laufen: die Schrift schrumpft gerade so weit, dass es passt
    li.style.removeProperty('--hs');
    const avail = $('.txt', li).clientWidth, widest = Math.max(0, ...$$('.hook .w', li).map(w => w.getBoundingClientRect().width));
    if (avail && widest > avail) li.style.setProperty('--hs', Math.max(.55, avail / widest * .985).toFixed(3));
    const room = parseFloat(getComputedStyle(li).minHeight) || 0;
    for (const k of ['t1', 't2', 't3', 't4', 't5', 't6', 't7']) {
      if (li.offsetHeight <= room + 1) break;
      li.classList.add(k);
    }
  }
}

const maxScroll = () => root.scrollHeight - innerHeight;

/* Linie und Rastpunkte vermessen */
function layout() {
  const top = route.getBoundingClientRect().top;
  const cy = el => { const r = el.getBoundingClientRect(); return r.top + r.height / 2 - top; };
  stations.forEach((st, i) => { S[i] = Math.round(scrollY + st.li.getBoundingClientRect().top); targets[i].y = cy(st.node); });
  FY = Math.min(maxScroll(), $('#kontakt').offsetTop);
  PY = Math.min(FY, $('#kurzprofil').offsetTop);
  // Die Linie beginnt an der ersten Station: davor nur ein kurzer gestrichelter Vorlauf (offen nach vorn), der ausblendet.
  // Bei einem Bereichswechsel wechselt die Farbe der Linie auf Höhe des Bereichsnamens.
  const y1 = targets[0].y, yN = targets[N - 1].y;
  const run = Math.max(0, Math.min(y1 - 4, Math.round(Math.min(130, Math.max(72, innerHeight * .13)))));
  const colour = b => `var(--b-${b})`;
  let col = colour(stations[0].bereich), from = 0;
  const stops = [];
  for (const c of $$('.kick').slice(1)) {
    const y = cy(c) - y1;
    stops.push(`${col} ${from}px ${y}px`);
    from = y; col = colour(c.dataset.bereich);
  }
  stops.push(`${col} ${from}px 100%`);
  const bg = `linear-gradient(to bottom, ${stops.join(',')})`;
  Object.assign(dash.style, {top: (y1 - run) + 'px', height: run + 'px'});
  dash.style.setProperty('--dc', colour(stations[0].bereich));
  Object.assign(line.style, {top: y1 + 'px', bottom: 'auto', height: (yN - y1) + 'px', background: bg});
  Object.assign(lit.style, {top: y1 + 'px', background: bg});
  lit.dataset.max = yN - y1;
}

/* Der Punkt hängt am Scroll: zwischen zwei Stationen läuft er auf der Linie voraus zur nächsten und zieht die Seite hinterher,
   an der Rastlage sitzt er genau auf dem Knoten. Alles ergibt sich aus der Scrollposition, deshalb laufen Seite und Punkt immer synchron. */
let lastY = -1, lead = 0, idleT = 0, near = false;
/* Beim Scrollen ist der Punkt weg (schrumpft mit Anlauf und blendet aus), im Stillstand federt er an der Rastlage ein.
   .rest steuert nur diese Ein- und Ausblendung, die Position folgt weiter allein der Scrollposition. */
function settle() { idleT = 0; if (near && !root.classList.contains('lock')) token.classList.add('rest'); }
function hideToken(wait, ms = 120) {
  token.classList.remove('rest');
  clearTimeout(idleT);
  idleT = wait ? setTimeout(settle, ms) : 0;
}
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function activate(j) {
  if (j === k) return;
  if (k > -1) { stations[k].li.classList.remove('here'); iconOut(stations[k]); }
  k = j;
  if (k > -1) { stations[k].li.classList.add('here'); iconIn(stations[k]); }
}
function frame() {
  fraf = 0;
  if (!N) return;
  const y = scrollY, vh = innerHeight;
  if (lastY < 0) lastY = y;
  const dy = y - lastY; lastY = y;
  if (dy) lead += (Math.sign(dy) - lead) * .3;
  // Segment: a ist die letzte Station, deren Rastlage oben oder darüber liegt
  let a = -1;
  for (let i = 0; i < N; i++) if (S[i] <= y + .5) a = i;
  let ty;
  if (a < 0) ty = targets[0].y;
  else if (a >= N - 1) ty = targets[N - 1].y;
  else {
    const u = (y - S[a]) / (S[a + 1] - S[a]), g = u + lead * u * (1 - u);
    ty = targets[a].y + (targets[a + 1].y - targets[a].y) * g;
  }
  // nächste Rastlage, Größe und Zustand des Punkts
  let best = -1, bd = Infinity;
  for (let i = 0; i < N; i++) { const dd = Math.abs(S[i] - y); if (dd < bd) { bd = dd; best = i; } }
  const sc = 1 - .4 * smooth(0, vh * .22, bd);
  token.style.transform = `translate3d(0,${ty.toFixed(1)}px,0)`;
  token.style.setProperty('--s', sc.toFixed(3));
  token.classList.toggle('on', bd < 8);
  /* Sichtbar nur, wenn die Station eingerastet ist und die Seite ruht. Unterwegs und zwischen zwei Stationen bleibt der Punkt weg. */
  near = bd < 8;
  if (!near) hideToken(false);
  else if (Math.abs(dy) > .3) hideToken(true);
  else if (!idleT && !token.classList.contains('rest')) idleT = setTimeout(settle, 120);
  /* Farbige Linie: reicht bis zum Knoten der nächsten Station, damit der Abschnitt der aktiven Station selbst farbig ist
     (nicht der darüber). Zwischen zwei Stationen wächst sie mit dem Scrollen gleichmäßig zum nächsten Abschnitt. */
  const ny = i => targets[Math.min(i, N - 1)].y;
  const u = a < 0 ? Math.max(0, Math.min(1, y / Math.max(1, S[0]))) : a >= N - 1 ? 1 : (y - S[a]) / (S[a + 1] - S[a]);
  const lt = a < 0 ? ny(0) + (ny(1) - ny(0)) * u : ny(a + 1) + (ny(a + 2) - ny(a + 1)) * u;
  lit.style.height = Math.max(0, Math.min(+lit.dataset.max || 0, lt - targets[0].y)).toFixed(1) + 'px';
  activate(bd < vh * .3 ? best : -1);
  qSync(y, vh);
  // Parallax der Ebenen jeder Station (Abstand zur Rastlage, -1 bis 1)
  if (!still()) for (let i = 0; i < N; i++) {
    const p = (S[i] - y) / vh;
    if (Math.abs(p) < 1.3) stations[i].li.style.setProperty('--p', p.toFixed(3));
  }
}
const ask = () => { if (!fraf) fraf = requestAnimationFrame(frame); };
/* Anker beim Laden (#kontakt, #kurzprofil, #verlauf): Der Browser springt hin, bevor relayout() die Höhen setzt.
   Danach stimmt die Position nicht mehr und der Anker liegt außerhalb des Bildschirms.
   Deshalb nach jedem relayout() ohne Animation nachziehen, bis jemand selbst scrollt, tippt oder klickt.
   Stationen (#cronos) öffnet weiterhin start(). */
let anker = location.hash.length > 1 && byId(location.hash.slice(1)) < 0 ? location.hash.slice(1) : '';
for (const ev of ['wheel', 'touchstart', 'pointerdown', 'keydown']) addEventListener(ev, () => { anker = ''; }, {passive: true, once: true});
function zumAnker() {
  const t = anker && d.getElementById(anker);
  if (!t) return;
  root.style.scrollBehavior = 'auto';
  t.scrollIntoView({block: 'start'});
  root.style.scrollBehavior = '';
}
function relayout() {
  if (dlg.open || busy) return;
  // Kopfzeile kann umbrechen: Startseite füllt genau den Rest bis zur Überschrift "Der Verlauf"
  root.style.setProperty('--top', $('.top').offsetHeight + 'px');
  fit(); heroFit(); peeks(); squeeze(); iconStroke(); layout(); if (!RM.matches) pxMeasure();
  lastY = -1; frame();
  zumAnker();
}
addEventListener('scroll', ask, {passive: true});
addEventListener('keydown', e => { if (e.key === 'Tab') root.classList.add('kb-nav'); }, true);
for (const ev of ['wheel', 'touchstart', 'pointerdown']) addEventListener(ev, () => root.classList.remove('kb-nav'), {passive: true});
/* Das Einrasten an den Stationen übernimmt allein CSS (scroll-snap). Mausrad, Tasten, Touch und Scrollbalken bleiben beim Browser,
   der Punkt folgt in jedem Bild der echten Scrollposition. Nur der Klick auf "Verlauf" fährt gezielt zur ersten Station. */
for (const a of $$('a[href="#verlauf"]')) a.addEventListener('click', e => {
  if (dlg.open || busy || !N) return;
  e.preventDefault();
  hop(S[0]);
});
/* Weite Sprünge (Schnellnavigation, Nach oben, Links auf Abschnitte): statt durch den ganzen Verlauf zu rollen,
   rollt der Inhalt ein kurzes Stück in Sprungrichtung los und blendet dabei aus (leicht unscharf). Unsichtbar springt die Seite
   bis kurz vor das Ziel, und die letzte Strecke rollt wieder hinein. Beide Stücke (HOP_ANLAUF Bildschirmhöhen) nutzen das
   Smooth-Scrolling des Browsers. Deckkraft und Schärfe hängen direkt an der Scrollposition (--hp von 1 bis 0 und zurück):
   der Inhalt blendet genau so aus und ein, wie er rollt. Wege unter anderthalb Bildschirmhöhen rollen wie gewohnt smooth.
   Bei reduzierter Bewegung wird nur gesprungen. */
const HOP_WEIT = 1.5, HOP_ANLAUF = .3, HOP_SCHNITT = .8;
let hopT = 0, hopN = 0, hopFrom = 0, hopTo = 0, hopPhase = '', hopGo = null;
const hopEnd = () => { clearTimeout(hopT); hopN++; hopPhase = ''; hopGo = null; root.classList.remove('hop-out', 'hop-in'); root.style.removeProperty('--hp'); };
addEventListener('scroll', () => {
  if (!hopPhase || hopFrom === hopTo) return;
  const p = Math.max(0, Math.min(1, (scrollY - hopFrom) / (hopTo - hopFrom)));
  root.style.setProperty('--hp', (hopPhase === 'out' ? Math.max(0, 1 - p / HOP_SCHNITT) : p).toFixed(3));
  // Ausrollen: kurz bevor es steht, unsichtbar weiter zum Einrollen (die Bewegung reißt nicht ab)
  if (hopPhase === 'out' && p >= HOP_SCHNITT && hopGo) hopGo();
}, {passive: true});
function hop(y) {
  y = Math.max(0, Math.min(maxScroll(), Math.round(y)));
  const dist = y - scrollY, dir = Math.sign(dist), weg = innerHeight * HOP_ANLAUF;
  if (Math.abs(dist) < innerHeight * HOP_WEIT) { scrollTo({top: y, behavior: 'smooth'}); return; }
  if (still()) { jump(y); return; }
  hopEnd();
  const n = hopN;
  // 1. Ausrollen
  hopFrom = scrollY;
  hopTo = Math.max(0, Math.min(maxScroll(), Math.round(scrollY + dir * weg)));
  hopPhase = 'out';
  root.style.setProperty('--hp', '1');
  root.classList.add('hop-out');
  // 2. Unsichtbarer Sprung und Einrollen
  hopGo = () => {
    if (n !== hopN || hopPhase !== 'out') return;
    hopGo = null;
    clearTimeout(hopT);
    hopFrom = Math.max(0, Math.min(maxScroll(), Math.round(y - dir * weg)));
    hopTo = y;
    hopPhase = 'in';
    root.style.setProperty('--hp', hopFrom === hopTo ? '1' : '0');
    root.classList.replace('hop-out', 'hop-in');
    jump(hopFrom);
    scrollTo({top: y, behavior: 'smooth'});
    // Ende des Rollens: scrollend am Ziel, sonst nach spätestens 1,2 s
    const amZiel = () => { if (n !== hopN) return; if (Math.abs(scrollY - y) > 2) addEventListener('scrollend', amZiel, {once: true}); else hopEnd(); };
    addEventListener('scrollend', amZiel, {once: true});
    hopT = setTimeout(hopEnd, 1200);
  };
  if (hopFrom === hopTo) { hopGo(); return; }
  scrollTo({top: hopTo, behavior: 'smooth'});
  hopT = setTimeout(() => hopGo && hopGo(), 450);
}
/* Schnellspur nach oben: Wer weiter unten ist und mehrfach oder kräftig nach oben scrollt, wird mit demselben Sprung (hop)
   direkt an den Anfang befördert, statt den ganzen Verlauf hochzurollen. Gemessen wird der aufsummierte Aufwärts-Schub von
   Mausrad/Trackpad in einem kurzen Zeitfenster; einzelne ruhige Scrolls nach oben bleiben unberührt. Während des Sprungs
   schluckt die Seite das Rad, damit die Bewegung nicht mit dem Browser-Scroll kämpft. */
const FF_FENSTER = 500, FF_SCHUB = 3000, FF_TIEF = 1.3, FF_PAUSE = 1000;
const ffEinheit = e => e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1;
let ffSchub = 0, ffZeit = 0, ffCool = 0, ffAktiv = false;
addEventListener('wheel', e => {
  if (still() || dlg.open || busy) return;
  if (!hopPhase) ffAktiv = false;
  if (hopPhase) { if (ffAktiv && scrollY > 2) e.preventDefault(); return; }
  const now = performance.now(), dy = e.deltaY * ffEinheit(e);
  if (dy >= 0) { ffSchub = 0; return; }
  if (now - ffZeit > FF_FENSTER) ffSchub = 0;
  ffZeit = now;
  ffSchub += -dy;
  if (now > ffCool && scrollY > innerHeight * FF_TIEF && ffSchub > FF_SCHUB) {
    ffSchub = 0; ffCool = now + FF_PAUSE; ffAktiv = true;
    e.preventDefault();
    hop(0);
  }
}, {passive: false});
/* Links auf Abschnitte der Seite (#kurzprofil, #kontakt, #top) nutzen denselben Sprung. Per Tastatur kommt der Fokus mit. */
for (const a of $$('a[href^="#"]:not([href="#verlauf"])')) {
  const t = d.getElementById(a.getAttribute('href').slice(1));
  if (!t || byId(t.id) > -1) continue;
  a.addEventListener('click', e => {
    if (dlg.open || busy) return;
    e.preventDefault();
    const y = t === $('#top') ? 0 : t.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(t).scrollMarginTop) || 0);
    hop(y);
    if (e.detail === 0) setTimeout(() => {
      const f = t.matches('[tabindex], a, button') ? t : $('h2', t) || t;
      if (!f.hasAttribute('tabindex') && !f.matches('a, button')) f.setAttribute('tabindex', '-1');
      f.focus({preventScroll: true});
    }, RM.matches ? 0 : 500);
  });
}
/* Schnellnavigation (auf allen Bildschirmen): ein schwebender Knopf. Gedrückt poppt ein kleines Menü auf. Mit gedrücktem Finger auf einen Eintrag ziehen
   und loslassen springt dorthin, ein kurzer Tipp lässt das Menü offen. Per Tastatur und Screenreader ist es ein ganz normales Menü aus Knöpfen. */
const QI = [
  {y: '', t: TX.anfang, b: '', to: () => 0},
  ...stations.map(s => ({y: s.years, t: s.short, b: s.bereich, to: () => snapY(s)})),
  {y: '', t: TX.kp, b: '', to: () => PY},
  {y: '', t: TX.kontakt, b: '', to: () => FY}
];
const qn = d.createElement('nav');
qn.className = 'qn';
qn.setAttribute('aria-label', TX.qn);
qn.innerHTML = `<button class="qn-b" type="button" aria-expanded="false" aria-controls="qn-m" aria-label="${TX.qn}">
<svg class="qs-nav" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><g stroke="currentColor" stroke-width="2.2" style="fill:var(--ink)"><circle cx="12" cy="5" r="3"/><circle cx="12" cy="12" r="3" style="fill:currentColor"/><circle cx="12" cy="19" r="3"/></g></svg>
<svg class="qs-x" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button>
<ul class="qn-m" id="qn-m">${QI.map((q, i) => `<li><button class="qi" type="button" data-q="${i}" style="--n:${QI.length - 1 - i};--bc:${q.b ? `var(--b-${q.b})` : 'var(--ink)'}">${q.y ? `<span class="qy">${q.y}</span>` : ''}<span class="qt">${q.t}</span></button></li>`).join('')}</ul>`;
d.body.append(qn);
/* Nach oben: kleiner Knopf über der Schnellnavigation. Bleibt bis ganz unten sichtbar; wo die Schnellnavigation ausblendet (Kontakt), rückt er an ihren Platz. */
const qt = d.createElement('button');
qt.type = 'button';
qt.className = 'qup';
qt.setAttribute('aria-label', TX.hoch);
qt.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5m-6 6 6-6 6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
d.body.append(qt);
qt.addEventListener('click', e => {
  qSet(false);
  hop(0);
  // Per Tastatur ausgelöst: Fokus an den Seitenanfang, damit es dort weitergeht
  if (e.detail === 0) $('.brand').focus({preventScroll: true});
});
const qb = $('.qn-b', qn), qm = $('.qn-m', qn), qItems = $$('.qi', qn);
qn.inert = true; qm.inert = true; qt.inert = true;
let qOpen = false, qPress = false, qMoved = false, qWas = false, qx = 0, qy = 0, qy0 = 0, qHot = null, qShown = false;
const qHit = (x, y) => { const e = d.elementFromPoint(x, y); return e && e.closest ? e.closest('.qi') : null; };
function qHotAt(x, y) {
  const it = qHit(x, y);
  if (it === qHot) return;
  if (qHot) qHot.classList.remove('hot');
  qHot = it;
  if (it) it.classList.add('hot');
}
function qSet(open) {
  if (open === qOpen) return;
  qOpen = open;
  qn.classList.toggle('open', open);
  qm.inert = !open;
  if (open) qn.inert = false;
  const qtVis = !open && scrollY > innerHeight * .6;
  qt.classList.toggle('show', qtVis);
  qt.inert = !qtVis;
  qb.setAttribute('aria-expanded', String(open));
  if (open) {
    const y = scrollY, c = y >= FY - 4 ? QI.length - 1 : y >= PY - 4 ? QI.length - 2 : k > -1 ? k + 1 : 0;
    qItems.forEach((b, i) => i === c ? b.setAttribute('aria-current', 'location') : b.removeAttribute('aria-current'));
    qy0 = y;
  } else qHotAt(-1, -1);
}
function qGo(i, kb = false) {
  qSet(false);
  hop(QI[i].to());
  if (kb) setTimeout(() => {
    const f = i === 0 ? $('.brand') : i <= N ? stations[i - 1].btn : i === N + 1 ? $('#kurzprofil h2') : $('#kontakt h2');
    if (f) {
      if (!f.hasAttribute('tabindex') && !f.matches('a, button')) f.setAttribute('tabindex', '-1');
      f.focus({preventScroll: true});
    }
  }, RM.matches ? 0 : 500);
}
function qSync(y, vh) {
  const show = y > vh * .35 && y < FY - vh * .6;
  const qnVis = show || qOpen, qtVis = y > vh * .6 && !qOpen;
  qn.classList.toggle('show', qnVis);
  qn.inert = !qnVis;
  qt.classList.toggle('show', qtVis);
  qt.inert = !qtVis;
  qt.classList.toggle('solo', !show && !qOpen);
  if (show && !qShown) { qShown = true; qn.classList.add('hello'); setTimeout(() => qn.classList.remove('hello'), 4200); }
}
qb.addEventListener('pointerdown', e => {
  if (e.button > 0 || dlg.open || busy) return;
  qPress = true; qMoved = false; qWas = qOpen; qx = e.clientX; qy = e.clientY;
  try { qb.setPointerCapture(e.pointerId); } catch (_) {}
  qSet(true);
});
qb.addEventListener('pointermove', e => {
  if (!qPress) return;
  if (!qMoved && Math.hypot(e.clientX - qx, e.clientY - qy) > 10) qMoved = true;
  if (qMoved) qHotAt(e.clientX, e.clientY);
});
function qEnd(e, cancel) {
  if (!qPress) return;
  qPress = false;
  if (cancel) { qSet(false); return; }
  const it = qMoved ? qHit(e.clientX, e.clientY) : null;
  if (it) { qGo(+it.dataset.q); return; }
  const el = d.elementFromPoint(e.clientX, e.clientY);
  const onBtn = !!(el && qb.contains(el));
  if (qMoved && !onBtn) { qSet(false); return; }   // irgendwo losgelassen: abbrechen
  if (qWas) qSet(false);                            // zweiter Tipp schließt, der erste lässt das Menü offen
}
qb.addEventListener('pointerup', e => qEnd(e, false));
qb.addEventListener('pointercancel', e => qEnd(e, true));
qb.addEventListener('contextmenu', e => e.preventDefault());
qb.addEventListener('click', e => { if (e.detail === 0) qSet(!qOpen); });   // Tastatur und Screenreader
qn.addEventListener('click', e => { const it = e.target.closest && e.target.closest('.qi'); if (it) qGo(+it.dataset.q, e.detail === 0); });
qn.addEventListener('keydown', e => {
  if (!qOpen) return;
  const i = qItems.indexOf(d.activeElement);
  if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); qSet(false); qb.focus(); return; }
  const nx = e.key === 'ArrowDown' ? (i < 0 ? 0 : i + 1) : e.key === 'ArrowUp' ? (i < 0 ? qItems.length - 1 : i - 1) : e.key === 'Home' ? 0 : e.key === 'End' ? qItems.length - 1 : null;
  if (nx == null) return;
  e.preventDefault();
  (qItems[(nx + qItems.length) % qItems.length] || qItems[0]).focus();
});
qn.addEventListener('focusout', e => { if (qOpen && !qn.contains(e.relatedTarget)) qSet(false); });
d.addEventListener('pointerdown', e => { if (qOpen && !qn.contains(e.target)) qSet(false); }, true);
addEventListener('scroll', () => { if (qOpen && !qPress && Math.abs(scrollY - qy0) > 48) qSet(false); }, {passive: true});

let rt;
addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(relayout, 90); });

/* Kamera */
const jump = y => { root.style.scrollBehavior = 'auto'; scrollTo(0, y); root.style.scrollBehavior = ''; };
const snapY = s => Math.max(0, Math.min(maxScroll(), S[s.i]));
function pan(s) {
  const to = snapY(s), dist = Math.abs(to - scrollY);
  if (still() || dist < 2) { jump(to); return Promise.resolve(); }
  const o = {y: scrollY};
  return new Promise(res => G.to(o, {y: to, duration: Math.min(1, .3 + dist / 2400), ease: 'power2.inOut',
    onUpdate: () => jump(o.y), onComplete: res}));
}
/* Details als Panel: am Desktop von rechts, am Handy als Blatt von unten. Die Linie bleibt gedimmt daneben sichtbar
   und rollt im Hintergrund zur offenen Station mit, so weiß man beim Schließen, wo man ist. */
const SHEET = matchMedia('(max-width:640px)');
const aus = () => SHEET.matches ? {xPercent: 0, yPercent: 100} : {xPercent: 100, yPercent: 0};
function done() { busy = false; if (wantClose) { wantClose = false; close(); } }

function scramble(text, delay) {
  if (scr) scr.kill();
  bigV.textContent = text;
  if (still()) return;
  const ch = [...text], o = {p: 0};
  scr = G.to(o, {p: 1, duration: .75, delay, ease: 'power1.inOut',
    onUpdate() {
      const k = Math.floor(o.p * ch.length);
      bigV.textContent = ch.map((c, j) => j < k || !/\d/.test(c) ? c : String(Math.random() * 10 | 0)).join('');
    },
    onComplete() { bigV.textContent = text; }});
}

const toH3 = n => {
  const c = n.cloneNode(true);
  if (c.tagName !== 'H4') return c;
  const h = d.createElement('h3');
  h.append(...c.childNodes);
  return h;
};
function fill(i, base = .8) {
  const s = stations[i], p = stations[i - 1], n = stations[i + 1];
  cur = i;
  dlg.dataset.bereich = s.bereich;
  countEl.textContent = `${i + 1} ${TX.von} ${N}`;
  bigSr.textContent = s.years;
  bigV.textContent = s.years;
  zoneEl.textContent = s.zone;
  periodEl.textContent = s.dur ? `${s.period}\n${s.dur}` : s.period;
  titleEl.textContent = s.title;
  subEl.textContent = s.sub;
  const kids = [...s.more.children].filter(n => !n.classList.contains('when')).map(toH3);
  // Die Bewertung ("Mitgenommen") steht nur in der Detailansicht; sie füllt sich nach dem Öffnen
  const rate = kids.find(n => n.classList.contains('rate'));
  if (rate) rate.style.setProperty('--base', base + 's');
  bodyEl.replaceChildren(...kids);
  prevBtn.hidden = !p;
  if (p) $('b', prevBtn).textContent = p.short;
  $('small', nextBtn).textContent = n ? TX.frueher : TX.weiter;
  $('b', nextBtn).textContent = n ? n.short : TX.kontakt;
  stripBtns.forEach((b, j) => j === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
}

function open(i) {
  const s = stations[i];
  if (!s) return;
  if (dlg.open) { go(i); return; }
  if (busy) return;
  busy = true; wantClose = false;
  root.classList.add('lock', 'dim');
  fill(i);
  sc.scrollTop = 0;
  live.textContent = '';
  dlg.showModal();
  setHash(s.id);
  pan(s);
  if (still()) { done(); return; }
  const sheet = SHEET.matches;
  G.timeline({onComplete: done})
    .fromTo(dlg, aus(), {xPercent: 0, yPercent: 0, duration: .5, ease: 'expo.out'}, 0)
    .from([countEl, mid, main], {x: sheet ? 0 : 48, y: sheet ? 28 : 0, opacity: 0, duration: .55, ease: 'expo.out', stagger: .05}, .06);
  scramble(s.years, .08);
}

function go(i) {
  if (!dlg.open || !stations[i] || i === cur || busy) return;
  const dir = i > cur ? 1 : -1, had = d.activeElement;
  setHash(stations[i].id);
  const swap = () => {
    fill(i, .35);
    sc.scrollTop = 0;
    live.textContent = `${i + 1} ${TX.von} ${N}: ${stations[i].title}`;
    if (had && had.hidden) titleEl.focus({preventScroll: true});
    pan(stations[i]);
  };
  if (still()) { swap(); return; }
  busy = true;
  const els = [mid, titleEl, subEl, bodyEl];
  G.timeline({onComplete: done})
    .to(els, {y: -dir * 36, opacity: 0, duration: .24, ease: 'power2.in', stagger: .02})
    .add(() => { swap(); scramble(stations[i].years, 0); })
    .fromTo(els, {y: dir * 48, opacity: 0}, {y: 0, opacity: 1, duration: .6, ease: 'expo.out', stagger: .05});
}

function close(after) {
  if (!dlg.open) return;
  if (busy) { wantClose = true; return; }
  const end = () => { dlg.close(); finish(); if (after) after(); };
  root.classList.remove('dim');
  if (still()) { end(); return; }
  busy = true;
  hideToken(false);
  G.to(dlg, {...aus(), duration: .32, ease: 'power2.in', onComplete: end});
}

function finish() {
  if (!root.classList.contains('lock')) return;
  if (G) {
    G.killTweensOf([sc, closeBtn, dlg, countEl, mid, main]);
    G.set([sc, closeBtn, dlg, countEl, mid, main], {clearProps: 'all'});
  }
  root.classList.remove('lock', 'dim');
  clearHash();
  const s = stations[cur];
  cur = -1; busy = false; wantClose = false;
  relayout();
  hideToken(true, 160);
  if (s) s.btn.focus({preventScroll: true});
}

function setHash(id) { try { if (location.hash !== '#' + id) location.replace('#' + id); } catch (e) {} }
function clearHash() { try { if (byId(location.hash.slice(1)) > -1) history.replaceState(null, '', location.pathname + location.search); } catch (e) {} }
addEventListener('hashchange', () => { const i = byId(location.hash.slice(1)); if (i > -1) open(i); });

function toContact() {
  const k = $('#kontakt');
  k.scrollIntoView({behavior: still() ? 'auto' : 'smooth'});
  $('h2', k).focus({preventScroll: true});
}

for (const s of stations) s.btn.addEventListener('click', () => open(s.i));
closeBtn.addEventListener('click', () => close());
prevBtn.addEventListener('click', () => go(cur - 1));
nextBtn.addEventListener('click', () => { if (cur < N - 1) go(cur + 1); else close(toContact); });
dlg.addEventListener('cancel', e => { e.preventDefault(); close(); });
// Klick neben das Panel (auf die gedimmte Linie) schließt es
dlg.addEventListener('click', e => { if (e.target === dlg) { const r = dlg.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close(); } });
/* Handy: das Blatt lässt sich nach unten wegwischen, sobald sein Inhalt ganz oben steht. Es folgt dem Finger;
   weit genug oder schnell genug gezogen schließt es, sonst federt es zurück. Nach oben gezogen scrollt einfach der Inhalt. */
let drag = null;
dlg.addEventListener('touchstart', e => {
  if (!SHEET.matches || busy || e.touches.length !== 1) { drag = null; return; }
  drag = {y0: e.touches[0].clientY, t0: performance.now(), dy: 0, on: false, top: sc.scrollTop <= 0};
}, {passive: true});
dlg.addEventListener('touchmove', e => {
  if (!drag) return;
  const dy = e.touches[0].clientY - drag.y0;
  if (!drag.on) {
    if (!drag.top || sc.scrollTop > 0 || dy <= 0) { if (Math.abs(dy) > 6) drag = null; return; }
    if (dy < 6) return;
    drag.on = true; drag.y0 += dy; drag.t0 = performance.now();
  }
  e.preventDefault();
  drag.dy = Math.max(0, e.touches[0].clientY - drag.y0);
  drag.v = drag.dy / Math.max(1, performance.now() - drag.t0);
  dlg.style.transform = `translateY(${drag.dy}px)`;
}, {passive: false});
const dragEnd = () => {
  if (!drag) return;
  const g = drag; drag = null;
  if (!g.on) return;
  if (g.dy > Math.min(140, innerHeight * .2) || (g.v > .6 && g.dy > 40)) {
    // Weiter in Wischrichtung hinaus, ab der Stelle, wo der Finger losgelassen hat
    if (G && !still()) G.set(dlg, {y: g.dy});
    close();
  } else if (G && !still()) { G.set(dlg, {y: g.dy}); G.to(dlg, {y: 0, duration: .35, ease: 'expo.out'}); }
  else dlg.style.removeProperty('transform');
};
dlg.addEventListener('touchend', dragEnd);
dlg.addEventListener('touchcancel', dragEnd);
dlg.addEventListener('close', finish);
/* Pfeiltasten: erst durch die Station scrollen, am Rand zur nächsten fahren */
dlg.addEventListener('keydown', e => {
  const down = e.key === 'ArrowDown';
  if (!down && e.key !== 'ArrowUp') return;
  const edge = down ? sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 2 : sc.scrollTop <= 2;
  if (!edge && !e.target.closest('.strip, .stnav')) {
    if (!sc.contains(e.target)) { e.preventDefault(); sc.scrollBy(0, down ? 64 : -64); }
    return;
  }
  e.preventDefault();
  go(cur + (down ? 1 : -1));
});

const copy = $('.copy');
copy.addEventListener('click', async () => {
  const t = copy.textContent;
  try { await navigator.clipboard.writeText(copy.dataset.copy); copy.textContent = TX.kopiert; }
  catch (e) { copy.textContent = TX.hand; }
  setTimeout(() => { copy.textContent = t; }, 2200);
});

/* "Pixel" blinkt: Doto setzt jeden Punkt in eine Rasterzelle von 0,1 em (Spalten ab Wortanfang, Zeilen ab der Grundlinie).
   Hinter dem Wort liegt ein Bild mit einem Feld je Zelle, auf die Schrift beschnitten (background-clip:text, .blink).
   Ein Takt färbt einzelne Punkte kurz in eine der Farben --px1, --px2, ... und lässt sie wieder in Tinte zurückfallen.
   Jedes Feld ist PX_FELD Bildpunkte groß, damit kein Browser beim Vergrößern weichzeichnet, und ein neues Bild wird erst
   getauscht, wenn es dekodiert ist (Safari zeigt sonst kurz gar nichts: das Wort flackert).
   Steht still bei reduzierter Bewegung, offenem Dialog, verborgenem Tab und wenn der Startscreen nicht zu sehen ist. */
const pxEl = $('.px'), pxCv = d.createElement('canvas'), pxCx = pxCv.getContext('2d'), pxProbe = d.createElement('i');
const PX = {cols: 0, rows: 0, cells: [], seen: true, t: 0, cols0: [], cell: 0, top: 0, base: 0, n: 0};
const BOOM = {on: false, dots: null, cv: null, cx: null, raf: 0, size: 0};
const PX_TAKT = 110, PX_RATE = .035, PX_DAUER = [280, 900], PX_FELD = 4;
pxProbe.setAttribute('aria-hidden', 'true');
pxProbe.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
pxEl.append(pxProbe);
function pxColours() {
  const out = [];
  for (let i = 1; i < 9; i++) {
    const v = getComputedStyle(pxEl).getPropertyValue(`--px${i}`).trim();
    if (!v) break;
    pxProbe.style.color = `var(--px${i})`;
    out.push(getComputedStyle(pxProbe).color);
  }
  pxProbe.style.color = 'var(--ink)';
  return [getComputedStyle(pxProbe).color, ...out];
}
function pxMeasure() {
  if (!pxCx) return;
  const cell = parseFloat(getComputedStyle(pxEl).fontSize) * .1;
  const r = pxEl.getBoundingClientRect(), base = pxProbe.getBoundingClientRect().top - r.top;
  const above = Math.ceil(base / cell) + 1, cols = Math.ceil(r.width / cell) + 2, rows = above + 2;
  if (cols !== PX.cols || rows !== PX.rows) {
    PX.cols = cols; PX.rows = rows; pxCv.width = cols * PX_FELD; pxCv.height = rows * PX_FELD;
    PX.cells = Array.from({length: cols * rows}, () => ({c: 0, until: 0}));
  }
  PX.cell = cell; PX.top = base - above * cell; PX.base = base;
  Object.assign(pxEl.style, {backgroundSize: `${cols * cell}px ${rows * cell}px`, backgroundPosition: `0 ${PX.top}px`});
  BOOM.dots = null;
  pxPaint();
}
function pxPaint() {
  const pal = PX.cols0 = pxColours(), n = ++PX.n;
  PX.cells.forEach((k, i) => { pxCx.fillStyle = pal[k.c] || pal[0]; pxCx.fillRect(i % PX.cols * PX_FELD, Math.floor(i / PX.cols) * PX_FELD, PX_FELD, PX_FELD); });
  const url = pxCv.toDataURL(), img = new Image();
  const swap = () => { if (n !== PX.n) return; pxEl.style.backgroundImage = `url(${url})`; pxEl.classList.add('blink'); };
  img.src = url;
  img.decode ? img.decode().then(swap, swap) : (img.onload = swap);
}
function pxTick() {
  PX.t = 0;
  if (RM.matches) { pxEl.classList.remove('blink'); return; }
  PX.t = setTimeout(pxTick, PX_TAKT);
  if (d.hidden || !PX.seen || BOOM.on || root.classList.contains('lock') || !PX.cells.length) return;
  const now = performance.now(), n = PX.cols0.length;
  let changed = false;
  for (const k of PX.cells) {
    if (k.c && now > k.until) { k.c = 0; changed = true; }
    else if (!k.c && n > 1 && Math.random() < PX_RATE) { k.c = 1 + Math.floor(Math.random() * (n - 1)); k.until = now + PX_DAUER[0] + Math.random() * (PX_DAUER[1] - PX_DAUER[0]); changed = true; }
  }
  if (changed) pxPaint();
}
function pxStart() { if (pxCx && !RM.matches && !PX.t) pxTick(); }
themeHook = () => { if (PX.cells.length && pxEl.classList.contains('blink')) pxPaint(); };
if (window.IntersectionObserver) new IntersectionObserver(([e]) => { PX.seen = e.isIntersecting; }).observe($('.hero'));
RM.addEventListener?.('change', () => { if (RM.matches) { PX.cells.forEach(k => { k.c = 0; }); pxEl.classList.remove('blink'); } else { pxMeasure(); pxStart(); } });

/* Pixelexplosion: Zeigen (Maus) oder Tippen auf "Pixel" sprengt die Punkte des Worts auseinander, vom Zeiger weg.
   Sie fliegen in den Farben der Seite, schweben kurz und setzen sich wieder genau an ihre Stelle, dann steht das Wort wieder da.
   Die Punkte liest ein unsichtbares Abbild des Worts im selben Raster wie das Blinken. Gezeichnet wird auf einer eigenen Leinwand
   über dem Claim; jede Position ist eine Funktion der Zeit (nicht der Bildrate), so läuft es in jedem Browser gleich ruhig.
   Bei reduzierter Bewegung passiert nichts. */
const BOOM_RAUS = .5, BOOM_HALT = .14, BOOM_ZURUECK = .62, BOOM_WELLE = .12;
function boomDots() {
  if (BOOM.dots) return BOOM.dots;
  const {cols, rows, cell, top} = PX;
  // Ohne geladene Punktschrift würde das Abbild eine Ersatzschrift lesen: dann lieber keine Explosion
  if (!cols || !cell || (d.fonts && !d.fonts.check('900 16px Doto'))) return [];
  const S = Math.max(1, Math.ceil(12 / cell)), c = d.createElement('canvas'), x = c.getContext('2d', {willReadFrequently: true});
  const fs = parseFloat(getComputedStyle(pxEl).fontSize);
  c.width = Math.ceil(cols * cell * S); c.height = Math.ceil(rows * cell * S);
  x.font = `900 ${fs * S}px Doto`;
  x.textBaseline = 'alphabetic';
  x.fillText(pxEl.textContent.trim(), 0, (PX.base - top) * S);
  const data = x.getImageData(0, 0, c.width, c.height).data, at = (px, py) => data[(Math.round(py) * c.width + Math.round(px)) * 4 + 3];
  const dots = [];
  for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
    const mx = (q + .5) * cell * S, my = (r + .5) * cell * S;
    if (my < c.height && mx < c.width && at(mx, my) > 110) dots.push({x: (q + .5) * cell, y: top + (r + .5) * cell});
  }
  // Größe eines Punkts: von der Mitte des ersten Punkts nach rechts, bis die Schrift endet
  let size = cell * .86;
  if (dots[0]) { const y = dots[0].y - top, x0 = dots[0].x; let w = 0; while (w < cell * S && at((x0 * S) + w, y * S) > 110) w++; size = Math.min(cell, Math.max(cell * .5, 2 * w / S)); }
  BOOM.size = size;
  return BOOM.dots = dots;
}
const ease = {
  aus: t => 1 - Math.pow(1 - t, 4),
  inOut: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
};
function boom(e) {
  if (RM.matches || BOOM.on || !pxCx || root.classList.contains('lock')) return;
  const dots = boomDots();
  if (!dots.length) return;
  const claimEl = pxEl.closest('.claim-wrap'), fs = parseFloat(getComputedStyle(pxEl).fontSize), pad = fs * 1.4;
  const rw = pxEl.getBoundingClientRect(), rc = claimEl.getBoundingClientRect();
  if (!BOOM.cv) {
    BOOM.cv = d.createElement('canvas');
    BOOM.cv.className = 'boom';
    BOOM.cv.setAttribute('aria-hidden', 'true');
    BOOM.cx = BOOM.cv.getContext('2d');
  }
  const cv = BOOM.cv, cx = BOOM.cx, dpr = Math.min(devicePixelRatio || 1, 2);
  const W = rw.width + pad * 2, H = PX.rows * PX.cell + pad * 2;
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  Object.assign(cv.style, {width: W + 'px', height: H + 'px', left: (rw.left - rc.left - pad) + 'px', top: (rw.top - rc.top + PX.top - pad) + 'px'});
  claimEl.append(cv);
  // Ursprung: der Zeiger, sonst die Mitte des Worts (in Koordinaten des Worts)
  const ox = e && e.clientX != null ? e.clientX - rw.left : rw.width / 2;
  const oy = e && e.clientY != null ? e.clientY - rw.top : PX.top + PX.rows * PX.cell / 2;
  const pal = pxColours(), ink = pal[0], far = Math.hypot(rw.width, PX.rows * PX.cell);
  const parts = dots.map(p => {
    let dx = p.x - ox, dy = p.y - oy;
    const dist = Math.hypot(dx, dy) || 1, near = 1 - Math.min(1, dist / far);
    const a = Math.atan2(dy, dx) + (Math.random() - .5) * 1.1, weg = Math.min(pad * .92, fs * (.18 + Math.random() * .55 + near * .5));
    return {
      x: p.x, y: p.y, tx: Math.cos(a) * weg, ty: Math.sin(a) * weg - fs * .08 * Math.random(),
      fall: fs * (.03 + Math.random() * .08), s: Math.random() < .14 ? 1.45 : 1,
      col: Math.random() < .4 ? ink : pal[1 + Math.floor(Math.random() * (pal.length - 1))] || ink,
      dly: (dist / far) * BOOM_WELLE, back: Math.random() * .1
    };
  });
  BOOM.on = true;
  pxEl.classList.add('burst');
  const t0 = performance.now(), ende = BOOM_WELLE + BOOM_RAUS + BOOM_HALT + BOOM_ZURUECK + .1, size = BOOM.size;
  const draw = now => {
    const t = (now - t0) / 1000;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx.clearRect(0, 0, W, H);
    for (const q of parts) {
      const tr = t - q.dly, tb = tr - BOOM_RAUS - BOOM_HALT - q.back;
      let k, mix = 0;
      if (tr <= 0) k = 0;
      else if (tb <= 0) {
        // Hinaus und kurz schweben, dabei leicht nach unten sacken
        const u = Math.min(1, tr / BOOM_RAUS), h = Math.max(0, tr - BOOM_RAUS) / BOOM_HALT;
        k = ease.aus(u) + h * .06;
        mix = 0;
      } else {
        const u = Math.min(1, tb / (BOOM_ZURUECK - q.back));
        k = 1.06 * (1 - ease.inOut(u));
        mix = Math.max(0, (u - .55) / .45);
      }
      const x = pad + q.x + q.tx * k, y = pad - PX.top + q.y + q.ty * k + q.fall * k * k;
      const s = size * (1 + (q.s - 1) * Math.min(1, k));
      cx.fillStyle = q.col;
      cx.fillRect(x - s / 2, y - s / 2, s, s);
      if (mix > 0 && q.col !== ink) { cx.globalAlpha = mix; cx.fillStyle = ink; cx.fillRect(x - s / 2, y - s / 2, s, s); cx.globalAlpha = 1; }
    }
    if (t < ende) { BOOM.raf = requestAnimationFrame(draw); return; }
    pxEl.classList.remove('burst');
    cx.clearRect(0, 0, W, H);
    cv.remove();
    BOOM.on = false;
  };
  BOOM.raf = requestAnimationFrame(draw);
}
pxEl.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && root.classList.contains('idle')) boom(e); });
pxEl.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' && root.classList.contains('idle')) boom(e); });

/* Auftakt: Pixel setzen sich, das Prinzip zieht sich auf, die Linie läuft los */
const unset = (sel, ...p) => () => { const el = $(sel); p.forEach(k => el.style.removeProperty(k)); };
function intro() {
  root.classList.add('go');
  if (still()) { root.classList.add('idle'); settle(); return; }
  G.timeline({defaults: {ease: 'expo.out'}, onComplete: () => { root.classList.add('idle'); if (!idleT) settle(); }})
    .from('.claim .w', {yPercent: 45, autoAlpha: 0, duration: 1.1, stagger: .09}, 0)
    .fromTo('.px', {'--dw': 100, '--rd': 100}, {'--dw': 900, '--rd': 0, duration: 1.8, ease: 'power3.out', onComplete: unset('.px', '--dw', '--rd')}, .15)
    .fromTo('.pz', {'--w': 62, '--wg': 260}, {'--w': 112, '--wg': 800, duration: 1.7, onComplete: unset('.pz', '--w', '--wg')}, .3)
    .from('[data-in]', {y: 18, autoAlpha: 0, duration: .9, stagger: .08}, .5)
    .fromTo([dash, line], {clipPath: 'inset(0 0 100% 0)'}, {clipPath: 'inset(0 0 0% 0)', duration: 1.4, ease: 'power2.inOut', stagger: .3}, .35);
}
function start() {
  relayout();
  started = true;
  intro();
  pxStart();
  const i = byId(location.hash.slice(1));
  if (i > -1) setTimeout(() => open(i), still() ? 0 : 1000);
}
Promise.race([d.fonts ? d.fonts.ready : Promise.resolve(), new Promise(r => setTimeout(r, 900))]).then(start);
if (d.fonts) {
  d.fonts.ready.then(() => setTimeout(relayout, 60));
  // Schriften von außen (Vorschau) kommen oft nach dem ersten Vermessen: neu einpassen, sobald sie da sind
  d.fonts.addEventListener('loadingdone', () => setTimeout(relayout, 30));
}
addEventListener('load', () => setTimeout(relayout, 30));
if (window.ResizeObserver) new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(relayout, 90); }).observe($('.hero'));
}
