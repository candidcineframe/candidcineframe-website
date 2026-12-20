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
  async function start() {
    const [info, borders] = await Promise.all([
      GLO.rpc('glo_public_info', {}).catch(e => { console.warn('info', e); return {}; }),
      fetch('borders/list.json').then(r => r.json()).catch(() => []),
      DC.define('Art', window.GLOArt, 'tpl/Art.html?v=1'),
      DC.define('Builder', window.GLOBuilder, 'tpl/Builder.html?v=1'),
      DC.define('Main', window.GLOMain, 'tpl/Main.html?v=1')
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
