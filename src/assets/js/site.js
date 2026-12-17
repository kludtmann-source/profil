{
const d = document, root = d.documentElement;
const $ = (s, c = d) => c.querySelector(s);
const $$ = (s, c = d) => [...c.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)');
/* Texte, die erst im Script entstehen. Alles andere kommt aus dem HTML der jeweiligen Sprache (src/_data/ui.yml). */
const TX = root.lang === 'en'
  ? {kontakt: 'Contact', von: 'of', frueher: 'Earlier', weiter: 'Next', kopiert: 'Copied', hand: 'Please copy by hand'}
  : {kontakt: 'Kontakt', von: 'von', frueher: 'Früher', weiter: 'Weiter', kopiert: 'Kopiert', hand: 'Bitte von Hand kopieren'};

/* Hell und dunkel: ohne eigene Wahl gilt das System. Der Schalter setzt data-theme auf html und merkt sich die Wahl;
   entspricht sie wieder dem System, wird sie vergessen, damit die Seite dem System weiter folgt. aria-pressed heißt: dunkel. */
const darkQ = matchMedia('(prefers-color-scheme: dark)'), themeBtn = $('.theme');
const isDark = () => root.dataset.theme ? root.dataset.theme === 'dark' : darkQ.matches;
const themeSync = () => themeBtn?.setAttribute('aria-pressed', String(isDark()));
function themeSet(dark) {
  if (dark === darkQ.matches) { delete root.dataset.theme; try { localStorage.removeItem('theme'); } catch (e) {} }
  else { root.dataset.theme = dark ? 'dark' : 'light'; try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {} }
  themeSync();
}
themeBtn?.addEventListener('click', () => themeSet(!isDark()));
darkQ.addEventListener?.('change', themeSync);
themeSync();

/* Detailansicht als natives <dialog>-Element: direktes Öffnen ohne Scroll-Manipulation oder Kamerafahrt */
const dlg = $('#station');
if (dlg) {
  const sc = $('.st', dlg), closeBtn = $('.close', dlg), main = $('.main', dlg);
  const countEl = $('.count', dlg), zoneEl = $('.zl', dlg), periodEl = $('.pl', dlg), bigEl = $('.big', dlg);
  const titleEl = $('#st-title'), subEl = $('.sub', main), bodyEl = $('.body', main);
  const prevBtn = $('.prev', dlg), nextBtn = $('.next', dlg), strip = $('.strip', dlg), live = $('.live', dlg);

  const stations = $$('.halt').map((li, i) => ({
    i, li, id: li.id || li.dataset.id, short: li.dataset.short, period: li.dataset.period || '', dur: li.dataset.dur || '',
    years: $('.y', li).textContent.trim(), zone: li.dataset.zoneLabel || '', bereich: li.dataset.bereich || 'arbeit',
    title: $('.go', li).textContent.trim(), sub: $('.sub', li).textContent.trim(),
    more: $('.more', li), btn: $('.go', li), cta: $('.cta, .cta-inline', li)
  }));
  const N = stations.length;
  const byId = id => stations.findIndex(s => s.id === id);
  let cur = -1, opener = null, afterClose = null;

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

  const toH3 = n => {
    const c = n.cloneNode(true);
    if (c.tagName !== 'H4') return c;
    const h = d.createElement('h3');
    h.append(...c.childNodes);
    return h;
  };

  function fill(i) {
    const s = stations[i], p = stations[i - 1], n = stations[i + 1];
    cur = i;
    dlg.dataset.bereich = s.bereich;
    countEl.textContent = `${i + 1} ${TX.von} ${N}`;
    bigEl.textContent = s.years;
    zoneEl.textContent = s.zone;
    periodEl.textContent = s.dur ? `${s.period}\n${s.dur}` : s.period;
    titleEl.textContent = s.title;
    subEl.textContent = s.sub;
    const kids = [...s.more.children].filter(node => !node.classList.contains('when')).map(toH3);
    bodyEl.replaceChildren(...kids);
    prevBtn.hidden = !p;
    if (p) $('b', prevBtn).textContent = p.short;
    $('small', nextBtn).textContent = n ? TX.frueher : TX.weiter;
    $('b', nextBtn).textContent = n ? n.short : TX.kontakt;
    stripBtns.forEach((b, j) => j === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
  }

  function setHash(id) {
    try { if (location.hash !== '#' + id) history.replaceState(null, '', '#' + id); } catch (e) {}
  }
  function clearHash() {
    try { if (byId(location.hash.slice(1)) > -1) history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
  }

  function open(i, fromBtn = null) {
    const s = stations[i];
    if (!s) return;
    if (dlg.open) { go(i); return; }
    opener = fromBtn || s.btn;
    afterClose = null;
    root.classList.add('lock', 'dim');
    fill(i);
    sc.scrollTop = 0;
    live.textContent = '';
    dlg.showModal();
    setHash(s.id);
  }

  function go(i) {
    if (!dlg.open || !stations[i] || i === cur) return;
    const had = d.activeElement;
    fill(i);
    sc.scrollTop = 0;
    setHash(stations[i].id);
    live.textContent = `${i + 1} ${TX.von} ${N}: ${stations[i].title}`;
    if (had && (had.hidden || !dlg.contains(had))) titleEl.focus({preventScroll: true});
  }

  function close(nextAction = null) {
    if (!dlg.open) return;
    afterClose = nextAction;
    dlg.close();
    finish();
  }

  function finish() {
    if (!root.classList.contains('lock')) return;
    root.classList.remove('lock', 'dim');
    clearHash();
    const fn = afterClose, target = opener;
    cur = -1; opener = null; afterClose = null;
    if (fn) fn();
    else if (target) target.focus({preventScroll: true});
  }

  function toContact() {
    const k = $('#kontakt');
    if (!k) return;
    k.scrollIntoView({behavior: RM.matches ? 'auto' : 'smooth'});
    $('h2', k)?.focus({preventScroll: true});
  }

  for (const s of stations) {
    s.btn.addEventListener('click', () => open(s.i, s.btn));
    s.cta?.addEventListener('click', () => open(s.i, s.cta));
  }
  closeBtn.addEventListener('click', () => close());
  prevBtn.addEventListener('click', () => go(cur - 1));
  nextBtn.addEventListener('click', () => { if (cur < N - 1) go(cur + 1); else close(toContact); });
  dlg.addEventListener('close', finish);
  dlg.addEventListener('click', e => {
    if (e.target !== dlg) return;
    const r = dlg.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close();
  });
  dlg.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const down = e.key === 'ArrowDown';
    if (!down && e.key !== 'ArrowUp') return;
    const edge = down ? sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 2 : sc.scrollTop <= 2;
    if (!edge && !e.target.closest('.strip, .stnav')) {
      if (!sc.contains(e.target)) { e.preventDefault(); sc.scrollBy(0, down ? 64 : -64); }
      return;
    }
    const next = cur + (down ? 1 : -1);
    if (stations[next]) { e.preventDefault(); go(next); }
  });

  addEventListener('hashchange', () => { const i = byId(location.hash.slice(1)); if (i > -1) open(i); });
  const initIdx = byId(location.hash.slice(1));
  if (initIdx > -1) open(initIdx);
}

/* E-Mail-Adresse in die Zwischenablage kopieren */
const copy = $('.copy');
copy?.addEventListener('click', async () => {
  const t = copy.textContent;
  try { await navigator.clipboard.writeText(copy.dataset.copy); copy.textContent = TX.kopiert; }
  catch (e) { copy.textContent = TX.hand; }
  setTimeout(() => { copy.textContent = t; }, 2200);
});
}
