/* كلامنا — منطق الموقع */
(() => {
  'use strict';

  /* ---------- أدوات ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const DRAFT_KEY = 'kalamna:drafts';
  const VOTE_KEY = 'kalamna:votes';
  const THEME_KEY = 'kalamna:theme';

  const normalize = (s = '') => s
    .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/[^\p{L}\p{N} ]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const arNum = (n) => Number(n).toLocaleString('ar-EG');
  const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  const arDate = (iso) => {
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return esc(iso || '');
    const [y, m, d] = iso.split('-').map(Number);
    return `${arNum(d)} ${MONTHS[m - 1]} ${arNum(y)}`;
  };
  const esc = (s = '') => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const ICON = {
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M20 14.5A8.5 8.5 0 019.5 4a8.5 8.5 0 1010.5 10.5z"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 6l-6 6 6 6"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 6l6 6-6 6"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a1 1 0 001.5.9l10-6.5a1 1 0 000-1.7l-10-6.5A1 1 0 008 5.5z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="7" y="5" width="4" height="14" rx="1"/><rect x="13" y="5" width="4" height="14" rx="1"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10.5L12 4l8 6.5V20a1 1 0 01-1 1h-4v-6H9v6H5a1 1 0 01-1-1z"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6.6C10.5 5.2 8.6 4.5 6 4.5H3v13h3c2.6 0 4.5.7 6 2 1.5-1.3 3.4-2 6-2h3v-13h-3c-2.6 0-4.5.7-6 2z"/><path d="M12 6.6v12.9"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M8 3v4M16 3v4M3.5 10h17"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 8.2v.1"/></svg>',
    mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0013 0M12 18v3"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4M8 8l4-4 4 4"/><path d="M5 14v5a1 1 0 001 1h12a1 1 0 001-1v-5"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7"/></svg>',
    map: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4L3 6.5v13L9 17l6 2.5 6-2.5v-13L15 6.5z"/><path d="M9 4v13M15 6.5v13"/></svg>',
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
    if (forced === 'dark' || forced === 'light') { applyTheme(forced); }
    const saved = forced === 'dark' || forced === 'light' ? forced : localStorage.getItem(THEME_KEY);
    const sys = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    if (forced !== 'dark' && forced !== 'light') applyTheme(saved || sys);
    $$('[data-theme-toggle]').forEach((b) =>
      b.addEventListener('click', () => {
        const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
        localStorage.setItem(THEME_KEY, next);
        applyTheme(next);
      }));
  };

  /* ---------- تنبيه صغير ---------- */
  let toastTimer;
  const toast = (msg) => {
    let el = $('.toast');
    if (!el) { el = document.createElement('div'); el.className = 'toast'; document.body.appendChild(el); }
    el.textContent = msg;
    requestAnimationFrame(() => el.classList.add('on'));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('on'), 2400);
  };

  /* ---------- البيانات ---------- */
  const store = {
    words: [], sources: [], map: null, months: [],
    byId(id) { return this.words.find((w) => w.id === id); },
    source(id) { return this.sources.find((s) => s.id === id); },
    drafts() { try { return JSON.parse(localStorage.getItem(DRAFT_KEY) || '[]'); } catch { return []; } },
    setDrafts(d) { localStorage.setItem(DRAFT_KEY, JSON.stringify(d)); },
    all() { return [...this.drafts(), ...this.words]; },
  };

  const load = async () => {
    const get = (u) => fetch(u).then((r) => { if (!r.ok) throw new Error(u); return r.json(); });
    const [w, s, m, mo] = await Promise.all([
      get('words.json'), get('sources.json'), get('map.json'), get('months.json'),
    ]);
    store.words = w.words;
    store.sources = s.sources;
    store.map = m;
    store.months = mo.months;
  };

  /* ---------- عناصر مشتركة ---------- */
  const confClass = (c) => (c === 'مؤكد' ? 'chip-ok' : c === 'مرجّح' ? 'chip-mid' : (c === 'عليه خلاف' || c === 'محل خلاف') ? 'chip-bad' : 'chip');
  const confChip = (c) => `<span class="chip ${confClass(c)}">${esc(c)}</span>`;

  const wordRow = (w) => `
    <a class="word-item" href="word.html?w=${encodeURIComponent(w.id)}">
      <span class="w">${esc(w.word)}</span>
      <span style="flex:1 1 auto;min-width:0">
        <span class="m" style="display:block">${esc(w.meaning)}</span>
        <span class="meta">
          <span class="chip">${esc(w.place.label || 'مصر')}</span>
          ${confChip(w.confidence)}
        </span>
      </span>
      <span class="go">${ICON.arrow}</span>
    </a>`;

  const votes = () => { try { return JSON.parse(localStorage.getItem(VOTE_KEY) || '{}'); } catch { return {}; } };

  /* ---------- الرئيسية ---------- */
  const renderHome = () => {
    const all = store.all().filter((w) => w.reviewStatus !== 'مرفوض');
    const dayIndex = Math.floor(Date.now() / 864e5) % store.words.length;
    const wotd = store.words[dayIndex];
    $('#wotd').innerHTML = `
      <div class="card wotd">
        <div class="wotd-top"><span>كلمة اليوم</span><span>${esc(wotd.place.label || 'مصر')}</span></div>
        <div class="wotd-body">
          <div class="wotd-word">${esc(wotd.word)}</div>
          <p class="wotd-meaning">${esc(wotd.meaning)}</p>
          <div class="chips" style="margin-top:10px">
            <span class="chip chip-ink">${esc(wotd.origin)}</span>
            ${confChip(wotd.confidence)}
          </div>
          <div class="wotd-foot">
            <a class="btn btn-primary btn-sm" href="word.html?w=${encodeURIComponent(wotd.id)}">افتح الكلمة ${ICON.arrow}</a>
            <a class="btn btn-ghost btn-sm" href="add.html?w=${encodeURIComponent(wotd.id)}">سجّل صوتك</a>
          </div>
        </div>
      </div>`;

    const picks = [3, 27, 51, 75, 99].map((i) => store.words[i % store.words.length]).filter(Boolean);
    $('#latest').innerHTML = picks.map(wordRow).join('');
    $('#stats').innerHTML = `
      <div class="stat"><b>${arNum(all.length)}</b><span>كلمة موثّقة</span></div>
      <div class="stat"><b>${arNum(store.sources.length)}</b><span>مصدر معتمد</span></div>
      <div class="stat"><b>${arNum(store.words.filter((w) => w.confidence === 'محل خلاف').length)}</b><span>كلمة محل خلاف</span></div>`;

    const pts = store.map.points || {};
    const legend = $('#mapLegend');
    if (legend && !Object.keys(pts).length) legend.innerHTML = '<span>لسه مفيش أماكن محددة في المصادر. المكان بيتحدد لما حد يسجّل كلمة من مكانه.</span>';
    const dots = Object.entries(pts).map(([id, p]) =>
      `<a href="word.html?w=${encodeURIComponent(id)}"><circle cx="${p[0]}" cy="${p[1]}" r="4.6" fill="var(--accent)" stroke="var(--bg)" stroke-width="2"/></a>`).join('');
    $('#mapbox').innerHTML = `
      <div class="map-wrap">
        <div class="map-dots" role="img" aria-label="خريطة مصر وفيها الأماكن المذكورة في المصادر"></div>
        <svg class="map-pins" viewBox="0 0 ${store.map.w} ${store.map.h}" aria-hidden="true">${dots}</svg>
      </div>`;

    $('#searchbar').addEventListener('submit', (e) => {
      e.preventDefault();
      const q = $('#q').value.trim();
      location.href = q ? `lexicon.html?q=${encodeURIComponent(q)}` : 'lexicon.html';
    });
  };

  /* ---------- المعجم ---------- */
  const renderLexicon = () => {
    const params = new URLSearchParams(location.search);
    let q = params.get('q') || '';
    let origin = 'الكل';
    let conf = 'الكل';
    let placesOnly = params.get('place') === '1';
    $('#q').value = q;

    const draw = () => {
      const nq = normalize(q);
      let list = store.all().filter((w) => w.reviewStatus !== 'مرفوض');
      if (nq) list = list.filter((w) => normalize(`${w.word} ${w.pronunciation} ${w.meaning} ${w.example} ${w.place.label}`).includes(nq));
      if (origin !== 'الكل') list = list.filter((w) => w.origin === origin);
      if (conf !== 'الكل') list = list.filter((w) => w.confidence === conf);
      if (placesOnly) list = list.filter((w) => w.place.lat);

      $('#count').textContent = `${arNum(list.length)} كلمة`;
      $('#results').innerHTML = list.length
        ? list.map(wordRow).join('')
        : `<div class="empty"><b>مفيش نتائج</b>جرّب كلمة تانية، أو أضف الكلمة دي بنفسك.</div>`;
      $('#addMissing').style.display = list.length ? 'none' : 'inline-flex';
    };

    $('#searchbar').addEventListener('submit', (e) => { e.preventDefault(); q = $('#q').value; draw(); });
    $('#q').addEventListener('input', (e) => { q = e.target.value; draw(); });
    $$('[data-origin]').forEach((b) => b.addEventListener('click', () => {
      origin = b.dataset.origin;
      $$('[data-origin]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      draw();
    }));
    $$('[data-conf]').forEach((b) => b.addEventListener('click', () => {
      conf = b.dataset.conf;
      $$('[data-conf]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      draw();
    }));
    const onlyBtn = $('#onlyPlaces');
    if (onlyBtn && !store.words.some((w) => w.place.lat)) onlyBtn.style.display = 'none';
    if (onlyBtn) onlyBtn.addEventListener('click', () => {
      placesOnly = !placesOnly;
      onlyBtn.setAttribute('aria-pressed', String(placesOnly));
      draw();
    });
    if (placesOnly && onlyBtn) onlyBtn.setAttribute('aria-pressed', 'true');
    draw();
  };

  /* ---------- صفحة الكلمة ---------- */
  const renderWord = () => {
    const id = new URLSearchParams(location.search).get('w');
    const w = store.all().find((x) => x.id === id);
    if (!w) {
      $('#word').innerHTML = `<div class="empty"><b>الكلمة مش موجودة</b>يمكن الرابط قديم أو الكلمة اتشالت.<br><br><a class="btn btn-ghost btn-sm" href="lexicon.html">ارجع للمعجم</a></div>`;
      return;
    }
    document.title = `${w.word} — كلامنا`;
    const src = store.source(w.source.id) || {};
    const myVote = votes()[w.id] || null;
    const heard = (w.votes?.heard || 0) + (myVote === 'heard' ? 1 : 0);
    const notHeard = (w.votes?.notHeard || 0) + (myVote === 'notHeard' ? 1 : 0);
    const hasAudio = Boolean(w.audio?.file);
    const same = store.words.filter((x) => x.id !== w.id && (x.origin === w.origin || x.place.label === w.place.label)).slice(0, 4);

    $('#word').innerHTML = `
      <div class="word-head">
        <span class="eyebrow">${esc(w.place.label || 'مصر')}</span>
        <h1 class="word-big">${esc(w.word)}</h1>
        <div class="word-pron">${esc(w.pronunciation)}</div>

        <div class="chips" style="margin-top:12px">
          <span class="chip chip-ink">${esc(w.origin)}</span>
          ${confChip(w.confidence)}
          <span class="chip">${w.reviewStatus}</span>
        </div>
      </div>

      <div class="audio-panel">
        <button class="play" id="playBtn" ${hasAudio ? '' : 'disabled'} aria-label="تشغيل التسجيل">${ICON.play}</button>
        <div class="info">
          <b>${hasAudio ? 'تسجيل من أهل الكلمة' : 'لسه مفيش تسجيل للكلمة دي'}</b>
          <span>${hasAudio ? `${esc(w.audio.speaker || '')} · ${esc(w.audio.duration || '')}` : 'التسجيلات بتيجي من ناس بتتكلم الكلمة دي في مكانها'}</span>
          <div class="wave">${Array.from({ length: 42 }, (_, i) => `<i style="height:${6 + ((i * 37) % 18)}px"></i>`).join('')}</div>
        </div>
      </div>
      <div class="cta-row" style="margin-top:10px">
        <a class="btn btn-primary btn-sm" href="add.html?w=${encodeURIComponent(w.id)}">${ICON.mic} سجّل صوتك للكلمة دي</a>
        <button class="btn btn-ghost btn-sm" id="shareBtn">${ICON.share} شارك الكلمة</button>
      </div>

      ${w.coptic ? `<div class="field"><h3>بالقبطية</h3><p class="coptic">${esc(w.coptic)}</p></div>` : ''}
      <div class="field"><h3>المعنى</h3><p>${esc(w.meaning)}</p></div>
      <div class="field"><h3>كما تُقال</h3>
        ${w.example
          ? `<p class="quote">«${esc(w.example)}»</p>`
          : `<div class="soft-box"><b>لسه مفيش جملة مسجّلة للكلمة دي</b><span>الجملة بتيجي من حد بيقولها في مكانه، مش من كتاب.</span><br><a class="btn btn-ghost btn-sm" style="margin-top:8px" href="add.html?w=${encodeURIComponent(w.id)}">${ICON.plus} أضف جملة</a></div>`}
      </div>
      <div class="field">
        <h3>الأصل</h3>
        <p>${esc(w.originDetail || w.origin)} · <span style="color:var(--muted)">درجة الثقة: ${esc(w.confidence)}</span></p>
        ${w.note ? `<div class="note-box" style="margin-top:8px">${esc(w.note)}</div>` : ''}
        <div class="src-box" style="margin-top:8px">
          المصدر: <b>${esc(src.author || '')}</b>، ${esc(src.title || '')}، ${esc(src.year || '')} — ${esc(w.source.locator)}
          ${src.url ? `<br><a href="${esc(src.url)}" target="_blank" rel="noopener">افتح المصدر</a>` : ''}
        </div>
        ${(w.disagreements || []).map((d) => {
          const ds = store.source(d.sourceId) || {};
          return `<div class="warn-box" style="margin-top:8px"><b>خلاف:</b> ${esc(d.note)}${ds.author ? `<br><span style="color:var(--muted);font-size:13px">— ${esc(ds.author)}</span>` : ''}</div>`;
        }).join('')}
      </div>

      <div class="field">
        <h3>سمعتها قبل كده؟</h3>
        <p style="font-size:14px;color:var(--muted)">تصويتك مش مصدر، لكنه بيورّينا الكلمة حيّة ولا لأ.</p>
        <div class="vote" style="margin-top:10px">
          <button id="vHeard" aria-pressed="${myVote === 'heard'}">${ICON.check} سمعتها <span class="n">${arNum(heard)}</span></button>
          <button id="vNot" aria-pressed="${myVote === 'notHeard'}">لأ، أول مرة <span class="n">${arNum(notHeard)}</span></button>
        </div>
      </div>

      <div class="field">
        <h3>المكان</h3>
        <p>${esc(w.place.label || 'مصر')}${w.place.lat ? ' — المكان ده مذكور بالنص في المصدر.' : ' — المصدر مبيذكرش مكانًا محددًا للكلمة دي.'}</p>
      </div>

      ${same.length ? `<hr class="hr"><div class="section-head"><h2 style="font-size:20px">كلمات قريبة</h2></div><div class="word-list">${same.map(wordRow).join('')}</div>` : ''}
      <p style="font-size:12.5px;color:var(--muted);margin-top:22px">أُضيفت ${arDate(w.addedAt)} · المساهم: ${esc(w.contributor)} · حالة المراجعة: ${esc(w.reviewStatus)}</p>`;

    if (hasAudio) {
      const audio = new Audio(w.audio.file);
      const btn = $('#playBtn');
      btn.addEventListener('click', () => {
        if (audio.paused) { audio.play(); btn.innerHTML = ICON.pause; } else { audio.pause(); btn.innerHTML = ICON.play; }
      });
      audio.addEventListener('ended', () => { btn.innerHTML = ICON.play; });
    }
    $('#shareBtn').addEventListener('click', async () => {
      const url = location.href;
      if (navigator.share) { try { await navigator.share({ title: w.word, url }); return; } catch {} }
      try { await navigator.clipboard.writeText(url); toast('اتنسخ لينك الكلمة'); }
      catch { toast('اللينك: ' + url); }
    });
    const setVote = (v) => {
      const all = votes();
      if (all[w.id] === v) delete all[w.id]; else all[w.id] = v;
      localStorage.setItem(VOTE_KEY, JSON.stringify(all));
      renderWord();
      toast('اتسجل تصويتك');
    };
    $('#vHeard').addEventListener('click', () => setVote('heard'));
    $('#vNot').addEventListener('click', () => setVote('notHeard'));
  };

  /* ---------- أضف كلمة ---------- */
  const renderAdd = () => {
    const params = new URLSearchParams(location.search);
    const pre = params.get('w') ? store.byId(params.get('w')) : null;
    if (pre) $('#fWord').value = pre.word;

    let recorder = null, chunks = [], audioData = null, seconds = 0, timer = null;

    const paint = () => { $('#timer').textContent = `٠:${String(seconds).padStart(2, '0')}`; };
    paint();

    $('#recBtn').addEventListener('click', async () => {
      if (recorder && recorder.state === 'recording') { recorder.stop(); return; }
      if (!navigator.mediaDevices?.getUserMedia) { toast('المتصفح ده مش بيدعم التسجيل'); return; }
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
            $('#preview').src = audioData;
            $('#preview').style.display = 'block';
          };
          fr.readAsDataURL(blob);
          $('#recState').textContent = `اتسجل ${seconds} ثانية`;
          $('#recBtn').textContent = 'سجّل تاني';
          $('#recDot').classList.remove('live');
          stream.getTracks().forEach((t) => t.stop());
        };
        seconds = 0; paint();
        $('#recDot').classList.add('live');
        $('#recState').textContent = 'بيتسجل…';
        $('#recBtn').textContent = 'وقّف التسجيل';
        timer = setInterval(() => { seconds = Math.min(seconds + 1, 30); paint(); if (seconds >= 30) recorder.stop(); }, 1000);
        recorder.start();
      } catch { toast('محتاج إذن الميكروفون من المتصفح'); }
    });

    $('#addForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(e.target).entries());
      const required = ['word', 'meaning', 'example', 'origin', 'confidence', 'sourceBook', 'sourceLocator', 'place'];
      const missing = required.filter((k) => !String(data[k] || '').trim());
      if (missing.length) { toast('كمّل الحقول المطلوبة'); return; }
      const id = 'd-' + Date.now().toString(36);
      const draft = {
        id,
        word: data.word.trim(),
        pronunciation: (data.pronunciation || data.word).trim(),
        meaning: data.meaning.trim(),
        example: data.example.trim(),
        place: { label: data.place.trim(), governorate: '', town: '', lat: null, lng: null },
        origin: data.origin,
        confidence: data.confidence,
        source: { id: 'custom', locator: `${data.sourceBook.trim()} — ${data.sourceLocator.trim()}` },
        disagreements: [],
        audio: { file: audioData || null, duration: audioData ? `${seconds} ثانية` : null, speaker: data.speaker || null, speakerYear: null, recordedAt: new Date().toISOString().slice(0, 10) },
        transcript: null,
        contributor: data.contributor || 'مساهم',
        addedAt: new Date().toISOString().slice(0, 10),
        reviewStatus: 'بانتظار المراجعة',
        votes: { heard: 0, notHeard: 0 },
      };
      const d = store.drafts();
      d.unshift(draft);
      store.setDrafts(d);
      e.target.reset();
      audioData = null;
      $('#preview').style.display = 'none';
      $('#recState').textContent = 'مفيش تسجيل';
      $('#recBtn').textContent = 'ابدأ التسجيل';
      drawDrafts();
      toast('اتحفظت كمسودة، وهتظهر في المعجم بعلامة «بانتظار المراجعة»');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    const drawDrafts = () => {
      const d = store.drafts();
      $('#drafts').innerHTML = d.length
        ? d.map((x) => `<div class="draft-item"><span class="w">${esc(x.word)}</span>
            <span style="min-width:0;flex:1"><span style="display:block;font-size:13px;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(x.meaning)}</span>
            <span class="chip chip-mid" style="margin-top:4px">${esc(x.reviewStatus)}</span></span>
            <a class="btn btn-ghost btn-sm" href="word.html?w=${encodeURIComponent(x.id)}">اعرضها</a></div>`).join('')
        : `<p class="note">لسه مضفتش كلمة. أي كلمة بتضيفها بتتحفظ على جهازك وبتظهر بعلامة «بانتظار المراجعة» لحد ما مراجع بشري يشوفها.</p>`;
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
    $('#wordCount').textContent = arNum(store.words.length);
  };

  /* ---------- الشهور القبطية ---------- */
  const renderMonths = () => {
    $('#months').innerHTML = store.months.map((m) => `
      <div class="month-card">
        <div class="row1"><span class="nm">${esc(m.name)}</span><span class="cop">${esc(m.coptic)}</span></div>
        <div class="org">${esc(m.origin)}</div>
        <a href="${esc(m.url)}" target="_blank" rel="noopener">المصدر: ${esc(m.locator)}</a>
      </div>`).join('');
    $('#monthCount').textContent = arNum(store.months.length);
  };

  /* ---------- الإقلاع ---------- */
  const boot = async () => {
    initTheme();
    $$('[data-icon]').forEach((el) => { el.innerHTML = ICON[el.dataset.icon] || ''; });
    const page = document.body.dataset.page;
    try { await load(); }
    catch { toast('تعذّر تحميل البيانات'); return; }
    if (page === 'home') renderHome();
    if (page === 'lexicon') renderLexicon();
    if (page === 'word') renderWord();
    if (page === 'add') renderAdd();
    if (page === 'about') renderAbout();
    if (page === 'months') renderMonths();
    if (new URLSearchParams(location.search).has('measure')) {
      setTimeout(() => { document.title = 'H' + document.documentElement.scrollHeight; }, 500);
    }
  };
  document.addEventListener('DOMContentLoaded', boot);
})();
