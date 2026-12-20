/* GLO online, phone layout of the home page: the fixed top bar and the Frame / Print / Design / Gift row.
   The builder itself lives in m/ on phones. The desktop layout is not touched. */
(function () {
  'use strict';
  var mq = window.matchMedia('(max-width: 720px)');
  window.GLO_PHONE = function () { return mq.matches; };
  var I = {
    home: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/></svg>',
    search: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
    book: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
    bag: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 8h14l-1.2 11H6.2z"/><path d="M9 8a3 3 0 0 1 6 0"/></svg>'
  };
  function count() { try { return Number(localStorage.getItem('glo.m.count') || 0); } catch (e) { return 0; } }
  function build() {
    if (document.getElementById('phead')) return;
    var h = document.createElement('div');
    h.id = 'phead'; h.className = 'phead';
    var n = count();
    h.innerHTML =
      '<div class="ph-top">' +
        '<a class="ph-logo" href="#about" aria-label="GLO Digital, about us"><img src="img/glo-wordmark.png" alt="GLO Digital"></a>' +
        '<div class="ph-icons">' +
          '<a class="ph-ic sm" href="#" data-ph="home" aria-label="Home">' + I.home + '</a>' +
          '<button class="ph-ic" type="button" data-ph="search" aria-label="Search" aria-expanded="false">' + I.search + '</button>' +
          '<a class="ph-ic ph-book" href="#book" aria-label="Book a sitting">' + I.book + 'Book</a>' +
          '<a class="ph-ic" href="m/#basket" aria-label="Basket">' + (n ? '<span class="ph-n">' + n + '</span>' : '') + I.bag + '</a>' +
          '<a class="ph-ic sm" href="#help" aria-label="Help">?</a>' +
        '</div>' +
      '</div>' +
      '<nav class="ph-tabs" aria-label="Shop"><a href="m/#frame">Frame</a><a href="m/#print">Print</a><a href="m/#design">Design</a><a href="m/#gift">Gift</a></nav>';
    document.body.insertBefore(h, document.body.firstChild);
    h.addEventListener('click', function (e) {
      var t = e.target.closest('[data-ph]'); if (!t) return;
      e.preventDefault();
      if (t.dataset.ph === 'home') { document.body.classList.remove('psearch'); window.scrollTo({ top: 0, behavior: 'smooth' }); }
      if (t.dataset.ph === 'search') {
        var on = document.body.classList.toggle('psearch'); t.setAttribute('aria-expanded', on);
        if (on) { var q = document.querySelector('.hdr-search input'); if (q) setTimeout(function () { q.focus(); }, 50); }
      }
    });
  }
  function apply() { document.documentElement.classList.toggle('is-phone', mq.matches); if (mq.matches) build(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply); else apply();
  if (mq.addEventListener) mq.addEventListener('change', apply);
  window.addEventListener('pageshow', function () { var b = document.querySelector('.phead a[href="m/#basket"]'); if (b) { var n = count(), s = b.querySelector('.ph-n'); if (n && !s) { s = document.createElement('span'); s.className = 'ph-n'; b.insertBefore(s, b.firstChild); } if (s) { if (n) s.textContent = n; else s.remove(); } } });
  if (location.hash === '#search') setTimeout(function () { var b = document.querySelector('[data-ph=search]'); if (b) b.click(); }, 600);
})();
