/* كلامنا — الاتصال بقاعدة البيانات مع رجوع آمن لملفات JSON */
(() => {
  'use strict';
  const URL = 'https://rrmgwokgjtxdtymdxjas.supabase.co';
  const KEY = 'sb_publishable_yS1Ffi-rX9rLwBCv8hEsAg_WiDlJlp9';
  const TIMEOUT = 6000;

  async function req(path, opts) {
    opts = opts || {};
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), TIMEOUT);
    try {
      const res = await fetch(URL + '/rest/v1/' + path, {
        method: opts.method || 'GET',
        signal: ctrl.signal,
        headers: Object.assign({
          apikey: KEY,
          Authorization: 'Bearer ' + KEY,
          'Content-Type': 'application/json'
        }, opts.headers || {}),
        body: opts.body
      });
      if (!res.ok) {
        const txt = await res.text().catch(() => '');
        throw new Error('HTTP ' + res.status + ' ' + txt.slice(0, 120));
      }
      return res;
    } finally {
      clearTimeout(timer);
    }
  }

  const DB = {
    url: URL,
    /* الكلمات الموافق عليها بس (سياسة RLS على القاعدة تمنع غير كده) */
    async approved(limit) {
      const res = await req('words?status=eq.approved&select=*&order=created_at.desc&limit=' + (limit || 200));
      return res.json();
    },
    /* إضافة كلمة من زائر: دايماً pending، ومفيش أي وعد بالموافقة */
    async addWord(w) {
      await req('words', {
        method: 'POST',
        headers: { Prefer: 'return=minimal' },
        body: JSON.stringify({
          word: String(w.word || '').slice(0, 80),
          pron: w.pron || null,
          meaning: w.meaning || null,
          example: w.example || null,
          governorate: w.governorate || null,
          origin: w.origin || null,
          confidence: w.confidence || null,
          source: w.source || null,
          status: 'pending'
        })
      });
      return true;
    },
    async addRecording(r) {
      await req('recordings', {
        method: 'POST',
        headers: { Prefer: 'return=minimal' },
        body: JSON.stringify({
          word_id: r.wordId || null,
          word: r.word || null,
          audio_url: r.audioUrl || null,
          status: 'pending'
        })
      });
      return true;
    }
  };

  window.KalamnaDB = DB;
})();
