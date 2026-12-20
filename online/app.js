/* GLO online — start-up: load the studio's prices, borders and templates, then draw the page. */
(function () {
  'use strict';
  const URL0 = 'https://ajwmbvwpyaojattengty.supabase.co';
  const KEY = 'sb_publishable_Xh-OR3qS7L5ebuQOkIDHVw_vcOD1E3g'; // public key, safe in the page
  const sb = window.supabase.createClient(URL0, KEY, { auth: { persistSession: false, autoRefreshToken: false } });
  const GLO = window.GLO = window.GLO || {};
  GLO.info = {};
  GLO.rpc = async (fn, args) => { const { data, error } = await sb.rpc(fn, args); if (error) throw error; return data; };
  GLO.upload = async (path, file) => {
    for (let a = 0; a < 3; a++) {
      const { error } = await sb.storage.from('web-orders').upload(path, file, { contentType: file.type || 'image/jpeg', upsert: false, cacheControl: '3600' });
      if (!error || /exists|duplicate/i.test(error.message || '')) return;
      if (a === 2) throw error;
      await new Promise(r => setTimeout(r, 1500 * (a + 1)));
    }
  };
  // Saved on this phone: the basket, the photos in it and the work in progress (IndexedDB),
  // plus small things like the customer's name and their order numbers (localStorage).
  GLO.store = (() => {
    let dbp = null;
    const db = () => dbp || (dbp = new Promise((res, rej) => {
      if (!window.indexedDB) return rej(new Error('no idb'));
      const r = indexedDB.open('glo-online', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('kv');
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    }));
    const tx = (mode, fn) => db().then(d => new Promise((res, rej) => { const t = d.transaction('kv', mode); const q = fn(t.objectStore('kv')); t.oncomplete = () => res(q && q.result); t.onerror = () => rej(t.error); }));
    return {
      get: k => tx('readonly', st => st.get(k)).catch(() => null),
      put: (k, v) => tx('readwrite', st => st.put(v, k)).catch(e => console.warn('save', e)),
      del: k => tx('readwrite', st => st.delete(k)).catch(() => {}),
      ls: (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem('glo.' + k) || 'null'); localStorage.setItem('glo.' + k, JSON.stringify(v)); } catch (e) { return null; } }
    };
  })();
  GLO.remember = (rec) => { const L = GLO.store.ls('orders') || []; L.unshift(Object.assign({ ts: Date.now() }, rec)); GLO.store.ls('orders', L.slice(0, 30)); };
  async function start() {
    const [info, borders] = await Promise.all([
      GLO.rpc('glo_public_info', {}).catch(e => { console.warn('info', e); return {}; }),
      fetch('borders/list.json').then(r => r.json()).catch(() => []),
      DC.define('Art', window.GLOArt, 'tpl/Art.html?v=2'),
      DC.define('Builder', window.GLOBuilder, 'tpl/Builder.html?v=2'),
      DC.define('Main', window.GLOMain, 'tpl/Main.html?v=2')
    ]);
    GLO.info = info || {};
    GLO.borders = borders;
    const app = document.getElementById('app');
    app.innerHTML = ''; app.removeAttribute('aria-busy');
    DC.mount('Main', app, {});
    // borders that are out of stock today (set in the Glo Studio app)
    fetch(URL0 + '/storage/v1/object/public/gallery/site/borders-out.json?t=' + Math.floor(Date.now() / 60000))
      .then(r => r.ok ? r.json() : null).then(d => { if (d && Array.isArray(d.out)) { GLO.bordersOut = d.out; GLO.builder && GLO.builder.update(); } }).catch(() => {});
  }
  start().catch(e => { console.error(e); document.getElementById('app').innerHTML = '<p class="loading">Sorry, the page did not load. Please refresh, or WhatsApp us on 077 696 0118.</p>'; });
})();
