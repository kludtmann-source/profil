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

function toContact() {
  const k = $('#kontakt');
  if (!k) return;
  k.scrollIntoView({behavior: RM.matches ? 'auto' : 'smooth'});
  $('h2', k)?.focus({preventScroll: true});
}

let openStationFromSkill = null;
let reopenSkillFromStation = null;

/* Detailansicht als natives <dialog>-Element: direktes Öffnen ohne Scroll-Manipulation oder Kamerafahrt */
const dlg = $('#station');
if (dlg) {
  const sc = $('.st', dlg), closeBtn = $('.close', dlg), main = $('.main', dlg);
  const defaultCloseLabel = dlg.dataset.closeDefault || closeBtn.textContent;
  const skillCloseLabel = dlg.dataset.closeSkill || defaultCloseLabel;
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
  let cur = -1, opener = null, afterClose = null, fromSkill = false;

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

  function open(i, fromBtn = null, viaSkill = false) {
    const s = stations[i];
    if (!s) return;
    if (dlg.open) { go(i); return; }
    opener = fromBtn || s.btn;
    fromSkill = viaSkill;
    closeBtn.textContent = viaSkill ? skillCloseLabel : defaultCloseLabel;
    afterClose = null;
    root.classList.add('lock', 'dim');
    fill(i);
    sc.scrollTop = 0;
    live.textContent = '';
    dlg.showModal();
    setHash(s.id);
  }

  openStationFromSkill = (stationId, returnFocusEl) => {
    const idx = byId(stationId);
    if (idx < 0) return false;
    open(idx, returnFocusEl, true);
    return true;
  };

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
    const returnTarget = opener;
    afterClose = nextAction || (fromSkill && reopenSkillFromStation ? () => reopenSkillFromStation(returnTarget) : null);
    dlg.close();
    finish();
  }

  function finish() {
    if (dlg.open) return;
    root.classList.remove('lock', 'dim');
    clearHash();
    const fn = afterClose, target = opener;
    cur = -1; opener = null; afterClose = null; fromSkill = false;
    closeBtn.textContent = defaultCloseLabel;
    if (fn) fn();
    else if (target) target.focus({preventScroll: true});
  }

  for (const s of stations) {
    s.btn.addEventListener('click', () => open(s.i, s.btn));
    s.cta?.addEventListener('click', () => open(s.i, s.cta));
  }
  closeBtn.addEventListener('click', () => close());
  prevBtn.addEventListener('click', () => go(cur - 1));
  nextBtn.addEventListener('click', () => {
    if (cur < N - 1) go(cur + 1);
    else { fromSkill = false; close(toContact); }
  });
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

  addEventListener('hashchange', () => {
    const h = location.hash.slice(1);
    const i = byId(h);
    if (i > -1 && !dlg.open) {
      if ($('#ui-harness')?.open) $('#ui-harness').close();
      open(i);
    }
  });
  const initIdx = byId(location.hash.slice(1));
  if (initIdx > -1) open(initIdx);
}

/* Deterministisches UI-Harness (#ui-harness): HTML-over-the-Wire aus vorvalidierten AXDS-Fragmenten */
const skDlg = $('#ui-harness');
if (skDlg) {
  const sc = $('.st', skDlg), closeBtn = $('.close', skDlg), live = $('.live', skDlg);
  const startView = $('#sk-start', skDlg), surface = $('#sk-surface', skDlg), foot = $('#sk-foot', skDlg);
  const startHeading = $('#sk-start-h', skDlg), resetBtn = $('.sk-reset', skDlg);
  const stripBtns = $$('.sk-strip [data-skill-target]', skDlg);
  const cache = new Map();
  let skillOpener = null, activeId = null, handingOff = false;

  const parseSkillHash = () => {
    const h = location.hash.slice(1);
    if (h === 'ui-harness' || h === 'skill') return {open: true, id: null};
    if (h.startsWith('ui-harness:')) return {open: true, id: h.slice(11) || null};
    if (h.startsWith('skill:')) return {open: true, id: h.slice(6) || null};
    return {open: false, id: null};
  };

  function setSkillHash(id = null) {
    const next = id ? `#ui-harness:${id}` : '#ui-harness';
    try { if (location.hash !== next) history.replaceState(null, '', next); } catch (e) {}
  }

  function clearSkillHash() {
    try {
      const h = location.hash;
      if (h === '#ui-harness' || h.startsWith('#ui-harness:') || h === '#skill' || h.startsWith('#skill:')) {
        history.replaceState(null, '', location.pathname + location.search);
      }
    } catch (e) {}
  }

  function syncStrip(id) {
    stripBtns.forEach(b => b.dataset.skillTarget === id ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
  }

  function showOverview(moveFocus = false) {
    activeId = null;
    surface.hidden = true;
    foot.hidden = true;
    startView.hidden = false;
    syncStrip(null);
    sc.scrollTop = 0;
    if (skDlg.open) setSkillHash(null);
    if (moveFocus) startHeading?.focus({preventScroll: true});
  }

  async function loadPreset(id, moveFocus = true) {
    if (!id || !/^[a-z0-9-]+$/.test(id)) return;
    surface.hidden = false;
    surface.setAttribute('aria-busy', 'true');
    try {
      let html = cache.get(id);
      if (!html) {
        const res = await fetch(`assets/skill/${id}.html`);
        if (!res.ok) throw new Error(String(res.status));
        html = await res.text();
        cache.set(id, html);
      }
      activeId = id;
      startView.hidden = true;
      surface.innerHTML = html;
      surface.removeAttribute('aria-busy');
      foot.hidden = false;
      syncStrip(id);
      sc.scrollTop = 0;
      if (skDlg.open) setSkillHash(id);
      const ans = $('.skill-ans', surface);
      const summary = ans?.dataset.summary || '';
      live.textContent = '';
      if (summary) setTimeout(() => { live.textContent = summary; }, 30);
      if (moveFocus) {
        const h = $('.skill-axds h2', surface);
        if (h) { h.tabIndex = -1; h.focus({preventScroll: true}); }
      }
    } catch (e) {
      surface.removeAttribute('aria-busy');
      const msg = skDlg.dataset.error || 'Error';
      surface.innerHTML = `<p class="skill-q">${msg}</p>`;
      live.textContent = msg;
    }
  }

  function openSkill(fromEl = null, presetId = null, restoreFocusEl = null) {
    if (dlg?.open) dlg.close();
    if (fromEl) skillOpener = fromEl;
    handingOff = false;
    root.classList.add('lock', 'dim');
    live.textContent = '';
    if (!skDlg.open) skDlg.showModal();
    if (presetId) {
      loadPreset(presetId, true);
    } else if (activeId && restoreFocusEl) {
      setSkillHash(activeId);
      restoreFocusEl.focus({preventScroll: true});
    } else if (!activeId) {
      showOverview(false);
    } else {
      setSkillHash(activeId);
    }
  }

  function closeSkill(nextFn = null) {
    if (!skDlg.open) return;
    handingOff = Boolean(nextFn);
    skDlg.close();
    if (nextFn) { nextFn(); return; }
    finishSkill();
  }

  function finishSkill() {
    if (skDlg.open || handingOff) return;
    root.classList.remove('lock', 'dim');
    clearSkillHash();
    const target = skillOpener;
    skillOpener = null;
    if (target) target.focus({preventScroll: true});
  }

  reopenSkillFromStation = returnFocusSelector => {
    openSkill(null, null, typeof returnFocusSelector === 'string' ? $(returnFocusSelector, surface) : null);
  };

  $$('[data-open-skill]').forEach(el => {
    el.addEventListener('click', e => {
      e.preventDefault();
      openSkill(el);
    });
  });

  skDlg.addEventListener('click', e => {
    if (e.target === skDlg) {
      const r = skDlg.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) closeSkill();
      return;
    }
    const targetBtn = e.target.closest('[data-skill-target]');
    if (targetBtn) {
      loadPreset(targetBtn.dataset.skillTarget, true);
      return;
    }
    const link = e.target.closest('.skill-axds a[href^="#"]');
    if (link) {
      const hashId = link.getAttribute('href').slice(1);
      if (hashId === 'kontakt') {
        e.preventDefault();
        closeSkill(toContact);
      } else if (openStationFromSkill) {
        e.preventDefault();
        const selector = `.skill-axds a[href="#${hashId}"]`;
        closeSkill(() => openStationFromSkill(hashId, selector));
      }
    }
  });

  resetBtn?.addEventListener('click', () => showOverview(true));
  closeBtn.addEventListener('click', () => closeSkill());
  skDlg.addEventListener('close', finishSkill);
  skDlg.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.preventDefault(); closeSkill(); }
  });

  addEventListener('hashchange', () => {
    const sh = parseSkillHash();
    if (sh.open) openSkill(null, sh.id);
  });
  const initSkill = parseSkillHash();
  if (initSkill.open) openSkill(null, initSkill.id);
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
