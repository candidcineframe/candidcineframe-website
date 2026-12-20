/* GLO online — home page logic (from Main.dc.html, wired to the studio's data). */
(function () {
  'use strict';
  const WA = '94776960118';
  const fmtTime = m => { const h = Math.floor(m / 60), mm = m % 60; return (h > 12 ? h - 12 : h) + '.' + String(mm).padStart(2, '0') + (h >= 12 ? ' pm' : ' am'); };
  const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const key = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  // Colombo time, whatever the visitor's clock zone is
  const colomboNow = () => { const n = new Date(); return new Date(n.getTime() + (n.getTimezoneOffset() + 330) * 60000); };
  // open WhatsApp in a new tab so the store page stays where it was
  const openWA = (text) => { const a = document.createElement('a'); a.href = 'https://wa.me/' + WA + (text ? '?text=' + encodeURIComponent(text) : ''); a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove(); };

  // Sittings. o1 = first choice (its number is the minutes the sitting takes), o2 = second choice.
  // Prices are agreed on WhatsApp for now (not set yet).
  const SITS = [
    { name: 'Convocation', sub: 'Gown & cap', art: 'grad', bg: '#FFF1D6', soft: '#FFD98A', l1: 'How long', l2: 'Edited photos',
      o1: [[15, '15 min'], [30, '30 min'], [45, '45 min']], o2: ['5 photos', '10 photos', '20 photos'], d1: 1, d2: 1,
      line: 'Gown and cap portraits, on your own or with family.', img: '' },
    { name: 'Family', sub: 'Groups & couples', art: 'family', bg: '#FFE7E2', soft: '#FFC2B5', l1: 'How long', l2: 'Edited photos',
      o1: [[30, '30 min'], [60, '1 hour'], [90, '1½ hours']], o2: ['10 photos', '20 photos', '40 photos'], d1: 1, d2: 1,
      line: 'Family, couple and group photos in our studio.', img: 'img/w/s-family.jpg' },
    { name: 'Studio portrait', sub: 'Just you', art: 'portrait', bg: '#ECE9FF', soft: '#CFC8FF', l1: 'How long', l2: 'Edited photos',
      o1: [[10, '10 min'], [15, '15 min'], [30, '30 min']], o2: ['2 photos', '5 photos', '10 photos'], d1: 1, d2: 1,
      line: 'A portrait for you, your profile or your CV.', img: 'img/w/s-studio.jpg' },
    // Baby & newborn: times and photo counts are placeholders until GLO confirms them
    { name: 'Baby & newborn', sub: 'Little ones', art: 'family', bg: '#F7F3EC', soft: '#EFE7D8', l1: 'How long', l2: 'Edited photos',
      o1: [[30, '30 min'], [60, '1 hour']], o2: ['5 photos', '10 photos'], d1: 1, d2: 0,
      line: 'Newborn and baby photos in our studio, at a calm pace.', img: 'img/w/s-baby.jpg' },
    { name: 'Passport & visa', sub: 'Ready same day', art: 'passport', bg: '#DCF6EC', soft: '#A8E8CF', l1: 'Type', l2: 'Copies',
      o1: [[5, 'Passport'], [5, 'Visa'], [10, 'Passport + visa']], o2: ['4 copies', '8 copies'], d1: 0, d2: 0,
      line: 'Passport and visa photos in the right size for each country.', img: 'img/w/s-passport.jpg' }
  ];
  const PV = SITS.findIndex(x => x.name === 'Passport & visa');
  // Visa photo sizes (from GLO's visa size card) and print sizes (from the print size poster)
  const VISA = [['Passport / visa (most countries)', 35, 45], ['China', 33, 48], ['Malaysia', 35, 50], ['Egypt, Vietnam, Indonesia', 40, 60], ['USA, India, OCI, DV lottery', 50, 50], ['Canada PR', 50, 70], ['Stamp size', 25, 35]];
  const PRINTS = [['12×18', 12, 18], ['12×15', 12, 15], ['10×15', 10, 15], ['10×12', 10, 12], ['8×12', 8, 12], ['8×10', 8, 10], ['6×8', 6, 8], ['5×7', 5, 7], ['4×6', 4, 6]];
  // Busy times cost extra. PLACEHOLDER until GLO decides: Mon–Sat from 4 pm, and all of Sunday and holidays.
  const isBusy = (short, m) => short || m >= 960;
  const FAQ = [
    { q: 'How do I order a frame?', a: 'Add your photo, pick a border, size and glass or Duro, then place the order. Collect it in 1 to 2 days.' },
    { q: 'How do I pay?', a: 'By bank transfer. We send the bank details on WhatsApp after you order, and start once it is paid.' },
    { q: 'Do you keep my photos?', a: 'No, we do not store your photos. Please keep your digital copy safe.' },
    { q: 'How long do you keep a finished frame?', a: 'Please collect it within two months of the ready date.' },
    { q: 'Can you fix an old, torn photo?', a: 'Yes. Send it under Design, Photo restoration, and we reply with the price and the time.' },
    { q: 'Do you take NIC photos?', a: 'Yes, at the studio. We are a government authorised studio. Just walk in; NIC photos are not booked online.' },
    { q: 'Can I get a refund?', a: 'Not once work has started. If we are late or make a mistake, we refund within 3 working days.' }
  ];

  // The "What we make" showcase: it rolls by itself; each card opens in one tap.
  const SHOW = [
    { name: 'Authorised studio', line: 'Government authorised for passport and NIC photos.', cta: 'See details', draw: 'badge', info: 'auth' },
    { name: 'Passport & visa photos', line: '4 copies printed at once, plus a sized digital copy on WhatsApp or email.', cta: 'How it works', img: 'img/w/g-passport.jpg', contain: true, tag: 'Rs 1,000', info: 'pass' },
    { name: 'Visa photo sizes', line: 'Size and background colour for each country.', cta: 'Find your country', draw: 'visa', info: 'visa' },
    { name: 'Print sizes', line: 'Every size at true proportion, 4×6 to 12×18.', cta: 'See sizes', draw: 'print', info: 'print' },
    { name: 'Frames: Glass, Duro, Canvas', line: 'Made to size in our studio. See your photo in it first.', cta: 'See frames', img: 'img/w/frame.jpg', info: 'frames' },
    { name: 'Canvas', line: 'Your photo on stretched canvas, with no glass.', cta: 'Ask for a canvas', img: 'img/w/canvas.jpg', tag: 'New', info: 'canvas' },
    { name: 'Photo prints', line: 'Printed in our own lab on photo paper.', cta: 'Order prints', img: 'img/w/print.jpg', mode: 'prints' },
    { name: 'Albums', line: 'Send your photos. We design the book.', cta: 'Make an album', img: 'img/w/album.jpg', mode: 'design', extra: { service: 'Photo album' } },
    { name: 'Photo restoration', line: 'Torn and faded photos brought back to life.', cta: 'Get it restored', img: 'img/w/restore.jpg', mode: 'design', extra: { service: 'Photo restoration' } },
    { name: 'Gifts', line: 'Mugs, calendars, desk and double-side frames.', cta: 'Make a gift', img: 'img/w/gift.jpg', mode: 'gift' }
  ];

  class Main extends DCLogic {
    constructor(p) {
      super(p);
      const me = (GLO.store && GLO.store.ls('me')) || {};
      this.state = { open: -1, day: 0, slot: '', sess: 0, o1: SITS[0].d1, o2: SITS[0].d2, visa: '', bName: me.name || '', bPhone: me.phone || '',
        booking: false, bookMsg: '', bookOk: false, chat: '', chatOpen: false, chatSent: false, chatErr: '', quick: -1, meOpen: false, info: '', cardAt: 0 };
      this.roll = { hold: 0, timer: null };
      window.GLO.main = this;
    }
    short(d) { return d.getDay() === 0 || !!(GLO.info.holidays || {})[iso(d)]; }
    hours(d) { return this.short(d) ? [600, 1080] : [540, 1140]; }
    openNow() { const n = colomboNow(), [o, c] = this.hours(n), m = n.getHours() * 60 + n.getMinutes(); return m >= o && m < c; }
    go(mode, extra) {
      return (e) => {
        if (e) e.preventDefault();
        if (window.GLO_PHONE && window.GLO_PHONE()) {
          const x = extra || {}, q = [];
          if (x.gift) q.push('g=' + encodeURIComponent(x.gift));
          if (x.kind) q.push('k=' + encodeURIComponent(x.kind));
          if (x.service) q.push('s=' + encodeURIComponent(x.service));
          location.href = 'm/#' + (mode === 'prints' ? 'print' : mode) + (q.length ? '&' + q.join('&') : '');
          return;
        }
        const b = GLO.builder; if (b) b.setState(Object.assign({ mode, placed: false }, extra || {}));
        this.setState({ meOpen: false });
        const el = document.getElementById('top'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      };
    }
    strip() { return document.querySelector('.cards'); }
    step(d) {
      const el = this.strip(); if (!el) return; this.roll.hold = Date.now();
      const kids = [...el.children]; if (!kids.length) return;
      const i = (this.state.cardAt + d + kids.length) % kids.length;
      el.scrollTo({ left: kids[i].offsetLeft - kids[0].offsetLeft, behavior: 'smooth' });
    }
    didRender() {
      const el = this.strip(); if (!el || el._glo) return; el._glo = true;
      const at = () => { const kids = [...el.children]; let b = 0, best = 1e9; kids.forEach((k, i) => { const x = Math.abs(k.offsetLeft - kids[0].offsetLeft - el.scrollLeft); if (x < best) { best = x; b = i; } }); if (b !== this.state.cardAt) this.setState({ cardAt: b }); };
      let t = 0; el.addEventListener('scroll', () => { clearTimeout(t); t = setTimeout(at, 120); }, { passive: true });
      ['pointerdown', 'touchstart', 'wheel'].forEach(ev => el.addEventListener(ev, () => { this.roll.hold = Date.now(); }, { passive: true }));
      if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      this.roll.timer = setInterval(() => {
        if (document.hidden || this.state.info || this.state.meOpen || this.state.chatOpen || Date.now() - this.roll.hold < 7000) return;
        const r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
        this.step(1); this.roll.hold = 0;
      }, 3800);
    }
    remember() { GLO.store && GLO.store.ls('me', Object.assign({}, GLO.store.ls('me') || {}, { name: this.state.bName, phone: this.state.bPhone })); }
    renderVals() {
      const t = { ink: '#1F2B27', green: '#1E3A34', accent: '#D8BD84', soft: '#EFE7D8', tint: '#F7F3EC', page: '#FFFFFF' };
      const s = this.state, info = GLO.info || {};
      const sit = SITS[s.sess], o1 = sit.o1[Math.min(s.o1, sit.o1.length - 1)], o2 = sit.o2[Math.min(s.o2, sit.o2.length - 1)];
      const len = o1[0];
      const now = colomboNow(), nowMin = now.getHours() * 60 + now.getMinutes();
      const taken = (info.taken || []).map(x => { const [dd, tt] = String(x.at).split('T'); const [h, m] = tt.split(':').map(Number); return { d: dd, a: h * 60 + m, b: h * 60 + m + (x.len || 30) }; });
      const step = len <= 10 ? 5 : 15;
      const timesFor = (d) => {
        const [o, c] = this.hours(d), dk = iso(d), today = dk === iso(now), out = [];
        for (let m = o; m + len <= c; m += step) {
          if (today && m < nowMin + 30) continue;
          if (taken.some(x => x.d === dk && x.a < m + len && x.b > m)) continue;
          const busy = isBusy(this.short(d), m);
          out.push({ key: key(m), m, busy, label: fmtTime(m) + (busy ? ' · busy time' : '') });
        }
        return out;
      };
      // the next 4 days with a free time (bookings open up to 4 days ahead)
      const days = [];
      for (let i = 0; days.length < 4 && i < 5; i++) { const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i); if (timesFor(d).length) days.push(d); }
      if (!days.length) days.push(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1));
      const dIdx = Math.min(s.day, days.length - 1), d = days[dIdx], dk = iso(d);
      const times = timesFor(d);
      const picked = times.find(x => x.key === s.slot);
      const bb = GLO.builder ? GLO.builder.state.basket.length : 0;
      const card = (name, line, cta, kind, bg, art, accent, go) => ({ name, line, cta, kind, bg, art, accent, href: go ? '#top' : '#book', go: go || (() => {}) });
      const chipC = on => ({ bg: on ? t.ink : '#FFFFFF', fg: on ? '#FFFFFF' : t.ink, border: on ? t.ink : '#E5E7EB' });
      const mine = (GLO.store && GLO.store.ls('orders')) || [];
      const b = GLO.builder && GLO.builder.state;
      const wip = b ? (b.img || (b.photos || []).length || (b.cphotos || []).length) : 0;
      const pickSess = i => this.setState({ sess: i, o1: SITS[i].d1, o2: SITS[i].d2, bookMsg: '', slot: '' });
      const toBook = () => { const el = document.getElementById('book'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
      return {
        t,
        offerRun: [1, 2, 3, 4, 5, 6],
        bcount: bb, hasB: bb > 0,
        restored: !!(GLO.builder && GLO.builder.restored && !s.seenRestore),
        goFrame: this.go('frame'), goPrint: this.go('prints'), goDesign: this.go('design'), goGift: this.go('gift'),
        goBasket: (e) => { e.preventDefault(); this.setState({ meOpen: false }); const el = document.getElementById('basket'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' }); },
        search: (e) => {
          if (e.type === 'keydown' && e.key !== 'Enter') return;
          const q = String(e.target.value || '').toLowerCase(); if (!q.trim()) return;
          const pick = [['album', 'design', { service: 'Photo album' }], ['collage', 'design', { service: 'Collage' }], ['memorial', 'design', { service: 'Memorial photo' }],
            ['restor', 'design', { service: 'Photo restoration' }], ['old', 'design', { service: 'Photo restoration' }], ['invit', 'design', { service: 'Invitation & cards' }],
            ['card', 'design', { service: 'Invitation & cards' }], ['edit', 'design', { service: 'Editing & retouch' }], ['design', 'design'],
            ['mug', 'gift', { gift: 'Photo mug' }], ['shirt', 'gift', { gift: 'T-shirt' }], ['calendar', 'gift', { gift: 'Calendar' }], ['double', 'gift', { gift: 'Double-side frame' }],
            ['desk', 'gift', { gift: 'Desk frame' }], ['gift', 'gift'], ['print', 'prints'], ['duro', 'frame', { kind: 'Duro' }], ['frame', 'frame'], ['certificate', 'frame', { fill: 'Frame only' }]];
          const sm = [['passport', PV], ['visa', PV], ['convocation', 0], ['graduat', 0], ['family', 1], ['portrait', 2], ['baby', 3], ['newborn', 3]].find(([k]) => q.includes(k));
          if (/nic|size|authoris|authoriz/.test(q)) return this.setState({ info: /nic|authori/.test(q) ? 'auth' : (/print/.test(q) ? 'print' : 'visa') });
          if (sm) { pickSess(sm[1]); return toBook(); }
          if (/sitting|book|session/.test(q)) return toBook();
          const m = pick.find(([k]) => q.includes(k));
          if (m) this.go(m[1], m[2])(); else openWA('Hi GLO, do you do: ' + e.target.value);
        },
        storyCard: 'A former Kodak franchise studio on Galle Road, now printing, framing and designing in our own lab. Passport, visa and NIC photos from a government authorised studio.',
        story: 'GLO Digital Studio has printed, framed and designed photos for Colombo families since 2006, in our own lab on Galle Road, Wellawatte.',
        cards: SHOW.map((c, i) => ({ ...c, contain: c.contain ? 'contain' : '', bg: i % 2 ? t.soft : t.tint, hasImg: !!c.img, isBadge: c.draw === 'badge', isVisaArt: c.draw === 'visa', isPrintArt: c.draw === 'print', hasTag: !!c.tag,
          go: (e) => { if (e) e.preventDefault(); this.roll.hold = Date.now(); if (c.info) this.setState({ info: c.info }); else if (c.book) { pickSess(PV); toBook(); } else this.go(c.mode, c.extra)(); } })),
        dots: SHOW.map((_, i) => ({ cls: i === s.cardAt ? 'on' : '' })),
        prevCard: () => this.step(-1), nextCard: () => this.step(1),
        stats: [{ big: '20 years', small: 'open since October 2006' }, { big: 'Own lab', small: 'printed and framed in-house' }, { big: '1–2 days', small: 'for a made-to-size frame' }],
        needs: [
          { name: 'For the walls', line: 'Frame a wedding photo.', img: 'img/w/need-walls.jpg', go: this.go('frame') },
          { name: 'Birthdays', line: 'Prints and frames to give.', img: 'img/w/need-gift.jpg', go: this.go('gift') },
          { name: "Baby's first photos", line: 'Book a sitting, frame it.', img: 'img/w/need-baby.jpg', go: (e) => { if (e) e.preventDefault(); pickSess(3); toBook(); } },
          { name: 'Old photos', line: 'Make them new again.', img: 'img/w/restore.jpg', go: this.go('design', { service: 'Photo restoration' }) }
        ],
        // info sheets (one tap from the showcase)
        infoOpen: !!s.info, info: s.info, closeInfo: () => this.setState({ info: '' }),
        isAuth: s.info === 'auth', isPass: s.info === 'pass', isVisaInfo: s.info === 'visa', isPrintInfo: s.info === 'print', isFrames: s.info === 'frames', isCanvas: s.info === 'canvas',
        visaSizes: VISA.map(([n, w, h]) => ({ name: n, size: w === 50 && h === 50 ? '2×2 in (50×50 mm)' : w + '×' + h + ' mm', box: 'width:' + Math.round(w * 1.3) + 'px;height:' + Math.round(h * 1.3) + 'px' })),
        printSizes: PRINTS.map(([n, w, h]) => ({ name: n, box: 'width:' + (w / 18 * 100).toFixed(2) + '%;height:' + (h / 18 * 100).toFixed(2) + '%' })),
        openAuth: () => this.setState({ info: 'auth' }),
        printNow: (e) => { this.setState({ info: '' }); this.go('prints')(e); },
        bookPass: () => { pickSess(PV); this.setState({ info: '' }); toBook(); },
        frameNow: (e) => { this.setState({ info: '' }); this.go('frame')(e); },
        askCanvas: () => { this.setState({ info: '' }); openWA('Hi GLO, I would like a canvas print. Size: '); },
        // booking
        sess: SITS.map((x, i) => ({ i: String(i), name: x.name, sub: x.sub, img: x.img, hasImg: !!x.img, noImg: !x.img, on: i === s.sess, bg: i === s.sess ? t.soft : '#FFFFFF', border: i === s.sess ? t.ink : '#E5E7EB', pick: () => pickSess(i) })),
        sessIdx: String(s.sess),
        qbSess: e => pickSess(Number(e.target.value)),
        qbDay: e => this.setState({ day: Number(e.target.value), slot: '' }),
        qbGo: () => toBook(),
        sitName: sit.name, sitLine: sit.line, sitArt: sit.art, sitBg: sit.bg, sitSoft: sit.soft,
        optLabel1: sit.l1, optLabel2: sit.l2,
        opt1: sit.o1.map((o, i) => ({ label: o[1], on: i === s.o1, ...chipC(i === s.o1), pick: () => this.setState({ o1: i, slot: '' }) })),
        opt2: sit.o2.map((o, i) => ({ label: o, on: i === s.o2, ...chipC(i === s.o2), pick: () => this.setState({ o2: i }) })),
        isVisa: s.sess === PV && s.o1 >= 1, visaFor: s.visa, setVisa: e => this.setState({ visa: e.target.value }),
        days: days.map((x, i) => { const today = iso(x) === iso(now); return { i: String(i), on: i === dIdx, dow: today ? 'Today' : x.toLocaleDateString('en-GB', { weekday: 'short' }), num: String(x.getDate()),
          label: (today ? 'Today' : x.toLocaleDateString('en-GB', { weekday: 'short' })) + ' ' + x.getDate() + ' ' + x.toLocaleDateString('en-GB', { month: 'short' }),
          pick: () => this.setState({ day: i, slot: '', bookMsg: '' }), bg: i === dIdx ? t.soft : '#FFFFFF', border: i === dIdx ? t.ink : '#E5E7EB' }; }),
        dayIdx: String(dIdx),
        times, slot: picked ? s.slot : '', noSlots: !times.length,
        pickTime: e => this.setState({ slot: e.target.value, bookMsg: '' }),
        busyNote: '“Busy time” costs extra.',
        payNote: 'Confirmed once the advance is paid. We send the bank details on WhatsApp.',
        pickedLabel: d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) + (picked ? ', ' + fmtTime(picked.m) : ' · pick a time'),
        pickedSub: sit.name + ' · ' + o1[1] + ' · ' + o2 + (picked && picked.busy ? ' · busy time' : ''),
        bName: s.bName, bPhone: s.bPhone,
        setBName: e => this.setState({ bName: e.target.value, chatErr: '' }), setBPhone: e => this.setState({ bPhone: e.target.value, chatErr: '' }),
        booking: s.booking, bookBtn: s.booking ? 'Booking…' : (picked ? 'Book ' + fmtTime(picked.m) : 'Book'),
        hasBookMsg: !!s.bookMsg, bookMsg: s.bookMsg, bookMsgBg: s.bookOk ? t.soft : '#FDECEC',
        confirmBook: async () => {
          if (!picked) return this.setState({ bookMsg: 'Please choose a time.', bookOk: false });
          if (!s.bName.trim()) return this.setState({ bookMsg: 'Please type your name.', bookOk: false });
          if (s.bPhone.replace(/\D/g, '').length < 9) return this.setState({ bookMsg: 'Please type your WhatsApp number.', bookOk: false });
          if (s.sess === PV && s.o1 >= 1 && !s.visa.trim()) return this.setState({ bookMsg: 'Please type which country the visa is for.', bookOk: false });
          this.setState({ booking: true, bookMsg: '' }); this.remember();
          try {
            const r = await GLO.rpc('glo_public_book', { p: { name: s.bName, phone: s.bPhone, sess: sit.name, len, o1: o1[1], o2, visa: s.visa, day: dk, time: s.slot } });
            if (r && r.ok) {
              (GLO.info.taken = GLO.info.taken || []).push({ at: r.at, len });
              GLO.remember({ kind: 'booking', no: r.no, line: sit.name + ' · ' + o1[1] + ' · ' + r.label });
              this.setState({ booking: false, bookOk: true, slot: '', bookMsg: 'Booking ' + r.no + ': ' + sit.name + ', ' + o1[1] + ', ' + r.label + (r.busy ? ' (busy time)' : '') + '. We will send the bank details on WhatsApp. Your booking is confirmed once the advance is paid.' });
            } else this.setState({ booking: false, bookOk: false, bookMsg: (r && r.error) || 'Sorry, that did not work. Please try again or WhatsApp us.' });
          } catch (err) { this.setState({ booking: false, bookOk: false, bookMsg: 'No connection. Please try again, or WhatsApp us on 077 696 0118.' }); }
        },
        faq: FAQ.map((f, i) => ({ ...f, open: i === s.open, sign: i === s.open ? '−' : '+', toggle: () => this.setState({ open: i === s.open ? -1 : i }) })),
        // profile
        meOpen: s.meOpen, openMe: () => this.setState({ meOpen: true, chatOpen: false, seenRestore: true }), closeMe: () => this.setState({ meOpen: false }),
        savedLine: bb ? bb + (bb === 1 ? ' item' : ' items') + ' in your basket' + (wip ? ', plus work in progress.' : '.') : (wip ? 'Your work in progress is saved.' : 'Nothing saved yet. Your basket and photos are kept on this phone until you order.'),
        mine: mine.map(m => ({ no: m.no, line: m.line || '', when: new Date(m.ts).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) })),
        noMine: !mine.length,
        // chat
        chatOpen: s.chatOpen, toggleChat: () => this.setState({ chatOpen: !s.chatOpen, meOpen: false, seenRestore: true }),
        openChat: () => this.setState({ chatOpen: true, meOpen: false }),
        replyLine: this.openNow() ? 'We reply within 10 minutes' : 'Closed now · we reply when we open',
        quick: FAQ.slice(0, 4).concat([FAQ[5]]).map((f, i) => ({ q: f.q, pick: () => this.setState({ quick: i }) })),
        hasQuickA: s.quick >= 0, quickA: s.quick >= 0 ? FAQ.slice(0, 4).concat([FAQ[5]])[s.quick].a : '',
        chatSent: s.chatSent,
        autoReply: this.openNow() ? 'Thanks! We got your message on WhatsApp and will reply within 10 minutes.'
          : 'Thanks! We are closed now. We will reply when we open at ' + (this.short(new Date(now.getFullYear(), now.getMonth(), now.getDate() + (nowMin >= 540 ? 1 : 0))) ? '10 am' : '9 am') + '.',
        chatText: s.chat, setChat: e => this.setState({ chat: e.target.value, chatErr: '' }),
        hasChatErr: !!s.chatErr, chatErr: s.chatErr,
        chatSend: () => this.sendChat()
      };
    }
    sendChat() {
      const s = this.state, txt = s.chat.trim();
      if (!txt) return this.setState({ chatErr: 'Please type your message.' });
      openWA('Hi GLO, ' + txt);
      this.setState({ chat: '', chatSent: true });
    }
  }
  window.GLOMain = Main;
})();
