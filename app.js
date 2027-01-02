/* كلامنا — منطق الموقع */
(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const DRAFT_KEY = 'kalamna:drafts';
  const VOTE_KEY = 'kalamna:votes';
  const THEME_KEY = 'kalamna:theme';

  const normalize = (s = '') => s
    .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
    .replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
    .replace(/[^\p{L}\p{N} ]/gu, ' ').replace(/\s+/g, ' ').trim();

  /* مسافة تعديل واحدة: يقبل خطأ حرف واحد في الكلمة */
  const nearOne = (a, b) => {
    if (a === b) return true;
    const la = a.length, lb = b.length;
    if (Math.abs(la - lb) > 1) return false;
    let i = 0, j = 0, edits = 0;
    while (i < la && j < lb) {
      if (a[i] === b[j]) { i++; j++; continue; }
      if (++edits > 1) return false;
      if (la > lb) i++;
      else if (lb > la) j++;
      else { i++; j++; }
    }
    return edits + (la - i) + (lb - j) <= 1;
  };

  const arNum = (n) => Number(n).toLocaleString('ar-EG');

  /* ظهور الكروت بالسكرول */
  let REVEAL_IO = null;
  const REVEAL_SEL = '.word-item, .orig-card, .sound-item, .month-card';
  const applyReveal = () => {
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    if (!REVEAL_IO) {
      REVEAL_IO = new IntersectionObserver((entries) => {
        entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); REVEAL_IO.unobserve(e.target); } });
      }, { rootMargin: '0px 0px -40px 0px', threshold: 0.05 });
    }
    document.querySelectorAll(REVEAL_SEL).forEach((el, i) => {
      if (el.classList.contains('reveal')) return;
      el.classList.add('reveal');
      el.style.transitionDelay = Math.min(i, 8) * 30 + 'ms';
      REVEAL_IO.observe(el);
    });
  };
  const watchReveal = () => {
    let t = null;
    const mo = new MutationObserver(() => { clearTimeout(t); t = setTimeout(applyReveal, 120); });
    mo.observe(document.body, { childList: true, subtree: true });
    applyReveal();
  };
  const esc = (s = '') => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  const arDate = (iso) => {
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return esc(iso || '');
    const [y, m, d] = iso.split('-').map(Number);
    return `${arNum(d)} ${MONTHS[m - 1]} ${arNum(y)}`;
  };

  const ICON = {
    search: '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/></svg>',
    sun: '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    moon: '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M20 14.5A8.5 8.5 0 019.5 4a8.5 8.5 0 1010.5 10.5z"/></svg>',
    arrow: '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 6l-6 6 6 6"/></svg>',
    back: '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 6l6 6-6 6"/></svg>',
    play: '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a1 1 0 001.5.9l10-6.5a1 1 0 000-1.7l-10-6.5A1 1 0 008 5.5z"/></svg>',
    pause: '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="currentColor"><rect x="7" y="5" width="4" height="14" rx="1"/><rect x="13" y="5" width="4" height="14" rx="1"/></svg>',
    plus: '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    home: '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10.5L12 4l8 6.5V20a1 1 0 01-1 1h-4v-6H9v6H5a1 1 0 01-1-1z"/></svg>',
    book: '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6.6C10.5 5.2 8.6 4.5 6 4.5H3v13h3c2.6 0 4.5.7 6 2 1.5-1.3 3.4-2 6-2h3v-13h-3c-2.6 0-4.5.7-6 2z"/><path d="M12 6.6v12.9"/></svg>',
    pin: '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21c4-4.2 6.5-7.6 6.5-10.6a6.5 6.5 0 10-13 0C5.5 13.4 8 16.8 12 21z"/><circle cx="12" cy="10.3" r="2.5"/></svg>',
    calendar: '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M8 3v4M16 3v4M3.5 10h17"/></svg>',
    info: '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 8.2v.1"/></svg>',
    mic: '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0013 0M12 18v3"/></svg>',
    share: '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4M8 8l4-4 4 4"/><path d="M5 14v5a1 1 0 001 1h12a1 1 0 001-1v-5"/></svg>',
    check: '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7"/></svg>',
    origins: '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l8 4.5-8 4.5-8-4.5z"/><path d="M4 12l8 4.5 8-4.5"/><path d="M4 16.5L12 21l8-4.5"/></svg>',
    sound: '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.2L12 5.6v12.8L7.2 14.5H4z"/><path d="M16 9.2a4 4 0 010 5.6M18.6 6.6a7.6 7.6 0 010 10.8"/></svg>',
  };

  /* ---------- الوضع الليلي ---------- */
  const applyTheme = (t) => {
    document.documentElement.dataset.theme = t;
    $$('[data-theme-toggle]').forEach((b) => {
      b.innerHTML = t === 'dark' ? ICON.sun : ICON.moon;
      b.setAttribute('aria-label', t === 'dark' ? 'الوضع النهاري' : 'الوضع الليلي');
    });
  };
  const initTheme = () => {
    const forced = new URLSearchParams(location.search).get('theme');
    const ok = forced === 'dark' || forced === 'light';
    const saved = ok ? forced : localStorage.getItem(THEME_KEY);
    const sys = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    applyTheme(ok ? forced : (saved || sys));
    $$('[data-theme-toggle]').forEach((b) => b.addEventListener('click', () => {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      localStorage.setItem(THEME_KEY, next);
      applyTheme(next);
    }));
  };

  let toastTimer;
  const toast = (msg) => {
    let el = $('.toast');
    if (!el) { el = document.createElement('div'); el.className = 'toast'; document.body.appendChild(el); }
    el.textContent = msg;
    requestAnimationFrame(() => el.classList.add('on'));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('on'), 2600);
  };

  /* ---------- الطبقات ---------- */
  const LAYERS = {
    bishai: { file: 'bishai.json', label: 'بيشاي ١٩٦٤', short: 'موثّق', hint: 'الطبقة الموثوقة: ٩٨ كلمة قبطية قبلها الباحث.' },
    taymour: { file: 'taymour-1.json', label: 'تيمور', short: 'معاني', hint: 'معاني الكلمات من معجم تيمور. الأصل هنا غير معروف في الغالب.' },
    everyday: { file: 'everyday.json', label: 'أشهر الكلمات', short: 'أصل', hint: 'كلمات شائعة موثّقة الأصل من باداوي وهندس.' },
  };

  const dbRowFrom = (r) => ({
    id: 'db-' + r.id, word: r.word, meaning: r.meaning || '', coptic: '', example: r.example || '',
    layerKey: 'db', origin: r.origin || '', confidence: r.confidence || '', sourceId: 'db',
    locator: r.source || '', place: r.governorate || '', addedByDb: true
  });

  const store = {
    loaded: {}, sources: [], months: [],
    drafts() { try { return JSON.parse(localStorage.getItem(DRAFT_KEY) || '[]'); } catch { return []; } },
    setDrafts(d) { localStorage.setItem(DRAFT_KEY, JSON.stringify(d)); },
    async load(key) {
      if (this.loaded[key]) return this.loaded[key];
      if (key === 'taymour') {
        const first = await fetch('taymour-1.json').then((r) => r.json());
        this.loaded.taymour = first;
        this.more = Promise.all([2, 3, 4].map((n) => fetch('taymour-' + n + '.json').then((r) => r.json())))
          .then((parts) => {
            const all = { meta: first.meta, entries: first.entries.concat(...parts.map((p) => p.entries)) };
            this.loaded.taymour = all;
            this.fullLoaded = true;
            if (typeof this.onMore === 'function') this.onMore();
            return all;
          })
          .catch(() => first);
        return first;
      }
      const r = await fetch(LAYERS[key].file);
      const j = await r.json();
      this.loaded[key] = j;
      return j;
    },
    entries(keys) {
      return keys.flatMap((k) => (this.loaded[k]?.entries || []).map((e) => ({ ...e, layerKey: k })));
    },
    find(id) {
      if (!id) return null;
      const k = { b: 'bishai', t: 'taymour', o: 'everyday' }[id[0]];
      if (k && this.loaded[k]) {
        const hit = this.loaded[k].entries.find((e) => e.id === id);
        if (hit) return { ...hit, layerKey: k };
      }
      const db = (this.dbRows || []).find((x) => x.id === id);
      if (db) return db;
      const d = this.drafts().find((x) => x.id === id);
      return d ? { ...d, layerKey: 'draft' } : null;
    },
    ev: null,
    async loadEveryday() {
      if (this.ev) return this.ev;
      this.ev = await fetch('everyday.json').then((r) => r.json());
      return this.ev;
    },
    audioIdx: null,
    async loadAudioIndex() {
      if (this.audioIdx) return this.audioIdx;
      try { this.audioIdx = await fetch('audio/index.json').then((r) => r.json()); }
      catch { this.audioIdx = {}; }
      AUDIO_IDS = this.audioIdx || {};
      return this.audioIdx;
    },
    async recorded(id) {
      const idx = await this.loadAudioIndex();
      const f = idx && idx[id];
      return f ? (/^https?:/i.test(f) ? f : 'audio/' + encodeURIComponent(f)) : null;
    },
    source(id) { return this.sources.find((s) => s.id === id); },
    all() { return [...this.drafts(), ...this.entries(Object.keys(LAYERS).filter((k) => k !== 'everyday'))]; },
  };

  const loadCommon = async () => {
    const [s, mo] = await Promise.all([
      fetch('sources.json').then((r) => r.json()),
      fetch('months.json').then((r) => r.json()),
    ]);
    store.sources = s.sources;
    store.months = mo.months;
  };

  const confClass = (c) => (c === 'مؤكد' ? 'chip-ok' : c === 'مرجّح' ? 'chip-mid' : 'chip-bad');
  const confChip = (c) => `<span class="chip ${confClass(c)}">${esc(c)}</span>`;
  const layerChip = (k) => `<span class="chip">${esc(k === 'db' ? 'مساهمة معتمدة' : k === 'draft' ? 'مسودة على جهازك' : (LAYERS[k]?.label || 'مضاف'))}</span>`;

  let AUDIO_IDS = {};
  const audioMark = (id) => (AUDIO_IDS[id]
    ? `<span style="display:inline-flex;width:15px;height:15px;margin-inline-start:6px;color:var(--accent);vertical-align:-2px" title="فيه تسجيل مسجّل" aria-label="فيه تسجيل مسجّل">${ICON.play}</span>`
    : '');

  const mergeSameWord = (list) => {
    const seen = new Map();
    const out = [];
    list.forEach((w) => {
      const key = normalize(w.word || '');
      if (!key) { out.push(w); return; }
      const prev = seen.get(key);
      if (!prev) { const copy = { ...w, dupSources: [w.layerKey] }; seen.set(key, copy); out.push(copy); return; }
      if (!prev.dupSources.includes(w.layerKey)) prev.dupSources.push(w.layerKey);
      if (!prev.meaning && w.meaning) prev.meaning = w.meaning;
      if ((!prev.confidence || prev.confidence === 'غير معروف') && w.confidence) prev.confidence = w.confidence;
    });
    return out;
  };

  const wordRow = (w) => `
    <a class="word-item" href="word.html?w=${encodeURIComponent(w.id)}">
      <span class="w">${esc(w.word)}${audioMark(w.id)}</span>
      <span style="flex:1 1 auto;min-width:0">
        <span class="m" style="display:block">${esc(w.meaning)}</span>
        <span class="meta">
          ${layerChip(w.layerKey)}
          ${w.layerKey === 'draft' ? '<span class="chip chip-mid">لم تُنشر</span>' : ''}
          ${w.layerKey === 'taymour' || !w.confidence ? '' : confChip(w.confidence)}
          ${w.dupSources && w.dupSources.length > 1 ? '<span class="chip chip-mid">من مصدرين</span>' : ''}
        </span>
      </span>
      <span class="go">${ICON.arrow}</span>
    </a>`;

  const copticForms = (w) => (w.copticForms && w.copticForms.length
    ? w.copticForms
    : (w.coptic ? [{ form: w.coptic, label: '', note: '' }] : []));

  const copticInline = (w) => copticForms(w).map((f) =>
    `<span class="cp-run" dir="ltr">${esc(f.form)}</span>${f.label ? `<span class="cp-lbl">${esc(f.label)}</span>` : ''}`
  ).join('<span class="cp-sep">·</span>');

  const votes = () => { try { return JSON.parse(localStorage.getItem(VOTE_KEY) || '{}'); } catch { return {}; } };

  /* ---------- الرئيسية ---------- */
  const renderHome = async () => {
    const b = await store.load('bishai');
    const solid = b.entries.filter((e) => e.confidence === 'مؤكد');
    const day = solid[Math.floor(Date.now() / 864e5) % solid.length];
    $('#wotd').innerHTML = `
      <div class="card wotd">
        <div class="wotd-top"><span>كلمة اليوم</span><span>من الطبقة الموثقة</span></div>
        <div class="wotd-body">
          <div class="wotd-head">
            <span class="wotd-word">${esc(day.word)}</span>
            ${day.coptic ? `<span class="coptic-line"><span class="cp-tag">بالقبطية</span>${copticInline(day)}</span>` : ''}
            <span class="wotd-where">${day.place ? esc(day.place) : 'المكان غير مسجَّل بعد'}</span>
          </div>
          <p class="wotd-meaning">${esc(day.meaning)}</p>
          <div class="chips" style="margin-top:10px">${confChip(day.confidence)}<span class="chip">بيشاي ١٩٦٤، ${esc(day.locator)}</span></div>
          <div class="wotd-foot">
            <a class="btn btn-primary btn-sm" href="word.html?w=${encodeURIComponent(day.id)}">افتح الكلمة ${ICON.arrow}</a>
            <a class="btn btn-ghost btn-sm" href="add.html?w=${encodeURIComponent(day.id)}">سجّل نطقها</a>
          </div>
        </div>
      </div>`;

    const picks = [3, 27, 51, 75, 99].map((i) => b.entries[i % b.entries.length]).filter(Boolean)
      .map((e) => ({ ...e, layerKey: 'bishai' }));
    $('#latest').innerHTML = picks.map(wordRow).join('');

    $('#stats').innerHTML = `
      <div class="stat"><b>${arNum(b.entries.length)}</b><span>أصل قبطي موثّق</span></div>
      <div class="stat"><b>${arNum(4697)}</b><span>معنى من تيمور</span></div>
      <div class="stat"><b>${arNum(b.entries.length + 4697)}</b><span>مدخل من مصدرين، تمثل ٤٬٧٠٤ كلمة فريدة</span></div>`;

    $('#searchbar').addEventListener('submit', (e) => {
      e.preventDefault();
      const q = $('#q').value.trim();
      location.href = q ? `lexicon.html?q=${encodeURIComponent(q)}&all=1` : 'lexicon.html';
    });

    if ($('#randomBtn')) {
      $('#randomBtn').addEventListener('click', () => {
        const pool = b.entries;
        const pick = pool[Math.floor(Math.random() * pool.length)];
        location.href = `word.html?w=${encodeURIComponent(pick.id)}`;
      });
    }
    if ($('#everyday')) await renderHomeOrigins();
    if ($('#mapbox')) await renderHomeMap();
    if ($('#sounds')) await renderSounds();
  };

  /* ---------- المعجم ---------- */
  const renderLexicon = async () => {
    const params = new URLSearchParams(location.search);
    let q = params.get('q') || '';
    let tab = params.get('layer') || 'all';
    let conf = 'الكل';
    let origin = 'الكل';
    let capN = 50;
    $('#q').value = q;

    const setTab = async (t) => {
      tab = t;
      $$('[data-layer]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.layer === t)));
      $('#layerHint').textContent = t === 'all'
        ? 'كل الكلمات مع بعض: كلمات موثقة الأصل، وكلمات بمعانيها من معجم تيمور.'
        : LAYERS[t].hint;
      capN = 50;
      $('#results').innerHTML = '<div class="sk-row"></div><div class="sk-row"></div><div class="sk-row"></div><div class="sk-row"></div><div class="sk-row"></div>';
      if (window.KalamnaDB && !store.dbRows) {
        try {
          const rows = await window.KalamnaDB.approved(300);
          store.dbRows = (rows || []).map(dbRowFrom);
        } catch (e) { store.dbRows = []; }
      }
      if (t === 'all') await Promise.all(Object.keys(LAYERS).filter((k) => k !== 'everyday').map((k) => store.load(k)));
      else await store.load(t);
      await store.loadAudioIndex();
      draw();
    };

    const draw = () => {
      const keys = tab === 'all' ? Object.keys(LAYERS).filter((k) => k !== 'everyday') : [tab];
      let list = store.entries(keys);
      if (tab === 'bishai' || tab === 'all') list = [...(store.dbRows || []), ...store.drafts(), ...list];
      const nq = normalize(q);
      store.nearNote = '';
      if (nq) {
        const score = (w) => {
          const word = normalize(w.word || '');
          if (word === nq) return 0;
          if (word.startsWith(nq)) return 1;
          if (word.includes(nq)) return 2;
          return 3;
        };
        const pool = list;
        list = pool
          .filter((w) => normalize(`${w.word} ${w.meaning} ${w.coptic}`).includes(nq))
          .sort((a, b) => score(a) - score(b));
        if (!list.length && nq.length >= 3) {
          list = pool.filter((w) => {
            const word = normalize(w.word || '');
            return nearOne(word, nq) || (word.length > nq.length && nearOne(word.slice(0, nq.length + 1), nq));
          }).slice(0, 30);
          if (list.length) store.nearNote = 'لا توجد نتائج مطابقة تمامًا. هذه أقرب الكلمات كتابةً.';
        }
      }
      if (conf !== 'الكل') list = list.filter((w) => w.confidence === conf);
      if (origin !== 'الكل') list = list.filter((w) => (String(w.origin || '').trim() || 'غير معروف') === origin);
      if ($('#originFilters')) {
        const oc = {};
        store.entries(keys).forEach((w) => { const o = String(w.origin || '').trim() || 'غير معروف'; oc[o] = (oc[o] || 0) + 1; });
        const opts = [['الكل', store.entries(keys).length]].concat(Object.entries(oc).sort((a, b) => b[1] - a[1]));
        const full = store.fullLoaded === true;
        $('#originFilters').innerHTML = opts.map(([o, n]) =>
          `<button class="seg" data-origin2="${esc(o)}" aria-pressed="${o === origin}">${esc(o === 'الكل' ? 'كل الأصول' : 'أصل ' + o)}${full ? ' ' + arNum(n) : ''}</button>`).join('');
        $$('[data-origin2]').forEach((b) => b.addEventListener('click', () => { origin = b.dataset.origin2; draw(); }));
      }
      const cap = capN;
      if ($('#layerHint') && tab === 'all' && store.loaded.taymour && store.loaded.bishai) {
        $('#layerHint').textContent = `كل الكلمات مع بعض: ${arNum(store.loaded.bishai.entries.length)} كلمة موثقة الأصل من بيشاي ١٩٦٤ + ${arNum(store.loaded.taymour.entries.length)} معنى من معجم تيمور.`;
      }
      const totalEntries = list.length;
      list = mergeSameWord(list);
      const uniqueCount = list.length;
      const shown = list.slice(0, cap);
      $('#count').textContent = list.length > cap
        ? `${arNum(shown.length)} من ${arNum(list.length)} كلمة`
        : `${arNum(list.length)} كلمة`;
      if ($('#countNote')) {
        const dupNote = totalEntries > uniqueCount
          ? ` ${arNum(totalEntries)} مدخل من مصدرين، تمثل ${arNum(uniqueCount)} كلمة فريدة. فيه ${arNum(totalEntries - uniqueCount)} مكررة معمولين في نتيجة واحدة.`
          : '';
        $('#countNote').textContent = (store.nearNote ? store.nearNote + ' ' : '') + (list.length > cap
          ? `معروض أول ${arNum(shown.length)} نتيجة فقط. زد بـ«اعرض نتائج أكثر»، أو استخدم البحث والفلاتر للوصول إلى أي كلمة.`
          : '') + dupNote;
      }
      $('#results').innerHTML = shown.length
        ? shown.map(wordRow).join('')
        : `<div class="empty"><b>لا نتائج</b>جرّب كلمة أخرى، أو ابحث في طبقة أخرى.</div>`;
      $('#more').style.display = list.length > cap ? 'inline-flex' : 'none';
      $('#more').onclick = () => { capN += 100; draw(); };
      store.onMore = () => { if (!q && tab === 'all' && conf === 'الكل' && origin === 'الكل') draw(); else if ($('#originFilters')) draw(); };
      $('#addMissing').style.display = list.length ? 'none' : 'inline-flex';
    };

    $('#searchbar').addEventListener('submit', (e) => { e.preventDefault(); q = $('#q').value; draw(); });
    $('#q').addEventListener('input', (e) => { q = e.target.value; draw(); });
    $$('[data-conf]').forEach((b) => b.addEventListener('click', () => {
      conf = b.dataset.conf;
      $$('[data-conf]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      draw();
    }));
    $$('[data-layer]').forEach((b) => b.addEventListener('click', () => setTab(b.dataset.layer)));
    try { AUDIO_IDS = await fetch('audio/index.json').then((r) => r.json()); } catch { AUDIO_IDS = {}; }
    window.KALAMNA_AUDIO = AUDIO_IDS;
    await setTab(tab);
  };

  const mountHomeSearch = () => {
    return; // الرئيسية فيها خانة بحث أصلًا في الهيرو
    if (document.body.dataset.page && document.body.dataset.page !== 'home') return;
    const hero = document.querySelector('.hero');
    if (!hero || hero.querySelector('#homeSearch') || hero.querySelector('input[type=search], #q, form input')) return;
    const form = document.createElement('form');
    form.id = 'homeSearch';
    form.className = 'searchbar';
    form.setAttribute('role', 'search');
    form.style.marginTop = '14px';
    form.innerHTML = '<input class="inp" type="search" name="q" placeholder="ابحث عن كلمة أو معنى" aria-label="ابحث في المعجم" style="min-height:46px"><button class="btn" type="submit" style="min-height:46px">ابحث</button>';
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = (form.querySelector('input').value || '').trim();
      location.href = 'lexicon.html' + (v ? '?q=' + encodeURIComponent(v) : '');
    });
    const heroAlt = hero.querySelector('.hero-alt');
    if (heroAlt) heroAlt.insertAdjacentElement('afterend', form);
    else hero.appendChild(form);
  };

  /* ---------- نماذج صغيرة: صوت / مكان / جملة ---------- */
  const GOV_LIST = ['كل مصر','القاهرة','الجيزة','الإسكندرية','الدقهلية','الشرقية','القليوبية','المنوفية','الغربية','كفر الشيخ','البحيرة','دمياط','بورسعيد','الإسماعيلية','السويس','شمال سيناء','جنوب سيناء','الفيوم','بني سويف','المنيا','أسيوط','سوهاج','قنا','الأقصر','أسوان','البحر الأحمر','الوادي الجديد','مطروح','ريف مصر','الصعيد'];

  const closeQuick = () => { const m = document.getElementById('quickModal'); if (m) m.remove(); };

  const openQuickForm = (kind, word) => {
    closeQuick();
    const titles = { record: 'سجّل نطقك', place: 'حدّد المكان', sentence: 'أضف جملة' };
    const wrap = document.createElement('div');
    wrap.id = 'quickModal';
    wrap.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:16px;z-index:9999';
    let extra = '';
    if (kind === 'place') extra = `<label class="lbl">المحافظة</label><select class="inp" id="qGov">${GOV_LIST.map((g) => `<option>${g}</option>`).join('')}</select>`;
    else if (kind === 'sentence') extra = `<label class="lbl">الجملة كما تُقال</label><textarea class="inp" id="qSent" rows="3" placeholder="اكتبها كما تُقال"></textarea>`;
    else extra = `<label class="lbl">اسم المتحدث (اختياري)</label><input class="inp" id="qSpeaker" placeholder="مثال: سيد عبد الله"><div style="display:flex;gap:8px;align-items:center;margin-top:12px"><button type="button" class="btn btn-sm" id="qRec">${ICON.mic} ابدأ التسجيل</button><span class="hint" id="qState">لا يوجد تسجيل</span></div>`;
    wrap.innerHTML = `<div class="card" style="max-width:430px;width:100%;padding:18px">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b style="font-size:19px">${titles[kind]}</b><button type="button" class="btn-sm" id="qClose" aria-label="إغلاق">✕</button></div>
      <p class="hint" style="margin:10px 0 6px">الكلمة: <b style="font-size:20px">${esc(word)}</b></p>
      ${extra}
      <button type="button" class="btn" id="qSave" style="margin-top:14px;width:100%">حفظ</button>
      <p class="hint" id="qMsg" style="margin-top:8px"></p></div>`;
    document.body.appendChild(wrap);
    const msg = wrap.querySelector('#qMsg');
    let blob = null, secs = 0, rec = null, timer = null;
    wrap.querySelector('#qClose').addEventListener('click', closeQuick);
    wrap.addEventListener('click', (e) => { if (e.target === wrap) closeQuick(); });
    const recBtn = wrap.querySelector('#qRec');
    if (recBtn) {
      recBtn.addEventListener('click', async () => {
        if (rec && rec.state === 'recording') { rec.stop(); return; }
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          const chunks = [];
          rec = new MediaRecorder(stream);
          rec.ondataavailable = (e) => chunks.push(e.data);
          rec.onstop = () => {
            blob = new Blob(chunks, { type: chunks[0] ? chunks[0].type : 'audio/webm' });
            stream.getTracks().forEach((t) => t.stop());
            clearInterval(timer);
            wrap.querySelector('#qState').textContent = 'تم التسجيل (' + secs + ' ثانية)';
            recBtn.innerHTML = ICON.mic + ' سجّل تاني';
          };
          secs = 0;
          wrap.querySelector('#qState').textContent = 'جارٍ التسجيل… 0 ثانية';
          timer = setInterval(() => { secs = Math.min(secs + 1, 30); wrap.querySelector('#qState').textContent = 'جارٍ التسجيل… ' + secs + ' ثانية'; if (secs >= 30) rec.stop(); }, 1000);
          rec.start();
          recBtn.innerHTML = ICON.mic + ' أوقف التسجيل';
        } catch { msg.textContent = 'لازم تسمح باستخدام الميكروفون.'; }
      });
    }
    wrap.querySelector('#qSave').addEventListener('click', async () => {
      const now = new Date().toISOString().slice(0, 10);
      const typeLabel = kind === 'place' ? 'مكان الكلمة' : kind === 'sentence' ? 'جملة مثال' : 'تسجيل صوتي';
      const entry = store.all().find((x) => normalize(x.word) === normalize(word)) || null;
      const cite = entry ? (srcName(entry.sourceId) + (entry.locator ? '، ' + entry.locator : (entry.page ? '، ص ' + entry.page : ''))) : '';
      const realMeaning = entry && entry.meaning ? entry.meaning : null;
      const base = { id: 'q-' + Date.now().toString(36), word, meaning: '', example: '', coptic: '', layerKey: 'draft', origin: '', confidence: '', sourceId: 'quick', originDetail: '', locator: '', disagreements: [], contributor: 'مساهم', addedAt: now, reviewStatus: 'بانتظار المراجعة', votes: { heard: 0, notHeard: 0 } };
      if (kind === 'place') {
        base.place = { label: wrap.querySelector('#qGov').value };
        base.meaning = realMeaning || ('مساهمة: ' + typeLabel);
        base.contribution = typeLabel;
      } else if (kind === 'sentence') {
        base.example = (wrap.querySelector('#qSent').value || '').trim();
        if (!base.example) { msg.textContent = 'اكتب الجملة الأول.'; return; }
        base.meaning = realMeaning || ('مساهمة: ' + typeLabel);
        base.contribution = typeLabel;
      } else {
        if (!blob) { msg.textContent = 'سجّل الصوت الأول.'; return; }
        base.audio = { file: blob, duration: secs + ' ثانية', speaker: (wrap.querySelector('#qSpeaker').value || '').trim() || null };
        base.meaning = realMeaning || ('مساهمة: ' + typeLabel);
        base.contribution = typeLabel;
      }
      const d = store.drafts(); d.unshift(base); store.setDrafts(d);
      try {
        if (window.KalamnaDB) {
          await window.KalamnaDB.addWord({
            word,
            meaning: realMeaning,
            example: base.example || null,
            governorate: kind === 'place' ? base.place.label : null,
            origin: entry && entry.origin ? entry.origin : null,
            confidence: entry && entry.confidence ? entry.confidence : null,
            source: 'مساهمة: ' + typeLabel + (cite ? ' — ' + cite : '')
          });
        }
      } catch { /* القاعدة غير متاحة: المساهمة محفوظة على الجهاز */ }
      msg.textContent = kind === 'record'
        ? 'تم حفظ الكلمة. الصوت بقي على جهازك، ولم يُرسل إلى الخادم.'
        : 'تم حفظ الكلمة. تظهر في المعجم بعد المراجعة.';
      setTimeout(closeQuick, 1200);
    });
  };

  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-quick]');
    if (!b) return;
    const id = b.dataset.id || '';
    const w = store.all().find((x) => x.id === id);
    openQuickForm(b.dataset.quick, w ? w.word : id.replace(/^[a-z]+-/, ''));
  });

  /* ---------- صفحة الكلمة ---------- */
  /* ---------- مشغّل صوت بسيط بألوان الموقع ---------- */
  const bars = (n = 34) => Array.from({ length: n }, (_, i) => `<i style="height:${5 + ((i * 29) % 15)}px"></i>`).join('');
  const playerMarkup = (w) => `
    <div class="player" data-src="${esc(w.audio.file)}">
      <button class="pl-btn" aria-label="تشغيل التسجيل">${ICON.play}</button>
      <div class="pl-info">
        <div class="pl-top"><b>${esc(w.audio.speaker || 'تسجيل من أهل الكلمة')}</b><span class="pl-time" dir="ltr">0:00</span></div>
        <div class="pl-wave">${bars()}</div>
      </div>
    </div>`;
  const fmt = (t) => {
    if (!isFinite(t) || t < 0) t = 0;
    const m = Math.floor(t / 60), sec = Math.floor(t % 60);
    return m + ':' + String(sec).padStart(2, '0');
  };
  const bindPlayers = (root) => {
    $$('.player', root).forEach((box) => {
      if (box.dataset.bound) return;
      box.dataset.bound = '1';
      const btn = $('.pl-btn', box);
      const time = $('.pl-time', box);
      const list = $$('.pl-wave i', box);
      let audio = null;
      const paint = () => {
        const d = (audio && audio.duration) || 0;
        const p = d ? audio.currentTime / d : 0;
        list.forEach((b, i) => b.classList.toggle('on', p > 0 && i / list.length < p));
        time.textContent = fmt(audio ? audio.currentTime : 0);
      };
      const ensure = () => {
        if (audio) return audio;
        audio = new Audio(box.dataset.src);
        audio.preload = 'none';
        box._audio = audio;
        audio.addEventListener('timeupdate', paint);
        audio.addEventListener('loadedmetadata', paint);
        audio.addEventListener('ended', () => {
          box.classList.remove('playing');
          btn.innerHTML = ICON.play;
          audio.currentTime = 0;
          paint();
        });
        return audio;
      };
      btn.addEventListener('click', () => {
        const a = ensure();
        if (a.paused) {
          $$('.player', root).forEach((other) => {
            if (other === box || !other._audio) return;
            other._audio.pause();
            other.classList.remove('playing');
            const ob = $('.pl-btn', other); if (ob) ob.innerHTML = ICON.play;
          });
          a.play(); box.classList.add('playing'); btn.innerHTML = ICON.pause;
        } else { a.pause(); box.classList.remove('playing'); btn.innerHTML = ICON.play; }
      });
    });
  };

  /* ---------- النطق بصوت الجهاز ---------- */
  const ttsPick = () => {
    if (!('speechSynthesis' in window)) return null;
    let vs = [];
    try { vs = window.speechSynthesis.getVoices() || []; } catch { vs = []; }
    if (!vs.length) return null;
    const lang = (v) => String(v.lang || '').replace('_', '-').toLowerCase();
    return vs.find((v) => lang(v) === 'ar-eg')
      || vs.find((v) => lang(v).startsWith('ar'))
      || vs.find((v) => /arab/i.test(v.name || ''))
      || null;
  };
  const ttsBox = (w) => `
    <div class="tts-box" data-tts-box data-word="${esc(w.word)}">
      <button class="btn btn-ghost btn-sm" type="button" data-tts>${ICON.sound} اسمع النطق</button>
      <span class="tts-note">النطق بصوت الجهاز، وليس تسجيلًا بشريًا.</span>
    </div>`;
  const bindTts = () => {
    const box = $('[data-tts-box]');
    if (!box) return;
    const word = box.dataset.word || '';
    const say = () => {
      const v = ttsPick();
      if (!v) return false;
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(word);
      u.voice = v;
      u.lang = v.lang || 'ar-EG';
      u.rate = 0.9;
      const btn = $('[data-tts]', box);
      if (btn) btn.classList.add('is-speaking');
      u.onend = () => { if (btn) btn.classList.remove('is-speaking'); };
      u.onerror = () => { if (btn) btn.classList.remove('is-speaking'); };
      window.speechSynthesis.speak(u);
      return true;
    };
    const paint = (noVoice) => {
      if (noVoice) {
        box.innerHTML = '<span class="tts-note">لا يوجد صوت عربي على جهازك.</span>';
        return;
      }
      box.innerHTML = `<button class="btn btn-ghost btn-sm" type="button" data-tts>${ICON.sound} اسمع النطق</button>`
        + '<span class="tts-note">النطق بصوت الجهاز، وليس تسجيلًا بشريًا.</span>';
      const b = $('[data-tts]', box);
      if (b) b.addEventListener('click', () => { if (!say()) paint(true); });
    };
    paint(false);
    if (ttsPick()) return;
    let tries = 0;
    const check = () => {
      if (ttsPick()) { paint(false); return; }
      if (++tries > 20) { paint(true); return; }
      setTimeout(check, 150);
    };
    setTimeout(check, 150);
    try {
      window.speechSynthesis.addEventListener('voiceschanged', () => { if (ttsPick()) paint(false); });
    } catch { /* ignore */ }
  };

  const renderWord = async () => {
    const id = new URLSearchParams(location.search).get('w');
    const k = id ? { b: 'bishai', t: 'taymour', o: 'everyday', m: 'mark', n: 'nadian' }[id[0]] : null;
    if (k) { try { await store.load(k); } catch { /* ignore */ } }
    if (id && id.indexOf('db-') === 0 && !store.dbRows && window.KalamnaDB) {
      try { store.dbRows = ((await window.KalamnaDB.approved(300)) || []).map(dbRowFrom); }
      catch { store.dbRows = []; }
    }
    let w = store.find(id);
    if (w && !w.place) {
      try {
        const rows = await loadPlaces();
        const n = normalize(w.word);
        const pr = rows.find((r) => r.id === w.id) || rows.find((r) => normalize(r.word) === n);
        if (pr) w = { ...w, place: { label: pr.gov }, placeSrc: { file: pr.file, locator: pr.locator } };
      } catch { /* لا مكان من المصدر */ }
    }
    if (w && w.layerKey === 'everyday') {
      w = { ...w, locator: w.page ? ('ص ' + w.page) : '', originDetail: w.originForm ? ('الأصل: ' + w.originForm) : '', meaning: w.meaning || w.note || '' };
    }
    if (!w) {
      $('#word').innerHTML = `<div class="empty"><b>الكلمة غير موجودة</b>قد يكون الرابط قديمًا أو الكلمة حُذفت.<br><br><a class="btn btn-ghost btn-sm" href="lexicon.html">ارجع للمعجم</a></div>`;
      return;
    }
    document.title = `${w.word} — كلامنا`;
    const src = store.source(w.sourceId) || {};
    const myVote = votes()[w.id] || null;
    const heard = (w.votes?.heard || 0) + (myVote === 'heard' ? 1 : 0);
    const notHeard = (w.votes?.notHeard || 0) + (myVote === 'notHeard' ? 1 : 0);
    const ownAudio = w.audio?.file || null;
    const recSrc = ownAudio || await store.recorded(w.id);
    const isMachine = Boolean(recSrc) && !ownAudio;
    const same = (store.loaded[w.layerKey]?.entries || []).filter((x) => x.id !== w.id).slice(0, 4)
      .map((x) => ({ ...x, layerKey: w.layerKey }));

    $('#word').innerHTML = `
      <div class="word-head">
        <span class="eyebrow">${esc(w.layerKey === 'db' ? 'مساهمة معتمدة' : (LAYERS[w.layerKey]?.label || 'كلمة مضافة'))}</span>
        <h1 class="word-big">${esc(w.word)}</h1>
        ${w.pronunciation && /[A-Za-z]/.test(w.pronunciation) ? `<div class="word-pron">${esc(w.pronunciation)}</div>` : ''}
        <div class="chips" style="margin-top:12px">
          ${w.layerKey === 'draft' ? `<span class="chip chip-mid">بانتظار المراجعة</span>` : (w.confidence ? confChip(w.confidence) : '')}
          ${w.layerKey === 'taymour' ? '<span class="chip">طبقة المعاني</span>' : `<span class="chip chip-ink">${esc(w.origin || (w.layerKey === 'db' || w.layerKey === 'draft' ? 'أصل غير مذكور' : 'قبطي'))}</span>`}
        </div>
      </div>

      ${recSrc
        ? `${playerMarkup({ audio: { file: recSrc, speaker: isMachine ? 'تسجيل آلي' : (w.audio?.speaker || 'تسجيل من أهل الكلمة') } })}${isMachine ? '<p class="tts-note" style="margin-top:8px">تسجيل آلي، وليس صوتًا بشريًا.</p>' : ''}`
        : `<div class="soft-box"><b>لا يوجد تسجيل لهذه الكلمة بعد</b><span>التسجيلات الموجودة حاليًا مولّدة بصوت آلي، وليست أصوات متحدثين حقيقيين.</span></div>${ttsBox(w)}`}
      <div class="cta-row" style="margin-top:10px">
        <button type="button" class="btn btn-primary btn-sm" data-quick="record" data-id="${esc(w.id)}">${ICON.mic} ${recSrc ? 'سجّل نطقك أنت أيضًا' : 'سجّل صوتك لهذه الكلمة'}</button>
        <button class="btn btn-ghost btn-sm" id="shareBtn">${ICON.share} شارك الكلمة</button>
      </div>
      <p class="hint" style="margin-top:8px">التسجيل الصوتي يُحفظ في متصفحك فقط في هذه النسخة، ولا يُرسل إلى الخادم بعد.</p>

      <div class="field"><h3>المكان</h3>
        ${placeLabel(w.place)
          ? `<p>${esc(placeLabel(w.place))}</p>${w.placeSrc ? `<p class="hint">من المصدر: ${esc(placeSrcLabel(w.placeSrc))}</p>` : ''}`
          : `<div class="soft-box"><b>لم يُسجَّل مكان لهذه الكلمة بعد</b><span>المكان جزء من الكلمة. إن كنت تقولها في بلدك، سجّلها وحدّد محافظتك.</span><br><button type="button" class="btn btn-ghost btn-sm" style="margin-top:8px" data-quick="place" data-id="${esc(w.id)}">${ICON.plus} حدّد المكان</button></div>`}
      </div>
      ${w.coptic ? `<div class="field"><h3>بالقبطية</h3>
        <div class="coptic-forms">${copticForms(w).map((f) => `
          <div class="cp-form"><span class="cp-run" dir="ltr">${esc(f.form)}</span>${f.label ? `<span class="cp-lbl">${esc(f.label)}</span>` : ''}</div>`).join('')}</div>
        ${w.copticNote ? `<p class="cp-note">${esc(w.copticNote)}</p>` : ''}
      </div>` : ''}
      ${w.translit ? `<div class="field"><h3>النطق عند المصدر</h3><p class="translit" dir="ltr">${esc(w.translit)}</p></div>` : ''}
      <div class="field"><h3>المعنى</h3><p>${esc(w.meaning)}</p></div>
      <div class="field"><h3>كما تُقال</h3>
        ${w.example
          ? `<p class="quote">«${esc(w.example)}»</p>`
          : `<div class="soft-box"><b>لم تُسجَّل جملة لهذه الكلمة بعد</b><span>الجملة تُنقل ممن يستخدم الكلمة في مكانها، لا من كتاب.</span><br><button type="button" class="btn btn-ghost btn-sm" style="margin-top:8px" data-quick="sentence" data-id="${esc(w.id)}">${ICON.plus} أضف جملة</button></div>`}
      </div>
      <div class="field">
        <h3>هل سمعتها من قبل؟</h3>
        <p style="font-size:14px;color:var(--muted)">تصويتك ليس مصدرًا، لكنه يبيّن إن كانت الكلمة حيّة.</p>
        <div class="vote" style="margin-top:10px">
          <button id="vHeard" aria-pressed="${myVote === 'heard'}">${ICON.check} سمعتها <span class="n">${arNum(heard)}</span></button>
          <button id="vNot" aria-pressed="${myVote === 'notHeard'}">لا، أول مرة <span class="n">${arNum(notHeard)}</span></button>
        </div>
      </div>

      <div class="field">
        <h3>معلومة جانبية: الأصل</h3>
        <p>${w.layerKey === 'taymour'
            ? 'غير معروف، تيمور يشرح المعنى لا الأصل.'
            : `${esc(w.origin)} · <span style="color:var(--muted)">درجة الثقة: ${esc(w.confidence)}</span>`}</p>
        ${w.note ? `<div class="note-box" style="margin-top:8px">${esc(w.note)}</div>` : ''}
        ${(src.author || w.originDetail)
          ? `<div class="src-box" style="margin-top:8px">
              المصدر: <b>${esc(src.author || w.originDetail)}</b>${src.title ? `، ${esc(src.title)}` : ''}${w.locator ? ` — ${esc(w.locator)}` : ''}
              ${src.url ? `<br><a href="${esc(src.url)}" target="_blank" rel="noopener">افتح المصدر</a>` : ''}
            </div>`
          : `<div class="soft-box" style="margin-top:8px"><b>هذا المدخل من مساهم، لا من مصدر مكتوب</b><span>الأصل ليس تخمينًا: إن كان معك كتاب أو بحث، اكتب اسمه ورقم الصفحة.</span></div>`}
        ${(w.disagreements || []).map((d) => `<div class="warn-box" style="margin-top:8px"><b>محل خلاف:</b> ${esc(d.note)}</div>`).join('')}
      </div>

      ${same.length ? `<hr class="hr"><div class="section-head"><h2 style="font-size:20px">كلمات قريبة</h2></div><div class="word-list">${same.map(wordRow).join('')}</div>` : ''}
      <p style="font-size:12.5px;color:var(--muted);margin-top:22px">${w.addedAt ? `أُضيفت ${arDate(w.addedAt)} · ` : ''}المساهم: ${esc(w.contributor || 'فريق كلامنا')}</p>`;

    bindPlayers($('#word'));
    bindTts();
    $('#shareBtn').addEventListener('click', async () => {
      const url = location.href;
      if (navigator.share) { try { await navigator.share({ title: w.word, url }); return; } catch {} }
      try { await navigator.clipboard.writeText(url); toast('اتنسخ لينك الكلمة'); }
      catch { toast('الرابط: ' + url); }
    });
    const setVote = (v) => {
      const all = votes();
      if (all[w.id] === v) delete all[w.id]; else all[w.id] = v;
      localStorage.setItem(VOTE_KEY, JSON.stringify(all));
      renderWord(); toast('سُجِّل تصويتك');
    };
    $('#vHeard').addEventListener('click', () => setVote('heard'));
    $('#vNot').addEventListener('click', () => setVote('notHeard'));
  };

  /* ---------- أضف كلمة ---------- */
  const setupAddSteps = () => {
    const form = document.getElementById('addForm');
    if (!form || form.dataset.steps) return;
    form.dataset.steps = '1';
    const keyOf = (el) => {
      const f = el.querySelector('input,select,textarea');
      if (f) return f.id;
      if (el.querySelector('#recBtn')) return 'rec';
      if (el.classList.contains('note')) return 'note';
      if (el.tagName === 'BUTTON') return 'submit';
      return '';
    };
    const first = ['fWord', 'fPron', 'fMeaning', 'fExample', 'rec', 'fSpeaker', 'fContrib'];
    const s1 = document.createElement('div');
    const s2 = document.createElement('div');
    s1.className = 'form-grid';
    s2.className = 'form-grid';
    s2.hidden = true;
    [...form.children].forEach((k) => { (first.includes(keyOf(k)) ? s1 : s2).appendChild(k); });

    const nav = document.createElement('div');
    nav.style.cssText = 'display:flex;gap:8px;align-items:center;justify-content:space-between;margin:4px 0 10px';
    nav.innerHTML = '<span class="hint" id="stepLabel">الخطوة ١ من ٢: الكلمة والصوت</span>'
      + '<span style="display:flex;gap:6px"><button type="button" class="btn btn-ghost btn-sm" id="stepBack" style="display:none">رجوع</button>'
      + '<button type="button" class="btn btn-primary btn-sm" id="stepNext">التالي: المصدر والتوثيق</button></span>';
    const bar = document.createElement('div');
    bar.style.cssText = 'height:6px;border-radius:99px;background:var(--bg-2);overflow:hidden;margin:0 0 12px';
    bar.innerHTML = '<i id="stepBar" style="display:block;height:100%;width:50%;background:var(--accent);transition:width .25s"></i>';

    form.insertBefore(nav, form.firstChild);
    form.insertBefore(bar, form.firstChild);
    form.insertBefore(s1, nav.nextSibling);
    form.insertBefore(s2, s1.nextSibling);

    const go = (n) => {
      form.dataset.steps = String(n);
      s1.hidden = n !== 1;
      s2.hidden = n !== 2;
      nav.querySelector('#stepLabel').textContent = n === 1 ? 'الخطوة ١ من ٢: الكلمة والصوت' : 'الخطوة ٢ من ٢: المصدر والتوثيق';
      nav.querySelector('#stepBar').style.width = n === 1 ? '50%' : '100%';
      nav.querySelector('#stepBack').style.display = n === 1 ? 'none' : 'inline-flex';
      nav.querySelector('#stepNext').style.display = n === 2 ? 'none' : 'inline-flex';
      if (n === 2) s2.scrollIntoView({ block: 'start', behavior: 'smooth' });
    };
    nav.querySelector('#stepNext').addEventListener('click', () => {
      const need = ['fWord', 'fMeaning', 'fExample'];
      const missing = need.find((id) => !String((document.getElementById(id) || {}).value || '').trim());
      if (missing) { toast('أكمل الكلمة والمعنى وجملة المثال الأول'); (document.getElementById(missing) || {}).focus(); return; }
      go(2);
    });
    nav.querySelector('#stepBack').addEventListener('click', () => go(1));
  };

  const renderAdd = async () => {
    setupAddSteps();
    await store.load('bishai');
    const pre = new URLSearchParams(location.search).get('w');
    if (pre) { const w = store.find(pre); if (w) $('#fWord').value = w.word; }

    let recorder = null, chunks = [], audioData = null, seconds = 0, timer = null;
    const paint = () => { $('#timer').textContent = fmt(seconds); };
    paint();

    $('#recBtn').addEventListener('click', async () => {
      if (recorder && recorder.state === 'recording') { recorder.stop(); return; }
      if (!navigator.mediaDevices?.getUserMedia) { toast('هذا المتصفح لا يدعم التسجيل'); return; }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        recorder = new MediaRecorder(stream);
        chunks = [];
        recorder.ondataavailable = (e) => chunks.push(e.data);
        recorder.onstop = () => {
          clearInterval(timer);
          const blob = new Blob(chunks, { type: chunks[0]?.type || 'audio/webm' });
          const fr = new FileReader();
          fr.onload = () => {
            audioData = fr.result;
            $('#previewBox').innerHTML = playerMarkup({ audio: { file: audioData, speaker: 'تسجيلك' } });
            bindPlayers($('#previewBox'));
          };
          fr.readAsDataURL(blob);
          $('#recState').textContent = `سُجِّل ${seconds} ثانية`;
          $('#recBtn').textContent = 'سجّل مرة أخرى';
          $('#recDot').classList.remove('live');
          stream.getTracks().forEach((t) => t.stop());
        };
        seconds = 0; paint();
        $('#recDot').classList.add('live');
        $('#recState').textContent = 'جارٍ التسجيل…';
        $('#recBtn').textContent = 'أوقف التسجيل';
        timer = setInterval(() => { seconds = Math.min(seconds + 1, 30); paint(); if (seconds >= 30) recorder.stop(); }, 1000);
        recorder.start();
      } catch { toast('يجب السماح باستخدام الميكروفون'); }
    });

    $('#addForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(e.target).entries());
      const required = ['word', 'meaning', 'example', 'origin', 'confidence', 'sourceBook', 'sourceLocator', 'place'];
      if (required.some((k) => !String(data[k] || '').trim())) { toast('أكمل الحقول المطلوبة'); return; }
      const draft = {
        id: 'd-' + Date.now().toString(36),
        word: data.word.trim(),
        pronunciation: (data.pronunciation || '').trim(),
        meaning: data.meaning.trim(),
        example: data.example.trim(),
        coptic: '',
        layerKey: 'draft',
        place: { label: data.place.trim() },
        origin: data.origin,
        confidence: data.confidence,
        sourceId: 'custom',
        originDetail: `${data.sourceBook.trim()} — ${data.sourceLocator.trim()}`,
        locator: data.sourceLocator.trim(),
        disagreements: [],
        audio: { file: audioData || null, duration: audioData ? `${seconds} ثانية` : null, speaker: data.speaker || null },
        contributor: data.contributor || 'مساهم',
        addedAt: new Date().toISOString().slice(0, 10),
        reviewStatus: 'بانتظار المراجعة',
        votes: { heard: 0, notHeard: 0 },
      };
      const payload = {
        word: draft.word,
        pron: draft.pronunciation || null,
        meaning: draft.meaning,
        example: draft.example,
        governorate: data.place.trim(),
        origin: draft.origin,
        confidence: draft.confidence,
        source: draft.originDetail,
      };
      let sent = false;
      try {
        if (window.KalamnaDB) { await window.KalamnaDB.addWord(payload); sent = true; }
      } catch { sent = false; }
      const d = store.drafts(); d.unshift(draft); store.setDrafts(d);
      e.target.reset(); audioData = null;
      $('#previewBox').innerHTML = '';
      $('#recState').textContent = 'لا يوجد تسجيل';
      $('#recBtn').textContent = 'ابدأ التسجيل';
      drawDrafts();
      const note = document.getElementById('dbNote');
      if (sent) {
        if (note) note.textContent = 'وصلت الكلمة إلى طابور المراجعة بعلامة «بانتظار المراجعة».';
        toast('وصلت الكلمة إلى طابور المراجعة، وتظهر بعلامة «بانتظار المراجعة» حتى يراجعها صاحب المشروع.');
      } else {
        if (note) note.textContent = 'لم تصل للمراجعة الآن (يمكن الاتصال وقع). الكلمة محفوظة على جهازك مؤقتًا، ويمكنك المحاولة مرة أخرى.';
        toast('لم تصل للمراجعة الآن (يمكن الاتصال وقع). الكلمة محفوظة على جهازك مؤقتًا.');
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    const drawDrafts = () => {
      const d = store.drafts();
      $('#drafts').innerHTML = d.length
        ? d.map((x) => `<div class="draft-item"><span class="w">${esc(x.word)}</span>
            <span style="min-width:0;flex:1"><span style="display:block;font-size:13px;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(x.meaning)}</span>
            <span class="chip chip-mid" style="margin-top:4px">${esc(x.reviewStatus)}</span></span>
            <a class="btn btn-ghost btn-sm" href="word.html?w=${encodeURIComponent(x.id)}">اعرضها</a></div>`).join('')
        : `<p class="note">لم تُضِف كلمة بعد. أي كلمة تضيفها تُحفظ وتصل إلى المراجعة بعلامة «بانتظار المراجعة» حتى يراجعها صاحب المشروع.</p>`;
    };
    drawDrafts();
  };

  /* ---------- عن المشروع ---------- */
  const renderAbout = () => {
    $('#sources').innerHTML = store.sources.map((s) => `
      <div class="src-item">
        <b>${esc(s.author)} — ${esc(s.title)}</b>
        <span>${esc(s.year)} · ${esc(s.publisher)}</span>
        <p style="font-size:13.5px;margin-top:6px">${esc(s.note)}</p>
        ${s.url ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">افتح المصدر ↗</a>` : ''}
      </div>`).join('');
    $('#srcCount').textContent = arNum(store.sources.length);
  };

  /* ---------- الشهور ---------- */
  const renderMonths = () => {
    $('#months').innerHTML = store.months.map((m) => `
      <div class="month-card">
        <div class="row1"><span class="nm">${esc(m.name)}</span></div>
        <div class="org">${esc(m.origin)}</div>
        <a href="${esc(m.url)}" target="_blank" rel="noopener">المصدر: ${esc(m.locator)}</a>
      </div>`).join('');
    $('#monthCount').textContent = arNum(store.months.length);
  };

  /* ---------- أشهر الكلمات وأصلها ---------- */
  const origCard = (e) => `
    <article class="orig-card">
      <div class="orig-top">
        <span class="orig-word">${esc(e.word)}</span>
        <span class="chip chip-ink">${esc(e.origin)}</span>
      </div>
      <p class="orig-meaning">${esc(e.meaning)}</p>
      <div class="orig-meta">
        ${e.originForm ? `<span class="orig-form" dir="ltr">${esc(e.originForm)}</span>` : ''}
        <span>باداوي وهندس ١٩٨٦${e.page ? ` · ص ${arNum(e.page)}` : ''}</span>
        ${e.confidence ? `<span class="chip ${e.confidence === 'عالية' ? 'chip-ok' : 'chip-mid'}" style="font-size:11px">ثقة ${esc(e.confidence)}</span>` : ''}
      </div>
      ${e.note ? `<div class="${e.disputed ? 'warn-box' : 'note-box'}" style="margin-top:8px">${e.disputed ? '<b>خلاف بين المصادر:</b> ' : ''}${esc(e.note)}</div>` : ''}
    </article>`;

  const renderOrigins = async () => {
    const data = await store.loadEveryday();
    const list = data.entries.slice().sort((a, b) => a.word.localeCompare(b.word, 'ar'));
    let origin = 'الكل';
    let q = '';
    const counts = {};
    list.forEach((e) => { counts[e.origin] = (counts[e.origin] || 0) + 1; });
    const order = ['الكل'].concat(Object.keys(counts).sort((a, b) => counts[b] - counts[a]));
    const paint = () => {
      $('#ofilters').innerHTML = order.map((o) =>
        `<button class="seg" data-origin="${esc(o)}" aria-pressed="${o === origin}">${esc(o)}${o === 'الكل' ? ' ' + arNum(list.length) : ' ' + arNum(counts[o])}</button>`
      ).join('');
      $$('[data-origin]').forEach((b) => b.addEventListener('click', () => { origin = b.dataset.origin; paint(); draw(); }));
    };
    const draw = () => {
      const nq = normalize(q);
      const out = list.filter((e) => (origin === 'الكل' || e.origin === origin)
        && (!nq || normalize(`${e.word} ${e.meaning} ${e.origin} ${e.originForm}`).includes(nq)));
      $('#ocount').textContent = `${arNum(out.length)} كلمة`;
      $('#ohint').textContent = origin === 'الكل'
        ? `${arNum(list.length)} كلمة من ${arNum(Object.keys(counts).length)} أصل، كلها من معجم واحد.`
        : `أصل ${origin}: ${arNum(counts[origin])} كلمة.`;
      $('#ocards').innerHTML = out.length
        ? out.map(origCard).join('')
        : `<div class="empty"><b>لا نتائج</b>جرّب أصلًا آخر أو كلمة أخرى.</div>`;
    };
    $('#q').addEventListener('input', (e) => { q = e.target.value; draw(); });
    $('#searchbar').addEventListener('submit', (e) => { e.preventDefault(); q = $('#q').value; draw(); });
    paint();
    draw();

    const bishai = await store.load('bishai');
    const bishaiCounts = {};
    bishai.entries.forEach((e) => { const o = String(e.origin || '').trim() || 'غير معروف'; bishaiCounts[o] = (bishaiCounts[o] || 0) + 1; });
    const bishaiOrigins = Object.keys(bishaiCounts);
    const bishaiN = bishai.entries.length;
    const totalAll = list.length + bishaiN;
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    const maxN = sorted.length ? sorted[0][1] : 1;
    const bishaiLine = bishaiOrigins.length === 1
      ? `وكلمات بيشاي كلها من أصل واحد هو ${esc(bishaiOrigins[0])}، فيصير ${esc(bishaiOrigins[0])} في الموقع كله ${arNum((counts[bishaiOrigins[0]] || 0) + bishaiCounts[bishaiOrigins[0]])} كلمة.`
      : `وتتوزّع كلمات بيشاي على ${arNum(bishaiOrigins.length)} أصلًا.`;
    if ($('#origDist')) {
      $('#origDist').innerHTML = `
        <h2 class="dist-title">توزيع الأصول في هذا القسم</h2>
        <p class="lead" style="font-size:14px">${arNum(list.length)} كلمة في هذا القسم، موزّعة على ${arNum(sorted.length)} أصلًا، والأرقام نفسها التي في المرشّحات فوق. وفي الموقع كله ${arNum(totalAll)} كلمة لها أصل مكتوب في المصدر: ${arNum(list.length)} هنا + ${arNum(bishaiN)} من طبقة بيشاي الموثقة. ${bishaiLine} وكلمات معاني تيمور ليس لها أصل معروف في المصدر، فلا تُحتسب هنا.</p>
        <div class="dist">${sorted.map(([o, n]) => `
          <div class="dist-row"><span class="dist-name">${esc(o)}</span><span class="dist-bar"><i style="width:${Math.round((n / maxN) * 100)}%"></i></span><span class="dist-n">${arNum(n)}</span></div>`).join('')}</div>`;
    }
    if ($('#origMap')) {
      await loadMap();
      const counts = await govCounts();
      const withWords = MAP.govs.filter((g) => counts[g.name]).length;
      const totalPlaces = Object.values(counts).reduce((a, b) => a + b, 0);
      $('#origMap').innerHTML = `<div class="mapbox">${mapMarkup(counts, null)}</div>
        <p class="hint">${arNum(totalPlaces)} كلمة موزّعة على ${arNum(withWords)} محافظة، كلها من نص المصدر نفسه. <a href="map.html" style="color:var(--accent);font-weight:600">افتح الخريطة كاملة</a></p>`;
      bindMap($('#origMap'), (g) => { location.href = 'map.html?g=' + encodeURIComponent(g); });
    }
  };

  const renderHomeOrigins = async () => {
    const data = await store.loadEveryday();
    const byOrigin = {};
    data.entries.forEach((e) => { if (!byOrigin[e.origin]) byOrigin[e.origin] = e; });
    const picks = ['فرنساوي', 'تركي', 'إيطالي', 'يوناني', 'قبطي', 'فارسي']
      .map((o) => byOrigin[o]).filter(Boolean).slice(0, 3);
    $('#everyday').innerHTML = picks.map(origCard).join('');
  };

  /* ---------- الخريطة ---------- */
  const MAP = { svg: null, govs: [] };
  const loadMap = async () => {
    if (MAP.svg) return MAP;
    const [m, g] = await Promise.all([
      fetch('egy-map.json').then((r) => r.json()),
      fetch('gov.json').then((r) => r.json()),
    ]);
    MAP.svg = m; MAP.govs = g.govs;
    return MAP;
  };
  const placeLabel = (p) => (p && typeof p === 'object' ? (p.label || '') : (p || ''));
  const srcName = (k) => (k === 'taymour' ? 'معجم تيمور الكبير' : k === 'bishai' ? 'بيشاي ١٩٦٤' : k === 'everyday' ? 'باداوي وهندس ١٩٨٦' : '');
  const fileToSrc = (f) => (!f ? 'everyday' : f.indexOf('taymour') === 0 ? 'taymour' : f.indexOf('bishai') === 0 ? 'bishai' : 'everyday');
  const placeSrcLabel = (p) => {
    const name = srcName(fileToSrc(p && p.file)) || 'المصدر';
    return p && p.locator ? name + '، ' + p.locator : name;
  };
  const PLACES = { rows: null };
  const loadPlaces = async () => {
    if (PLACES.rows) return PLACES.rows;
    try { PLACES.rows = (await fetch('places.json').then((r) => r.json())).places || []; }
    catch { PLACES.rows = []; }
    return PLACES.rows;
  };
  const govCounts = async () => {
    const c = {};
    (await loadPlaces()).forEach((r) => { c[r.gov] = (c[r.gov] || 0) + 1; });
    store.drafts().forEach((w) => {
      const p = placeLabel(w.place);
      if (p) c[p] = (c[p] || 0) + 1;
    });
    return c;
  };
  const placeCard = (r) => `
    <article class="place-card">
      <a class="place-word" href="word.html?w=${encodeURIComponent(r.id)}">${esc(r.word)}</a>
      <p class="place-evidence">«${esc(r.evidence)}»</p>
      <div class="place-src">${esc(r.gov)} · ${esc(r.file === 'taymour.json' ? 'تيمور' : r.file === 'bishai.json' ? 'بيشاي ١٩٦٤' : 'باداوي وهندس ١٩٨٦')}${r.locator ? ' · ' + esc(r.locator) : ''}</div>
    </article>`;
  const mapMarkup = (counts, selected) => `
    <svg aria-hidden="true" focusable="false" class="eg-map" viewBox="0 0 ${MAP.svg.w} ${MAP.svg.h}" role="img" aria-label="خريطة مصر">
      <path d="${MAP.svg.path}" class="eg-land"></path>
      ${MAP.govs.map((g) => {
        const n = counts[g.name] || 0;
        const r = n ? Math.min(4 + Math.sqrt(n) * 1.6, 11) : 3;
        return `<g class="gov-dot${selected === g.name ? ' on' : ''}" data-gov="${esc(g.name)}" tabindex="0" role="button" aria-label="${esc(g.name)}: ${n} كلمة">
          <circle cx="${g.x}" cy="${g.y}" r="${r + 10}" class="gov-hit"></circle>
          <circle cx="${g.x}" cy="${g.y}" r="${r}" class="gov-c${n ? ' has' : ''}"></circle>
        </g>`;
      }).join('')}
    </svg>`;

  const bindMap = (root, onPick) => {
    $$('.gov-dot', root).forEach((el) => {
      el.addEventListener('click', () => onPick(el.dataset.gov));
      el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick(el.dataset.gov); } });
    });
  };

  const renderHomeMap = async () => {
    await loadMap();
    const counts = await govCounts();
    const total = Object.values(counts).reduce((a, b) => a + b, 0);
    $('#mapbox').innerHTML = mapMarkup(counts, null);
    $('#mapnote').textContent = total
      ? `${arNum(total)} كلمة مربوطة بمكانها حتى الآن.`
      : 'لا توجد كلمة مربوطة بمكانها بعد. أول ما يسجّل أحد كلمة من بلده، ستظهر نقطة على محافظته.';
    bindMap($('#mapbox'), (g) => { location.href = `map.html?g=${encodeURIComponent(g)}`; });
  };

  const renderSounds = async () => {
    if (!$('#sounds')) return;
    let idx = {};
    try { idx = await fetch('audio/index.json').then((r) => r.json()); } catch { idx = {}; }
    const all = Object.keys(idx);
    const nice = all.filter((id) => id.replace(/^[a-z]+-/, '').length >= 3);
    const pool = nice.length >= 6 ? nice : all;
    const step = Math.max(1, Math.floor(pool.length / 6));
    const ids = pool.filter((_, i) => i % step === 0).slice(0, 6);
    const total = Object.keys(idx).length;
    if (!ids.length) {
      $('#sounds').innerHTML = '<div class="soft-box"><b>لا توجد تسجيلات بعد</b><span>أول تسجيل يظهر هنا.</span><br><a class="btn btn-ghost btn-sm" style="margin-top:8px" href="add.html">سجّل كلمة</a></div>';
      return;
    }
    const head = $('#soundsNote');
    if (head) head.textContent = `${arNum(total)} كلمة لها تسجيل صوتي. هذه التسجيلات مولّدة بصوت آلي، وليست أصوات متحدثين حقيقيين. والكلمات التي لا تسجيل لها تُقرأ بنطق آلي من جهازك عند الضغط على زر السماع.`;
    $('#sounds').innerHTML = ids.map((id) => {
      const word = id.replace(/^[a-z]+-/, '');
      return `<button class="sound-item" type="button" data-snd="${esc(/^https?:/i.test(idx[id]) ? idx[id] : 'audio/' + encodeURIComponent(idx[id]))}" data-word="${esc(id)}">
        <span class="sound-play">${ICON.play}</span>
        <span class="sound-txt"><b>${esc(word)}</b><span>تسجيل آلي</span></span>
      </button>`;
    }).join('');
    $$('[data-snd]', $('#sounds')).forEach((b) => b.addEventListener('click', () => {
      const a = new Audio(b.dataset.snd);
      a.play();
      location.href = `word.html?w=${encodeURIComponent(b.dataset.word)}`;
    }));
  };

  const renderMapPage = async () => {
    await loadMap();
    const rows = await loadPlaces();
    const counts = await govCounts();
    const byGov = {};
    rows.forEach((r) => { (byGov[r.gov] = byGov[r.gov] || []).push(r); });
    let sel = new URLSearchParams(location.search).get('g') || '';
    const draftRows = (gov) => store.drafts()
      .filter((w) => placeLabel(w.place) === gov)
      .map((w) => ({ id: w.id, word: w.word, gov, evidence: w.meaning || '', file: 'draft', locator: '' }));
    const draw = () => {
      $('#mapbox').innerHTML = mapMarkup(counts, sel);
      bindMap($('#mapbox'), (g) => { sel = g; draw(); });
      const withWords = MAP.govs.filter((g) => counts[g.name]).length;
      $('#govTitle').textContent = sel || 'اختر محافظة';
      if (!sel) {
        $('#govCount').textContent = `${arNum(withWords)} محافظة فيها كلمات من المصدر`;
        $('#govWords').innerHTML = `<div class="gov-chips">${[...MAP.govs]
          .sort((a, b) => (counts[b.name] || 0) - (counts[a.name] || 0))
          .map((g) => `<button class="gov-chip${counts[g.name] ? ' has' : ' zero'}" data-gov="${esc(g.name)}" title="${counts[g.name] ? arNum(counts[g.name]) + ' كلمة من المصدر' : 'لا توجد كلمات من المصدر بعد'}">${esc(g.name)}<span>${arNum(counts[g.name] || 0)}</span></button>`)
          .join('')}</div>`;
      } else {
        const list = (byGov[sel] || []).concat(draftRows(sel));
        $('#govCount').textContent = `${arNum(list.length)} كلمة`;
        $('#govWords').innerHTML = list.length
          ? list.map(placeCard).join('')
          : `<div class="empty"><b>لا توجد كلمات من المصدر بعد</b>لا توجد كلمة في المصادر المكتوبة تذكر ${esc(sel)} بالاسم. إن كانت لديك كلمة من هناك، سجّلها بصوتك.</div>
             <a class="btn btn-primary btn-sm" href="add.html">${ICON.mic} أضف كلمة من هنا</a>`;
      }
      $$('.gov-chip', $('#govWords')).forEach((b) => b.addEventListener('click', () => { sel = b.dataset.gov; draw(); }));
      if ($('#mapExtra')) {
        $('#mapExtra').innerHTML = `<p class="hint">النقطة الكبيرة معناها محافظة فيها كلمات من المصدر، والدائرة الصغيرة محافظة لا توجد كلمات بعد. المكان هنا ليس تخمينًا: كل كلمة مربوطة بجملة من كتاب مكتوب فيها اسم المحافظة.</p>
          <p class="hint"><a href="origins.html" style="color:var(--accent);font-weight:600">شوف طبقة الأصول كاملة</a> · <a href="add.html" style="color:var(--accent);font-weight:600">أضف كلمة من محافظتك</a></p>`;
      }
    };
    draw();
  };

  /* ---------- طابور المراجعة (قاعدة البيانات) ---------- */
  const renderReview = () => {
    const DB = window.KalamnaDB;
    const loginBox = $('#loginBox');
    const queue = $('#queue');
    const statusLine = $('#reviewStatus');

    const setMsg = (t, kind) => {
      if (!statusLine) return;
      statusLine.textContent = t || '';
      statusLine.className = 'hint' + (kind === 'bad' ? ' rev-bad' : '');
    };

    const typeOf = (s) => { const m = /^مساهمة:\s*([^—]+)/.exec(s || ''); return m ? m[1].trim() : ''; };
    const citeOf = (s) => { const i = (s || '').indexOf('—'); return i > -1 ? s.slice(i + 1).trim() : ''; };

    const card = (w) => `
      <div class="card card-pad" style="margin-bottom:10px">
        <div class="orig-top"><span class="orig-word">${esc(w.word)}</span>
          <span class="chip chip-mid">بانتظار المراجعة</span></div>
        ${w.meaning ? `<p class="orig-meaning">${esc(w.meaning)}</p>` : ''}
        ${w.example ? `<p class="hint">${esc(w.example)}</p>` : ''}
        ${typeOf(w.source) ? `<p class="hint">نوع المساهمة: ${esc(typeOf(w.source))}</p>` : ''}
        <div class="orig-meta">
          <span>${esc(w.governorate || 'مكان غير محدد')}</span>
          <span>${esc(w.origin || 'أصل غير مذكور')}</span>
          ${citeOf(w.source) ? `<span>${esc(citeOf(w.source))}</span>` : (w.source ? `<span>${esc(w.source)}</span>` : '')}
        </div>
        <div class="cta-row" style="margin-top:10px">
          <button class="btn btn-primary btn-sm" data-ok="${w.id}">اقبل</button>
          <button class="btn btn-ghost btn-sm" data-no="${w.id}">ارفض</button>
        </div>
      </div>`;

    const act = async (id, status, btn) => {
      if (btn) { btn.disabled = true; btn.textContent = 'جارٍ…'; }
      try { await DB.setStatus(id, status); setMsg(status === 'approved' ? 'تم القبول، وستظهر الكلمة في المعجم.' : 'تم الرفض.'); }
      catch (e) { setMsg('تعذّر تحديث الحالة. حاول مرة أخرى.', 'bad'); }
      draw();
    };

    const draw = async () => {
      if (!DB) { setMsg('تعذّر تحميل وحدة قاعدة البيانات.', 'bad'); return; }
      const sess = DB.session && DB.session();
      if (loginBox) loginBox.style.display = sess ? 'none' : '';
      if (!sess) {
        queue.innerHTML = '<div class="empty"><b>يلزم تسجيل الدخول</b>سجّل الدخول بحساب صاحب المشروع لعرض المداخل التي تنتظر المراجعة.</div>';
        return;
      }
      queue.innerHTML = '<div class="empty">جارٍ تحميل الطابور…</div>';
      try {
        const rows = await DB.pending(100);
        setMsg(rows.length ? `${arNum(rows.length)} مدخلًا في انتظار المراجعة.` : 'لا توجد مداخل في انتظار المراجعة.');
        queue.innerHTML = rows.length ? rows.map(card).join('')
          : '<div class="empty"><b>الطابور فارغ</b>لا توجد مداخل تنتظر المراجعة.</div>';
        $$('[data-ok]', queue).forEach((b) => b.addEventListener('click', () => act(b.dataset.ok, 'approved', b)));
        $$('[data-no]', queue).forEach((b) => b.addEventListener('click', () => act(b.dataset.no, 'rejected', b)));
      } catch (e) {
        setMsg('تعذّر تحميل الطابور. تحقّق من الاتصال وحاول مرة أخرى.', 'bad');
        queue.innerHTML = '<div class="empty"><b>لم يصل الطابور</b>حدث خطأ أثناء القراءة من قاعدة البيانات.<br><br><button class="btn btn-ghost btn-sm" id="retry">حاول مرة أخرى</button></div>';
        const r = $('#retry'); if (r) r.addEventListener('click', draw);
      }
    };

    if (loginBox) {
      const form = $('#loginForm');
      if (form) form.addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const email = ($('#loginEmail') || {}).value || '';
        const pass = ($('#loginPass') || {}).value || '';
        setMsg('جارٍ تسجيل الدخول…');
        try { await DB.signIn(email.trim(), pass); setMsg(''); draw(); }
        catch (e) { setMsg('تعذّر تسجيل الدخول: تأكد من البريد وكلمة المرور.', 'bad'); }
      });
      const out = $('#signOut');
      if (out) out.addEventListener('click', () => { DB.signOut(); setMsg(''); draw(); });
    }

    draw();
  };

  /* ---------- الإقلاع ---------- */
  const boot = async () => {
    initTheme();
    watchReveal();
    $$('[data-icon]').forEach((el) => { el.innerHTML = ICON[el.dataset.icon] || ''; });
    const page = document.body.dataset.page;
    try { await loadCommon(); } catch {
      const host = document.querySelector('main');
      if (host) host.innerHTML = '<div class="load-error"><b>تعذّر تحميل بيانات الموقع</b><span>قد يكون الاتصال ضعيفًا أو انقطع. أعد المحاولة.</span><br><br><button class="btn btn-primary btn-sm" id="retryBoot" type="button">حاول مرة أخرى</button></div>';
      const r = document.getElementById('retryBoot');
      if (r) r.addEventListener('click', () => location.reload());
      return;
    }
    if (page === 'home') await renderHome();
    mountHomeSearch();
    if (page === 'lexicon') await renderLexicon();
    if (page === 'word') await renderWord();
    if (page === 'add') await renderAdd();
    if (page === 'about') renderAbout();
    if (page === 'months') renderMonths();
    if (page === 'origins') await renderOrigins();
    if (page === 'map') await renderMapPage();
    if (page === 'review') renderReview();
    if (new URLSearchParams(location.search).has('measure')) {
      setTimeout(() => { document.title = 'H' + document.documentElement.scrollHeight; }, 700);
    }
  };
  document.addEventListener('DOMContentLoaded', boot);
})();
