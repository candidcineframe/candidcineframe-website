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
      line: 'Gown and cap portraits, on your own or with family.' },
    { name: 'Family', sub: 'Groups & couples', art: 'family', bg: '#FFE7E2', soft: '#FFC2B5', l1: 'How long', l2: 'Edited photos',
      o1: [[30, '30 min'], [60, '1 hour'], [90, '1½ hours']], o2: ['10 photos', '20 photos', '40 photos'], d1: 1, d2: 1,
      line: 'Family, couple and group photos in our studio.' },
    { name: 'Studio portrait', sub: 'Just you', art: 'portrait', bg: '#ECE9FF', soft: '#CFC8FF', l1: 'How long', l2: 'Edited photos',
      o1: [[10, '10 min'], [15, '15 min'], [30, '30 min']], o2: ['2 photos', '5 photos', '10 photos'], d1: 1, d2: 1,
      line: 'A portrait for you, your profile or your CV.' },
    { name: 'Passport & visa', sub: 'Ready same day', art: 'passport', bg: '#DCF6EC', soft: '#A8E8CF', l1: 'Type', l2: 'Copies',
      o1: [[5, 'Passport'], [5, 'Visa'], [10, 'Passport + visa']], o2: ['4 copies', '8 copies'], d1: 0, d2: 0,
      line: 'Passport and visa photos in the right size for each country.' }
  ];
  // Busy times cost extra. PLACEHOLDER until GLO decides: Mon–Sat from 4 pm, and all of Sunday and holidays.
  const isBusy = (short, m) => short || m >= 960;
  const FAQ = [
    { q: 'How do I order a frame?', a: 'Add your photo, pick a border, size and glass or Duro, then place the order. Collect it in 1 to 2 days.' },
    { q: 'How do I pay?', a: 'By bank transfer. We send the bank details on WhatsApp after you order, and start once it is paid.' },
    { q: 'Do you keep my photos?', a: 'No, we do not store your photos. Please keep your digital copy safe.' },
    { q: 'How long do you keep a finished frame?', a: 'Please collect it within two months of the ready date.' },
    { q: 'Can you fix an old, torn photo?', a: 'Yes. Send it under Design, Photo restoration, and we reply with the price and the time.' },
    { q: 'Can I get a refund?', a: 'Not once work has started. If we are late or make a mistake, we refund within 3 working days.' }
  ];

  class Main extends DCLogic {
    constructor(p) {
      super(p);
      const me = (GLO.store && GLO.store.ls('me')) || {};
      this.state = { open: -1, day: 0, slot: '', sess: 0, o1: SITS[0].d1, o2: SITS[0].d2, visa: '', bName: me.name || '', bPhone: me.phone || '',
        booking: false, bookMsg: '', bookOk: false, chat: '', chatOpen: false, chatSent: false, chatErr: '', quick: -1, meOpen: false };
      window.GLO.main = this;
    }
    short(d) { return d.getDay() === 0 || !!(GLO.info.holidays || {})[iso(d)]; }
    hours(d) { return this.short(d) ? [600, 1080] : [540, 1140]; }
    openNow() { const n = colomboNow(), [o, c] = this.hours(n), m = n.getHours() * 60 + n.getMinutes(); return m >= o && m < c; }
    go(mode, extra) {
      return (e) => {
        if (e) e.preventDefault();
        const b = GLO.builder; if (b) b.setState(Object.assign({ mode, placed: false }, extra || {}));
        this.setState({ meOpen: false });
        const el = document.getElementById('top'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      };
    }
    remember() { GLO.store && GLO.store.ls('me', Object.assign({}, GLO.store.ls('me') || {}, { name: this.state.bName, phone: this.state.bPhone })); }
    renderVals() {
      const t = { ink: '#1A1A1A', accent: '#F2A20E', gold: '#BE8A27', soft: '#FFF1D6', tint: '#FBF7F0', page: '#FFFFFF' };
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
      const chipC = on => ({ bg: on ? t.ink : '#FFFFFF', fg: on ? '#FFFFFF' : t.ink, border: on ? t.ink : '#E5E1D8' });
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
          const sm = [['passport', 3], ['visa', 3], ['convocation', 0], ['graduat', 0], ['family', 1], ['portrait', 2]].find(([k]) => q.includes(k));
          if (sm) { pickSess(sm[1]); return toBook(); }
          if (/sitting|book|session/.test(q)) return toBook();
          const m = pick.find(([k]) => q.includes(k));
          if (m) this.go(m[1], m[2])(); else openWA('Hi GLO, do you do: ' + e.target.value);
        },
        story: 'GLO Digital Studio has printed, framed and designed photos for Colombo families since 2006, in our own lab on Galle Road, Wellawatte.',
        cards: [
          card('Frame', 'Choose a border. See it first.', 'Frame a photo', 'frame', '#FFF1D6', '#FFFFFF', '#F2A20E', this.go('frame')),
          card('Print', 'Your photos, printed in our lab.', 'Order prints', 'prints', '#FFE7E2', '#FFFFFF', '#FF6B57', this.go('prints')),
          card('Albums', 'Send your photos. We design the book.', 'Make an album', 'prints', '#ECE9FF', '#FFFFFF', '#7C6CF2', this.go('design', { service: 'Photo album' })),
          card('Restore', 'Old, torn or faded photos made new.', 'Get it designed', 'restore', '#DCF6EC', '#FFFFFF', '#1FA97A', this.go('design', { service: 'Photo restoration' })),
          card('Gifts', 'Mugs, T-shirts, calendars.', 'Make a gift', 'prints', '#E3F0FF', '#FFFFFF', '#3B82F6', this.go('gift')),
          card('Sittings', 'Convocation, family, passport.', 'Book now', 'grad', '#FFF6D9', '#FFFFFF', '#E0A100', null)
        ],
        // booking
        sess: SITS.map((x, i) => ({ i: String(i), name: x.name, sub: x.sub, on: i === s.sess, bg: i === s.sess ? x.bg : '#FFFFFF', border: i === s.sess ? t.ink : '#E5E1D8', pick: () => pickSess(i) })),
        sessIdx: String(s.sess),
        qbSess: e => pickSess(Number(e.target.value)),
        qbDay: e => this.setState({ day: Number(e.target.value), slot: '' }),
        qbGo: () => toBook(),
        sitName: sit.name, sitLine: sit.line, sitArt: sit.art, sitBg: sit.bg, sitSoft: sit.soft,
        optLabel1: sit.l1, optLabel2: sit.l2,
        opt1: sit.o1.map((o, i) => ({ label: o[1], on: i === s.o1, ...chipC(i === s.o1), pick: () => this.setState({ o1: i, slot: '' }) })),
        opt2: sit.o2.map((o, i) => ({ label: o, on: i === s.o2, ...chipC(i === s.o2), pick: () => this.setState({ o2: i }) })),
        isVisa: s.sess === 3 && s.o1 >= 1, visaFor: s.visa, setVisa: e => this.setState({ visa: e.target.value }),
        days: days.map((x, i) => { const today = iso(x) === iso(now); return { i: String(i), on: i === dIdx, dow: today ? 'Today' : x.toLocaleDateString('en-GB', { weekday: 'short' }), num: String(x.getDate()),
          label: (today ? 'Today' : x.toLocaleDateString('en-GB', { weekday: 'short' })) + ' ' + x.getDate() + ' ' + x.toLocaleDateString('en-GB', { month: 'short' }),
          pick: () => this.setState({ day: i, slot: '', bookMsg: '' }), bg: i === dIdx ? sit.bg : '#FFFFFF', border: i === dIdx ? t.ink : '#E5E1D8' }; }),
        dayIdx: String(dIdx),
        times, slot: picked ? s.slot : '', noSlots: !times.length,
        pickTime: e => this.setState({ slot: e.target.value, bookMsg: '' }),
        busyNote: 'Times marked “busy” have an extra charge. Quiet times are the normal price.',
        payNote: 'After you book we send the bank details on WhatsApp. Your booking is confirmed once the advance is paid.',
        pickedLabel: d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) + (picked ? ', ' + fmtTime(picked.m) : ' · pick a time'),
        pickedSub: sit.name + ' · ' + o1[1] + ' · ' + o2 + (picked && picked.busy ? ' · busy time' : ''),
        bName: s.bName, bPhone: s.bPhone,
        setBName: e => this.setState({ bName: e.target.value, chatErr: '' }), setBPhone: e => this.setState({ bPhone: e.target.value, chatErr: '' }),
        booking: s.booking, bookBtn: s.booking ? 'Booking…' : 'Book this time',
        hasBookMsg: !!s.bookMsg, bookMsg: s.bookMsg, bookMsgBg: s.bookOk ? '#E7F6EE' : '#FDECEC',
        confirmBook: async () => {
          if (!picked) return this.setState({ bookMsg: 'Please choose a time.', bookOk: false });
          if (!s.bName.trim()) return this.setState({ bookMsg: 'Please type your name.', bookOk: false });
          if (s.bPhone.replace(/\D/g, '').length < 9) return this.setState({ bookMsg: 'Please type your WhatsApp number.', bookOk: false });
          if (s.sess === 3 && s.o1 >= 1 && !s.visa.trim()) return this.setState({ bookMsg: 'Please type which country the visa is for.', bookOk: false });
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
      if (!s.bName.trim()) return this.setState({ chatErr: 'Please type your name.' });
      if (s.bPhone.replace(/\D/g, '').length < 9) return this.setState({ chatErr: 'Please type your WhatsApp number.' });
      if (!txt) return this.setState({ chatErr: 'Please type your message.' });
      this.remember();
      openWA('Hi GLO, I am ' + s.bName.trim() + ' (' + s.bPhone.trim() + '). ' + txt);
      this.setState({ chat: '', chatSent: true });
    }
  }
  window.GLOMain = Main;
})();
