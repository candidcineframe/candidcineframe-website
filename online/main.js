/* GLO online — home page logic (from Main.dc.html, wired to the studio's data). */
(function () {
  'use strict';
  const WA = '94776960118';
  const fmtTime = m => { const h = Math.floor(m / 60), mm = m % 60; return (h > 12 ? h - 12 : h) + '.' + String(mm).padStart(2, '0'); };
  const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  // Colombo time, whatever the visitor's clock zone is
  const colomboNow = () => { const n = new Date(); return new Date(n.getTime() + (n.getTimezoneOffset() + 330) * 60000); };
  const SESS = [['Convocation', '30 min', 30], ['Family', '1 hour', 60], ['Studio sitting', '15 min', 15]];

  class Main extends DCLogic {
    constructor(p) {
      super(p);
      this.state = { open: 0, day: 0, slot: '', sess: 0, bName: '', bPhone: '', booking: false, bookMsg: '', bookOk: false, chat: '' };
      window.GLO.main = this;
    }
    hours(d) { const k = iso(d); return (d.getDay() === 0 || (GLO.info.holidays || {})[k]) ? [600, 1080] : [540, 1140]; }
    go(mode, extra) {
      return (e) => {
        if (e) e.preventDefault();
        const b = GLO.builder; if (b) b.setState(Object.assign({ mode, placed: false }, extra || {}));
        const el = document.getElementById('top'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      };
    }
    renderVals() {
      const t = { ink: '#1F2B27', green: '#1E3A34', accent: '#D8BD84', soft: '#EFE7D8', tint: '#F7F3EC', page: '#FFFFFF' };
      const s = this.state, info = GLO.info || {};
      const open = s.open;
      const pol = info.policies || {};
      const F = [
        { q: 'How do I order a frame online?', a: 'Drop your photo into the frame builder, pick the border number, the size and glass or Duro, and place the order. Collect it at GLO in one to two days.' },
        { q: 'How do I pay?', a: 'By bank transfer. After you order we send you the bank details on WhatsApp, and work starts once the payment is confirmed. Orders above Rs 5,000 may be paid by card at the counter.' },
        { q: 'Do you keep my photos?', a: pol.photo || 'No. We do not store your photographs. Your digital copy is sent to you — please save it.' },
        { q: 'How long do you keep a finished frame?', a: pol.frame || 'Please collect your frame within two months of the ready date.' },
        { q: 'Can you fix an old, torn photo?', a: 'Yes. Send it in Get it designed and we will reply on WhatsApp with what we can do, the price and the time.' },
        { q: 'Can I get a refund?', a: pol.refund || 'Advances are not refundable once work has started, as frames and materials are ordered for you. If we miss the promised time or make an error, we refund within three working days.' }
      ];
      // days: the next 8 days the studio is open (it opens every day; holidays have short hours)
      const now = colomboNow();
      const nowMin = now.getHours() * 60 + now.getMinutes();
      const len = SESS[s.sess][2];
      const days = [];
      for (let i = 0; days.length < 8 && i < 14; i++) {
        const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
        const [o, c] = this.hours(d);
        if (i === 0 && nowMin + 30 > c - len) continue;
        days.push(d);
      }
      const dIdx = Math.min(s.day, days.length - 1), d = days[dIdx];
      const [o, c] = this.hours(d);
      const taken = (info.taken || []).map(x => { const [dd, tt] = String(x.at).split('T'); const [h, m] = tt.split(':').map(Number); return { d: dd, a: h * 60 + m, b: h * 60 + m + (x.len || 30) }; });
      const dk = iso(d);
      const slots = [];
      for (let m = o; m + len <= c; m += 30) {
        const past = dIdx === 0 && iso(now) === dk && m < nowMin + 30;
        const busy = taken.some(x => x.d === dk && x.a < m + len && x.b > m);
        const tt = fmtTime(m), key = String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
        const off = past || busy, on = key === s.slot && !off;
        slots.push({ t: tt, off, pick: () => this.setState({ slot: key, bookMsg: '' }),
          bg: on ? t.ink : (off ? '#F3F4F6' : '#FFFFFF'), fg: on ? '#FFFFFF' : (off ? '#6B7280' : t.ink),
          border: on ? t.ink : (off ? '#F3F4F6' : '#E5E7EB'), line: off ? 'line-through' : 'none', key });
      }
      const picked = slots.find(x => x.key === s.slot && !x.off);
      const shown = slots;
      const bb = GLO.builder ? GLO.builder.state.basket.length : 0;
      const card = (name, line, cta, kind, bg, art, go) => ({ name, line, cta, kind, bg, art, href: go ? '#top' : '#book', go: go || (() => {}) });
      return {
        t,
        bcount: bb, hasB: bb > 0,
        goFrame: this.go('frame'), goPrint: this.go('prints'), goDesign: this.go('design'), goGift: this.go('gift'),
        goBasket: (e) => { e.preventDefault(); const el = document.getElementById('basket'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' }); },
        search: (e) => {
          if (e.type === 'keydown' && e.key !== 'Enter') return;
          const q = String(e.target.value || '').toLowerCase(); if (!q.trim()) return;
          const pick = [['album', 'design', { service: 'Photo album' }], ['collage', 'design', { service: 'Collage' }], ['memorial', 'design', { service: 'Memorial photo' }],
            ['restor', 'design', { service: 'Photo restoration' }], ['old', 'design', { service: 'Photo restoration' }], ['invit', 'design', { service: 'Invitation & cards' }],
            ['card', 'design', { service: 'Invitation & cards' }], ['edit', 'design', { service: 'Editing & retouch' }], ['design', 'design'],
            ['mug', 'gift', { gift: 'Photo mug' }], ['shirt', 'gift', { gift: 'T-shirt' }], ['calendar', 'gift', { gift: 'Calendar' }], ['double', 'gift', { gift: 'Double-side frame' }],
            ['desk', 'gift', { gift: 'Desk frame' }], ['gift', 'gift'], ['print', 'prints'], ['duro', 'frame', { kind: 'Duro' }], ['frame', 'frame'], ['certificate', 'frame', { fill: 'Frame only' }]];
          if (/sitting|book|convocation|graduat|family|portrait|session/.test(q)) { const el = document.getElementById('book'); if (el) el.scrollIntoView({ behavior: 'smooth' }); return; }
          const m = pick.find(([k]) => q.includes(k));
          if (m) this.go(m[1], m[2])(); else window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent('Hi GLO, do you do: ' + e.target.value), '_blank', 'noopener');
        },
        story: 'GLO Digital Studio prints, frames and designs photos in our own lab on Galle Road, Wellawatte. Bring us a photo, a certificate or an old print and we will make it something to keep.',
        stats: [
          { big: 'Own lab', small: 'printed and framed in-house' },
          { big: '1–2 days', small: 'for a made-to-size frame' }
        ],
        cards: [
          card('Print', 'Your photos, printed in our lab.', 'Order prints', 'prints', t.tint, t.soft, this.go('prints')),
          card('Frame', 'Choose a border. See it first.', 'Frame a photo', 'frame', t.soft, '#FFFFFF', this.go('frame')),
          card('Albums', 'Send your photos. We design the book.', 'Make an album', 'prints', t.soft, '#FFFFFF', this.go('design', { service: 'Photo album' })),
          card('Design', 'Restore, retouch, design.', 'Get it designed', 'restore', t.tint, t.soft, this.go('design', { service: 'Photo restoration' })),
          card('Gift', 'Mugs, calendars, albums.', 'Make a gift', 'prints', t.soft, '#FFFFFF', this.go('gift')),
          card('Book a sitting', 'Come in for a photo session.', 'Book now', 'grad', t.tint, t.soft, null)
        ],
        sess: SESS.map(([name, l], i) => ({ name, len: l, on: i === s.sess, bg: i === s.sess ? t.soft : '#FFFFFF', border: i === s.sess ? t.ink : '#E5E7EB', pick: () => this.setState({ sess: i, bookMsg: '' }) })),
        sessName: SESS[s.sess][0],
        days: days.map((x, i) => ({ dow: i === 0 && iso(x) === iso(now) ? 'Today' : x.toLocaleDateString('en-GB', { weekday: 'short' }), num: String(x.getDate()),
          pick: () => this.setState({ day: i, slot: '', bookMsg: '' }), bg: i === dIdx ? t.soft : '#FFFFFF', fg: t.ink, border: i === dIdx ? t.ink : '#E5E7EB' })),
        slots: shown, noSlots: !shown.some(x => !x.off),
        pickedLabel: d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) + (picked ? ', ' + picked.t + (Number(s.slot.slice(0, 2)) >= 12 ? ' pm' : ' am') : ' · pick a time'),
        bName: s.bName, bPhone: s.bPhone,
        setBName: e => this.setState({ bName: e.target.value }), setBPhone: e => this.setState({ bPhone: e.target.value }),
        booking: s.booking, bookBtn: s.booking ? 'Booking…' : 'Confirm booking',
        hasBookMsg: !!s.bookMsg, bookMsg: s.bookMsg, bookMsgBg: s.bookOk ? t.soft : '#FDECEC',
        confirmBook: async () => {
          if (!picked) return this.setState({ bookMsg: 'Please pick a time.', bookOk: false });
          if (!s.bName.trim()) return this.setState({ bookMsg: 'Please type your name.', bookOk: false });
          if (s.bPhone.replace(/\D/g, '').length < 9) return this.setState({ bookMsg: 'Please type your WhatsApp number.', bookOk: false });
          this.setState({ booking: true, bookMsg: '' });
          try {
            const r = await GLO.rpc('glo_public_book', { p: { name: s.bName, phone: s.bPhone, sess: SESS[s.sess][0], day: dk, time: s.slot } });
            if (r && r.ok) {
              (GLO.info.taken = GLO.info.taken || []).push({ at: r.at, len });
              this.setState({ booking: false, bookOk: true, slot: '', bookMsg: 'Booked! Your booking number is ' + r.no + ' for ' + SESS[s.sess][0] + ', ' + r.label + '. We will confirm on WhatsApp. Please come to the first floor (no lift).' });
            } else this.setState({ booking: false, bookOk: false, bookMsg: (r && r.error) || 'Sorry, that did not work. Please try again or WhatsApp us.' });
          } catch (err) { this.setState({ booking: false, bookOk: false, bookMsg: 'No connection. Please try again, or WhatsApp us on 077 696 0118.' }); }
        },
        needs: [
          { name: 'For the walls', line: 'Frame a family photo.', kind: 'frame', go: this.go('frame') },
          { name: 'Graduation', line: 'Print and frame it.', kind: 'grad', go: this.go('frame') },
          { name: 'A gift', line: 'Put a photo on it.', kind: 'prints', go: this.go('gift') },
          { name: 'Old photos', line: 'Make them new again.', kind: 'restore', go: this.go('design', { service: 'Photo restoration' }) }
        ],
        faq: F.map((f, i) => ({ ...f, open: i === open, sign: i === open ? '−' : '+', toggle: () => this.setState({ open: i === open ? -1 : i }) })),
        phones: info.phones || '011 250 2182 · 077 300 0873',
        chatText: s.chat, setChat: e => this.setState({ chat: e.target.value }),
        chatKey: e => { if (e.key === 'Enter') this.sendChat(); },
        chatSend: () => this.sendChat()
      };
    }
    sendChat() {
      const txt = this.state.chat.trim(); if (!txt) return;
      window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(txt), '_blank', 'noopener');
      this.setState({ chat: '' });
    }
  }
  window.GLOMain = Main;
})();
