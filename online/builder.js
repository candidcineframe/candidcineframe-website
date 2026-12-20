/* GLO online — the Frame / Print / Design / Gift builder (from Builder.dc.html).
   Prices come from the studio catalogue (glo_public_info); the server works them out
   again when the order is placed. */
(function () {
  'use strict';
  const FALLBACK = {
    glass: {'4×6':1500,'5×7':1800,'6×8':2000,'6×10':2500,'8×10':2800,'8×12':2800,'10×12':3250,'10×15':3750,'12×15':4000,'12×18':5000,'16×20':6500,'16×24':7000,'20×30':8500,'24×36':9500},
    duro: {'4×6':1200,'5×7':1200,'6×8':1500,'6×10':1500,'8×10':1800,'8×12':2000,'10×12':2500,'10×15':2800,'12×15':3200,'12×18':4000,'16×20':5000,'16×24':5500,'20×30':7000,'24×36':8000},
    prints: {'4×6':200,'5×7':400,'6×8':400,'8×10':500,'8×12':500,'10×12':700,'10×15':800,'12×18':1000,'16×20':4000,'20×30':6500},
    bulk46: 100, double: 3200
  };
  const PSIZES = ['4×6','5×7','6×8','8×10','8×12','10×12','10×15','12×18','16×20','20×30'];
  const WL = {'0.5':'½ inch','0.75':'¾ inch','1':'1 inch','1.5':'1½ inch','2':'2 inch','2.5':'2½ inch','3':'3 inch'};
  const MAT_IN = { None: 0, Thin: 0.4, Wide: 1.2 };
  const rid = () => { const a = new Uint8Array(24); crypto.getRandomValues(a); return Array.from(a, x => 'abcdefghijklmnopqrstuvwxyz0123456789'[x % 36]).join(''); };
  const safeName = n => String(n || 'photo.jpg').replace(/[^A-Za-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '').slice(-80) || 'photo.jpg';

  class Builder extends DCLogic {
    constructor(p) {
      super(p);
      this.state = { mode:'frame', img:'', border:0, size:'8×12', land:false, kind:'Glass', placed:false, photos:[], psize:'4×6', service:'Photo album', out:'Print it', gift:'T-shirt', gq:1, fill:'Photo', pfinish:'Glossy', pborder:'No border', pfit:'Fill', dstyle:'Classic', dsize:'5×7', dt1:'', dt2:'', gtext:'', gcol:'Dark', gplace:'Bottom', pcol:'White', tsize:'M', clay:'4 photos', cphotos:[], pbw:0, pbc:'White', cgap:8, fq:1, get:'Collect at GLO', sgroup:'', ride:'Uber', fb:100, fc:100, fz:100, fbw:false, fx:0, fy:0, fnote:'', dsel:0, basket:[], orderNo:'', justAdded:false, pop:0, checking:false, mat:'Thin', rot:0, fstr:0, ffit:'Fill frame', bgc:'Original', proof:true, iw:0, ih:0, albSize:'10×12', albPg:'30', albAt:0, fcust:false, cw:9, chh:13, pcust:false,
        drive:'', dnote:'', cName:'', cPhone:'', cEmail:'', cAddr:'', sending:false, err:'', placedLine:'', placedPhone:'', ppi:40 };
      this.files = new Map();
      this.fid = new WeakMap();
      window.GLO.builder = this;
      const me = GLO.store && GLO.store.ls('me');
      if (me) Object.assign(this.state, { cName: me.name || '', cPhone: me.phone || '', cEmail: me.email || '' });
      this.restore();
    }
    // keep everything on this phone so the customer can come back later and carry on
    setState(u) { super.setState(u); if (this._ready) { clearTimeout(this._sv); this._sv = setTimeout(() => this.save(), 700); } }
    async save() {
      const blobs = {}; let n = 0;
      const SKIP = { sending:1, err:1, sendMsg:1, addErr:1, pop:1, justAdded:1, fw:1, fh:1, ppi:1, placed:1, orderNo:1, placedLine:1, placedPhone:1 };
      const data = JSON.stringify(this.state, (k, v) => {
        if (SKIP[k]) return undefined;
        if (typeof v === 'string' && v.startsWith('blob:')) {
          const f = this.files.get(v); if (!f) return '';
          let id = this.fid.get(f); if (!id) { id = 'f' + Date.now().toString(36) + (n++); this.fid.set(f, id); }
          blobs[id] = f; return 'idb:' + id;
        }
        return v;
      });
      await GLO.store.put('builder', { v: 1, data, blobs, ts: Date.now() });
    }
    async restore() {
      try {
        const rec = GLO.store && await GLO.store.get('builder');
        if (rec && rec.v === 1 && rec.data) {
          const urls = {};
          const st = JSON.parse(rec.data, (k, v) => {
            if (typeof v === 'string' && v.startsWith('idb:')) {
              const id = v.slice(4), f = rec.blobs && rec.blobs[id]; if (!f) return '';
              if (!urls[id]) { urls[id] = URL.createObjectURL(f); this.files.set(urls[id], f); this.fid.set(f, id); }
              return urls[id];
            }
            return v;
          });
          if (this.state.cName && !st.cName) { st.cName = this.state.cName; st.cPhone = this.state.cPhone; st.cEmail = this.state.cEmail; }
          super.setState(st);
          this.restored = (st.basket || []).length > 0 || !!st.img || (st.photos || []).length > 0 || (st.cphotos || []).length > 0;
          setTimeout(() => GLO.main && GLO.main.update(), 0);
        }
      } catch (e) { console.warn('restore', e); }
      this._ready = true;
    }
    read(files, cb) {
      Array.from(files || []).filter(f => f.type ? f.type.startsWith('image/') : /\.(jpe?g|png|heic|heif|webp|tiff?)$/i.test(f.name)).forEach(f => {
        const url = URL.createObjectURL(f); this.files.set(url, f); cb(url);
      });
    }
    // fit the frame to the preview area and keep the moulding width true to size
    didRender() {
      const el = this._host.querySelector('[data-frame]'); if (!el) return;
      if (!this._rz) { this._rz = true; window.addEventListener('resize', () => this.update()); }
      const area = el.parentElement, cs = getComputedStyle(area);
      const W = area.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const H = area.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      const s = this.state; const [w, h] = s.size.split('×').map(Number);
      const [rw, rh] = s.fcust ? [s.cw, s.chh] : [w, h];
      const r = s.land ? rh / rw : rw / rh;
      let fh = Math.min(H, W / r), fw = fh * r; fh = Math.floor(fh); fw = Math.floor(fw);
      const hin = s.land ? rw : rh;
      const b = this.borders()[Math.min(s.border, this.borders().length - 1)] || {}; const bin = s.kind === 'Glass' ? Number(b.w || 0.75) : 0;
      const ppi = fh / (hin + 2 * bin + 2 * MAT_IN[s.mat]);
      if (fw > 20 && (Math.abs(fw - (s.fw || 0)) > 1 || Math.abs(fh - (s.fh || 0)) > 1 || Math.abs(ppi - s.ppi) > 0.3)) this.setState({ fw, fh, ppi });
    }
    // widest moulding that still looks right: about a fifth of the photo's short side
    maxBorder(short) { const ok = [0.5, 0.75, 1, 1.5, 2, 2.5, 3].filter(x => x <= Math.max(0.75, short * 0.2)); return ok[ok.length - 1]; }
    borders() {
      const L = (GLO.borders || []).filter(b => !b.out && !(GLO.bordersOut || []).includes(b.code));
      return L.length ? L : [{ code: 'SP19', w: '0.75', name: 'Antique gold, teal' }];
    }
    async place() {
      const s = this.state;
      if (s.sending) return;
      if (!s.cName.trim()) return this.setState({ err: 'Please type your name.' });
      if (s.cPhone.replace(/\D/g, '').length < 9) return this.setState({ err: 'Please type your WhatsApp number.' });
      if (s.get !== 'Collect at GLO' && s.cAddr.trim().length < 6) return this.setState({ err: 'Please type the delivery address.' });
      const tok = rid();
      const up = []; // every file to send, once
      const seen = new Map();
      const fileRef = (url, extra) => {
        if (!url) return null;
        const f = this.files.get(url); if (!f) return null;
        if (!seen.has(url)) { const path = 't/' + tok + '/' + (up.length + 1) + '-' + safeName(f.name); seen.set(url, path); up.push({ url, f, path }); }
        return Object.assign({ path: seen.get(url), name: f.name }, extra || {});
      };
      const items = s.basket.map(x => {
        const sp = Object.assign({}, x.spec);
        sp.files = (x.files || []).map(r => fileRef(r.url, { qty: r.qty || 1, w: r.w || null, h: r.h || null })).filter(Boolean);
        return sp;
      });
      this.setState({ sending: true, err: '', sendMsg: up.length ? 'Sending photos 0 of ' + up.length + '…' : 'Placing your order…' });
      try {
        for (let i = 0; i < up.length; i++) {
          this.setState({ sendMsg: 'Sending photos ' + (i + 1) + ' of ' + up.length + '…' });
          await GLO.upload(up[i].path, up[i].f);
        }
        this.setState({ sendMsg: 'Placing your order…' });
        const days = this.dayList();
        const r = await GLO.rpc('glo_public_order', { p: { token: tok, name: s.cName, phone: s.cPhone, email: s.cEmail, get: s.get, ride: s.ride,
          address: s.get === 'Collect at GLO' ? '' : s.cAddr, day: (days[s.dsel] || days[0]).iso, proof: s.proof, items } });
        if (!r || !r.ok) return this.setState({ sending: false, err: (r && r.error) || 'Sorry, that did not work. Please try again.' });
        const rs = n => 'Rs ' + Number(n).toLocaleString('en-US');
        const d = new Date(r.day + 'T00:00:00');
        const line = (r.total > 0 ? 'Total ' + rs(r.total) + (r.disc > 0 ? ' (you saved ' + rs(r.disc) + ')' : '') : 'We will send you the price') +
          (r.quotes ? ' · ' + r.quotes + ' item' + (r.quotes > 1 ? 's' : '') + ' priced on WhatsApp' : '') +
          ' · ' + (s.get === 'Collect at GLO' ? 'collect on ' : 'delivery on ') + d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) + '.';
        for (const u of this.files.keys()) URL.revokeObjectURL(u);
        this.files.clear();
        GLO.store.ls('me', { name: s.cName, phone: s.cPhone, email: s.cEmail });
        GLO.remember({ kind: 'order', no: r.no, line });
        this.setState({ sending: false, placed: true, orderNo: r.no, placedLine: line, placedPhone: s.cPhone, basket: [], checking: false, photos: [], cphotos: [], img: '', justAdded: false });
        GLO.main && GLO.main.update();
        const el = document.getElementById('basket'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } catch (e) {
        console.warn(e);
        this.setState({ sending: false, err: 'The connection dropped while sending. Please check your internet and press Place order again.' });
      }
    }
    dayList() {
      const s = this.state, HOL = (GLO.info && GLO.info.holidays) || {};
      const lead = s.basket.length ? Math.max(0, ...s.basket.map(x => x.lead || 0)) : (s.mode === 'frame' ? (s.kind === 'Glass' ? 2 : 1) : (s.mode === 'prints' ? 0 : 2));
      const n = new Date(), now = new Date(n.getTime() + (n.getTimezoneOffset() + 330) * 60000);
      return Array.from({ length: 6 }, (_, i) => { const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + lead + i);
        const iso = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
        return { d, iso, i, lead, short: d.getDay() === 0 || !!HOL[iso], hol: HOL[iso] || '' }; });
    }
    renderVals() {
      const ink = this.props.ink ?? '#0E1A2B', accent = this.props.accent ?? '#FF6B57';
      const soft = this.props.soft ?? '#FFE7E2', tint = this.props.tint ?? '#F4F6FA';
      const s = this.state;
      const info = GLO.info || {};
      const pick = (o, f) => (o && Object.keys(o).length ? o : f);
      const B = this.borders();
      const G = pick(info.glass, FALLBACK.glass), D = pick(info.duro, FALLBACK.duro);
      const PP = pick(info.prints, FALLBACK.prints);
      const P = {}; PSIZES.forEach(k => { if (PP[k] != null) P[k] = PP[k]; });
      const BULK = info.bulk46 || FALLBACK.bulk46, DBL = info.double || FALLBACK.double;
      const rs = n => 'Rs ' + n.toLocaleString('en-US');
      const bi = Math.min(s.border, B.length - 1), b = B[bi];
      const strip = c => 'borders/' + c + '-s.jpg', corner = c => 'borders/' + c + '-c.jpg';
      const [w, h] = s.size.split('×').map(Number);
      const [rw, rh] = s.fcust ? [s.cw, s.chh] : [w, h];
      const ratio = s.land ? (rh + '/' + rw) : (rw + '/' + rh);
      const bwIn = Number(b.w || 0.75);
      const bw = s.kind === 'Glass' ? Math.max(8, Math.min(70, Math.round(bwIn * s.ppi))) : 0;
      const matPx = Math.round(MAT_IN[s.mat] * s.ppi);
      const seg = (list, key) => list.map(k => ({ label:k, on:k === s[key], bg: k === s[key] ? '#FFFFFF' : 'transparent', pick: () => this.setState({ [key]:k, placed:false }) }));
      const chip = (on) => ({ ring: on ? ink : '#D5D9E0', bg: on ? ink : '#FFFFFF', fg: on ? '#FFFFFF' : ink });
      const chipAs = (p, on) => { const c = chip(on); return { [p + 'Ring']: c.ring, [p + 'Bg']: c.bg, [p + 'Fg']: c.fg }; };
      const pq = s.photos.reduce((a, p) => a + p.qty, 0);
      const unit = s.psize === '4×6' ? (pq >= 51 ? BULK : P['4×6']) : P[s.psize];
      const over = (e) => { e.preventDefault(); };
      const addOne = (url) => { this.setState({ img:url, placed:false, iw:0, ih:0 }); const im = new Image(); im.onload = () => this.setState({ iw:im.naturalWidth, ih:im.naturalHeight }); im.src = url; };
      const addMany = (url) => this.setState(st => ({ photos: st.photos.concat([{ src:url, qty:1 }]), placed:false }));
      const shown = s.photos.length ? s.photos : [{src:'',qty:1},{src:'',qty:2},{src:'',qty:1},{src:'',qty:1}];
      const dl = this.dayList();
      return {
        ink, accent, soft, tint, wall: tint,
        isFrame: s.mode === 'frame', isPrints: s.mode === 'prints', isDesign: s.mode === 'design',
        toDesign: () => this.setState({ mode:'design', placed:false }),
        isGift: s.mode === 'gift', toGift: () => this.setState({ mode:'gift', placed:false }),
        tabD: s.mode === 'gift' ? ink : 'transparent', tabDfg: s.mode === 'gift' ? '#FFFFFF' : ink,
        gifts: ['T-shirt','Photo mug','Calendar','Desk frame','Double-side frame','Photo album'].map(k => ({ label:k, on:k === s.gift, ring: k === s.gift ? ink : '#E5E7EB', bg: k === s.gift ? soft : '#FFFFFF', pick: () => this.setState({ gift:k, placed:false }) })),
        pFinishes: seg(['Glossy','Matte'], 'pfinish'), pBorders: seg(['No border','White border'], 'pborder'), pFits: seg(['Fill','Fit whole photo'], 'pfit'),
        pbw: s.pbw, setPbw: (e) => this.setState({ pbw: Number(e.target.value) }),
        pbLabel: s.pbw === 0 ? 'none' : s.pbw + ' mm',
        pbColors: seg(['White','Black'], 'pbc'), pbCol: s.pbc === 'White' ? '#FFFFFF' : '#1E1E1E',
        pPad: (s.pbw * 0.8) + '%',
        cgap: s.cgap, cgapPx: s.cgap + 'px', setCgap: (e) => this.setState({ cgap: Number(e.target.value) }), pFitCss: s.pfit === 'Fill' ? 'cover' : 'contain',
        pSheen: s.pfinish === 'Glossy' ? 'inset 0 0 0 1px rgba(255,255,255,0.7)' : 'none',
        dSingle: !['Collage','Memorial photo','Photo album'].includes(s.service), dAlbum: s.service === 'Photo album', dNotAlbum: s.service !== 'Photo album', dCollage: s.service === 'Collage', dMemorial: s.service === 'Memorial photo',
        cLayouts: seg(['2 photos','3 photos','4 photos','6 photos'], 'clay'),
        cCount: s.cphotos.length,
        cPick: (e) => { this.read(e.target.files, (u) => this.setState(st => ({ cphotos: st.cphotos.concat([u]) }))); e.target.value = ''; },
        dDrop: (e) => { e.preventDefault(); if (s.service === 'Collage' || s.service === 'Photo album') this.read(e.dataTransfer.files, (u) => this.setState(st => ({ cphotos: st.cphotos.concat([u]) }))); else this.read(e.dataTransfer.files, addOne); },
        ...(() => {
          const n = parseInt(s.clay, 10);
          const cols = n === 2 ? '1fr' : (n === 3 ? '1fr 1fr' : (n === 4 ? '1fr 1fr' : '1fr 1fr 1fr'));
          const cells = Array.from({ length:n }, (_, i) => ({ n:i+1, src: s.cphotos[i] || '', has: !!s.cphotos[i], empty: !s.cphotos[i], row: (n === 3 && i === 0) ? 'span 2' : 'auto' }));
          return { cCols: cols, cCells: cells };
        })(),
        memName: s.dt1 || 'Full name', memDates: s.dt2 || '1948 – 2026',
        memFilter: s.dstyle === 'Classic' ? 'sepia(0.25)' : (s.dstyle === 'Minimal' ? 'grayscale(1)' : 'none'),
        albSizes: seg(['8×12','10×12','12×15'], 'albSize'), albPgOpts: seg(['20','30','40'], 'albPg'), albCount: s.cphotos.length,
        ...(() => { const spreads = Math.ceil(Number(s.albPg) / 2); const at = s.albAt; const ph = s.cphotos;
          const L = [[1],[2],[1,1],[3]]; const cols = ['1fr','1fr 1fr','1fr','1fr 1fr 1fr'];
          let k = 0; const pages = [0, 1].map(side => { const t = (at * 2 + side) % 4; const n = L[t].length > 1 ? L[t].length : L[t][0];
            const cells = Array.from({ length:n }, () => { const src = ph.length ? ph[(at * 3 + k++) % ph.length] : ''; return { src, has: !!src, empty: !src }; });
            return { cols: t === 2 ? '1fr' : cols[t], cells }; });
          const [aw, ah] = s.albSize.split('×').map(Number);
          return { albPages: pages, albCover: at === 0, albTitle: s.dt1 || 'Kavin & Nila', albSub: s.dt2 || s.albSize + '" · ' + s.albPg + ' pages', albRatio: (ah * 2) + '/' + aw,
            albLabel: at === 0 ? 'Cover' : 'Spread ' + at + ' of ' + spreads,
            albPrev: () => this.setState(st => ({ albAt: Math.max(0, st.albAt - 1) })), albNext: () => this.setState(st => ({ albAt: Math.min(spreads, st.albAt + 1) })) }; })(),
        fCustom: s.fcust, ...chipAs('fc', s.fcust), pCustom: s.pcust, ...chipAs('pc', s.pcust), cw: s.cw, chh: s.chh,
        customFrame: () => this.setState(st => ({ fcust: !st.fcust, placed:false })), customPrint: () => this.setState(st => ({ pcust: !st.pcust, placed:false })),
        setCw: (e) => this.setState({ cw: Math.min(72, Math.max(3, Number(e.target.value) || 3)) }), setCh: (e) => this.setState({ chh: Math.min(72, Math.max(3, Number(e.target.value) || 3)) }),
        dStyles: seg(['Classic','Modern','Minimal'], 'dstyle'), dSizes: seg(['4×6','5×7','8×12'], 'dsize'),
        dRatio: ({ '4×6':'4/6', '5×7':'5/7', '8×12':'8/12' })[s.dsize],
        dt1: s.dt1, dt2: s.dt2,
        setDt1: (e) => this.setState({ dt1: e.target.value }), setDt2: (e) => this.setState({ dt2: e.target.value }),
        drive: s.drive, setDrive: (e) => this.setState({ drive: e.target.value }),
        dnote: s.dnote, setDnote: (e) => this.setState({ dnote: e.target.value }),
        gtext: s.gtext, setGText: (e) => this.setState({ gtext: e.target.value }),
        gColors: seg(['Dark','Light','Accent'], 'gcol'), gPlaces: seg(['Top','Middle','Bottom'], 'gplace'),
        prodColors: seg(['White','Black','Navy'], 'pcol'),
        showProdColor: s.gift === 'T-shirt' || s.gift === 'Photo mug',
        prodColor: ({ White:'#FFFFFF', Black:'#1E1E1E', Navy:'#1F2A44' })[s.pcol],
        tSizes: ['S','M','L','XL','XXL'].map(k => ({ label:k, on:k === s.tsize, ...chip(k === s.tsize), pick: () => this.setState({ tsize:k }) })),
        gR: s.gift === 'T-shirt' ? '6px' : (s.gift === 'Photo mug' ? '10px' : '6px'),
        showGHint: !s.img,
        giftLine: s.gift + (s.gift === 'T-shirt' ? ' · ' + s.pcol + ' · ' + s.tsize : (s.gift === 'Photo mug' ? ' · ' + s.pcol : '')) + ' × ' + s.gq,
        ...(() => {
          const isD = s.mode === 'design';
          const text = isD ? [s.dt1, s.dt2].filter(Boolean).join('\n') : s.gtext;
          const sty = isD ? s.dstyle : 'Modern';
          const col = isD ? '#FFFFFF' : ({ Dark: ink, Light:'#FFFFFF', Accent: accent })[s.gcol];
          const place = isD ? 'Bottom' : s.gplace;
          return {
            hasOver: !!text, oText: text, oColor: col,
            oShadow: col === '#FFFFFF' ? '0 1px 8px rgba(0,0,0,0.55)' : '0 1px 2px rgba(255,255,255,0.6)',
            oTop: place === 'Top' ? '7%' : (place === 'Middle' ? '42%' : 'auto'), oBot: place === 'Bottom' ? '7%' : 'auto',
            oFont: sty === 'Classic' ? "Georgia, 'Times New Roman', serif" : "'Plus Jakarta Sans', system-ui, sans-serif",
            oWeight: sty === 'Minimal' ? '500' : '800', oSize: sty === 'Minimal' ? '13px' : (isD ? '22px' : '16px'),
            oTrack: sty === 'Minimal' ? '0.18em' : '0'
          };
        })(),
        gift: s.gift, gQty: s.gq,
        gPlus: () => this.setState(st => ({ gq: st.gq + 1 })), gMinus: () => this.setState(st => ({ gq: Math.max(1, st.gq - 1) })),
        gShirt: s.gift === 'T-shirt', gMug: s.gift === 'Photo mug', gCal: s.gift === 'Calendar', gDesk: s.gift === 'Desk frame' || s.gift === 'Double-side frame', gAlbum: s.gift === 'Photo album',
        deskFrames: s.gift === 'Double-side frame' ? [{ tilt:'rotate(-4deg)' },{ tilt:'rotate(4deg)' }] : [{ tilt:'none' }],
        deskGap: s.gift === 'Double-side frame' ? '6px' : '0px',
        calDays: Array.from({ length:35 }, (_, i) => { const n = i - 4; return { n: n > 0 && n <= 31 ? String(n) : '', bg: n === 14 ? soft : 'transparent' }; }),
        gPrice: s.gift === 'Double-side frame' ? rs(DBL * s.gq) : 'Price confirmed on WhatsApp',
        tabC: s.mode === 'design' ? ink : 'transparent', tabCfg: s.mode === 'design' ? '#FFFFFF' : ink,
        services: ['Photo album','Collage','Memorial photo','Photo restoration','Invitation & cards','Editing & retouch'].map(k => ({ label:k, on:k === s.service, ...chip(k === s.service), pick: () => this.setState({ service:k, placed:false }) })),
        service: s.service, out: s.out,
        outs: ['Digital file','Print it','Print & frame'].map(k => ({ label:k, bg: k === s.out ? '#FFFFFF' : 'transparent', pick: () => this.setState({ out:k, placed:false }) })),
        toFrame: () => this.setState({ mode:'frame', placed:false }), toPrints: () => this.setState({ mode:'prints', placed:false }),
        tabA: s.mode === 'frame' ? ink : 'transparent', tabAfg: s.mode === 'frame' ? '#FFFFFF' : ink,
        tabB: s.mode === 'prints' ? ink : 'transparent', tabBfg: s.mode === 'prints' ? '#FFFFFF' : ink,
        over,
        dropOne: (e) => { e.preventDefault(); this.read(e.dataTransfer.files, addOne); },
        pickOne: (e) => { this.read(e.target.files, addOne); e.target.value = ''; },
        dropMany: (e) => { e.preventDefault(); this.read(e.dataTransfer.files, addMany); },
        pickMany: (e) => { this.read(e.target.files, addMany); e.target.value = ''; },
        fills: ['Photo','Frame only'].map(k => ({ label:k, on:k === s.fill, bg: k === s.fill ? '#FFFFFF' : 'transparent', pick: () => this.setState({ fill:k, placed:false }) })),
        fill: s.fill, needsUpload: s.fill !== 'Frame only',
        showCert: false, showEmpty: s.mode === 'frame' && s.fill === 'Frame only',
        showDrop: !s.img && !(s.mode === 'frame' && s.fill !== 'Photo'),
        img: s.img, hasQ: s.mode === 'frame' && !!s.img && s.fill === 'Photo' && s.iw > 0,
        ...(() => { const [w0, h0] = s.size.split('×').map(Number); const need = Math.max(w0, h0), have = Math.max(s.iw || 0, s.ih || 0), dpi = have / need;
          const ok = dpi >= 240 ? 2 : (dpi >= 150 ? 1 : 0);
          return { qMsg: ['This photo is a little small for ' + s.size + '" — try a smaller size, or send us the original', 'Looks good at ' + s.size + '"', 'Lovely — sharp and clear at ' + s.size + '"'][ok] + ' (' + (s.iw || 0) + '×' + (s.ih || 0) + ' px)', qDot: ['#D64545','#E0A100','#2E9E5B'][ok], qBg: ['#FDECEC','#FFF6DB','#E7F6EE'][ok] }; })(),
        hasImg: !!s.img && !(s.mode === 'frame' && s.fill === 'Frame only'), noImg: !s.img, uploadLabel: s.img ? 'Change file' : 'Upload a photo',
        ratio, fDim: s.fw ? 'width:' + s.fw + 'px; height:' + s.fh + 'px;' : (s.land ? 'width:100%; max-height:100%;' : 'height:100%; max-width:100%;'), fAlign: 'center', fPad: '0 0 34px',
        showPopCorner: s.kind === 'Glass' && s.pop > 0, popKey: s.pop,
        readyBy: (() => { const d = new Date(); const L = s.mode === 'frame' ? (s.kind === 'Glass' ? 2 : 1) : (s.mode === 'prints' ? 0 : 2); d.setDate(d.getDate() + L); if (L === 0) return 'today'; return d.toLocaleDateString('en-GB', { weekday:'short', day:'numeric', month:'short' }); })(),
        kindNo: s.kind === 'Glass' ? 'Border no. ' + b.code + ' · Glass' : 'Duro', noTools: !(!!s.img && s.fill === 'Photo') && s.kind === 'Glass',
        bwPx: bw + 'px', fpadPx: (bw + matPx) + 'px', bstrip: strip(b.code), bcorner: corner(b.code),
        bdesc: (WL[b.w] || '') + ' · ' + (b.name || ''),
        ...(() => {
          const short = Math.min(rw, rh), lim = this.maxBorder(short), mi = MAT_IN[s.mat] || 0;
          const ow = Math.round((rw + 2 * bwIn + 2 * mi) * 2) / 2, oh = Math.round((rh + 2 * bwIn + 2 * mi) * 2) / 2;
          const fmt = n => String(n).replace('.5', '½');
          const heavy = bwIn > lim;
          return {
            bwLabel: WL[b.w] || (bwIn + ' inch'),
            bwExplain: 'The border number is the wooden moulding around your photo. ' + (WL[b.w] || bwIn + ' inch') + ' is how wide it is on each side, so it adds ' + fmt(bwIn * 2) + ' inches to the width and the height. Your photo stays ' + (s.fcust ? s.cw + '×' + s.chh : s.size) + '.',
            outerSize: s.land ? fmt(oh) + '×' + fmt(ow) : fmt(ow) + '×' + fmt(oh),
            bwHeavy: heavy,
            bwWarn: heavy ? 'This border is too wide for a ' + (s.fcust ? s.cw + '×' + s.chh : s.size) + ' photo. It will look heavier than the picture. For this size choose a border of ' + (WL[String(lim)] || lim + ' inch') + ' or less, or pick a bigger size.' : ''
          };
        })(),
        matOpts: seg(['None','Thin','Wide'], 'mat'),
        isGlass: s.kind === 'Glass', isDuro: s.kind === 'Duro',
        frameShadow: s.kind === 'Glass' ? '0 24px 48px rgba(14,26,43,0.28)' : '0 24px 48px rgba(14,26,43,0.28), 6px 6px 0 #2A2A2A',
        glassShine: s.kind === 'Glass' ? 'inset 0 0 0 1px rgba(255,255,255,0.6), inset 40px -40px 80px rgba(255,255,255,0.18)' : 'none',
        bno: b.code, size: s.fcust ? s.cw + '×' + s.chh : s.size, kind: s.kind,
        borders: B.map((x, i) => ({ no: x.code, wl: WL[x.w] || '', heavy: Number(x.w || 0.75) > this.maxBorder(Math.min(rw, rh)), strip: strip(x.code), on: i === bi, ring: i === bi ? ink : '#E5E7EB',
          pick: () => { this.setState(st => ({ border:i, placed:false, pop: st.pop + 1 })); clearTimeout(this._pt); this._pt = setTimeout(() => this.setState({ pop:0 }), 2600); } })),
        ...(() => {
          const SG0 = { Small:['4×6','5×7','6×8','6×10','8×10'], Medium:['8×12','10×12','10×15','12×15','12×18'], Large:['16×20','16×24','20×30','24×36'] };
          const T = s.kind === 'Glass' ? G : D;
          const SG = {}; Object.keys(SG0).forEach(k => { SG[k] = SG0[k].filter(z => T[z] != null); });
          const R = { Small:'up to 8×10', Medium:'8×12 – 12×18', Large:'16×20 and up' };
          const grp = s.sgroup || Object.keys(SG).find(k => SG[k].includes(s.size)) || 'Medium';
          return {
            sGroups: Object.keys(SG).map(k => ({ label:k, range:R[k], on:k === grp, bg: k === grp ? '#FFFFFF' : 'transparent',
              pick: () => this.setState({ sgroup:k, size: SG[k].includes(s.size) ? s.size : SG[k][Math.floor(SG[k].length/2)], placed:false }) })),
            sizes: SG[grp].map(k => ({ label:k + '"', on:k === s.size && !s.fcust, ...chip(k === s.size && !s.fcust), pick: () => this.setState({ size:k, fcust:false, placed:false }) }))
          };
        })(),
        portrait: () => this.setState({ land:false }), landscape: () => this.setState({ land:true, pop:0 }),
        isPort: !s.land, isLand: s.land,
        pBg: s.land ? 'transparent' : ink, pFg: s.land ? ink : '#FFFFFF', lBg: s.land ? ink : 'transparent', lFg: s.land ? '#FFFFFF' : ink,
        fBri: s.fb, fCon: s.fc, fZoom: s.fz, fBW: s.fbw, fNote: s.fnote,
        fFilter: 'brightness(' + s.fb / 100 + ') contrast(' + s.fc / 100 + ') grayscale(' + (s.fbw ? 1 : 0) + ')',
        fTransform: 'translate(' + s.fx + '%, ' + s.fy + '%) scale(' + s.fz / 100 + ') rotate(' + (s.rot + s.fstr) + 'deg)',
        fFit: s.ffit === 'Fill frame' ? 'cover' : 'contain', fStr: s.fstr,
        setStr: (e) => this.setState({ fstr: Number(e.target.value) }),
        rotL: () => this.setState(st => ({ rot: st.rot - 90 })), rotR: () => this.setState(st => ({ rot: st.rot + 90 })),
        cropOpts: ['Fill frame','Whole photo'].map(k => ({ label:k, on:k === s.ffit, ...chip(k === s.ffit), pick: () => this.setState({ ffit:k }) })),
        ...(() => { const BG = { Original:'', White:'#FFFFFF', Grey:'#C9CDD4', Blue:'#3B6FB6', Black:'#111111' };
          return { bgOpts: Object.keys(BG).map(k => ({ label:k, on:k === s.bgc, ring: k === s.bgc ? ink : '#D5D9E0', sw: BG[k] || 'linear-gradient(135deg,#F4C9A8,#8FA9C9)', pick: () => this.setState({ bgc:k }) })),
            hasBgMock: s.bgc !== 'Original' && !!s.img, bgOverlay: s.bgc === 'Original' ? 'none' : 'radial-gradient(ellipse 42% 58% at 50% 52%, transparent 62%, ' + BG[s.bgc] + ' 86%)' }; })(),
        ...chipAs('bw', s.fbw),
        setBri: (e) => this.setState({ fb: Number(e.target.value) }), setCon: (e) => this.setState({ fc: Number(e.target.value) }),
        setZoom: (e) => this.setState({ fz: Number(e.target.value) }), toggleBW: () => this.setState(st => ({ fbw: !st.fbw })),
        mvL: () => this.setState(st => ({ fx: Math.max(-30, st.fx - 5) })), mvR: () => this.setState(st => ({ fx: Math.min(30, st.fx + 5) })),
        mvU: () => this.setState(st => ({ fy: Math.max(-30, st.fy - 5) })), mvD: () => this.setState(st => ({ fy: Math.min(30, st.fy + 5) })),
        fReset: () => this.setState({ fb:100, fc:100, fz:100, fbw:false, fx:0, fy:0, rot:0, fstr:0, ffit:'Fill frame', bgc:'Original' }),
        setNote: (e) => this.setState({ fnote: e.target.value }),
        dateLabel: s.get === 'Collect at GLO' ? 'Pick a collection day' : 'Pick a delivery day',
        dates: dl.map(x => { const on = x.i === s.dsel;
          return { dow: x.i === 0 && x.lead === 0 ? 'Today' : x.d.toLocaleDateString('en-GB', { weekday:'short' }), day: x.d.toLocaleDateString('en-GB', { day:'numeric', month:'short' }), hrs: x.short ? '10–6' : '9–7', on, ...chip(on), pick: () => this.setState({ dsel:x.i, placed:false }) }; }),
        glass: () => this.setState({ kind:'Glass', placed:false }), duro: () => this.setState({ kind:'Duro', placed:false }),
        gBg: s.kind === 'Glass' ? '#FFFFFF' : 'transparent', gFg: ink, dBg: s.kind === 'Duro' ? '#FFFFFF' : 'transparent', dFg: ink,
        getOpts: seg(['Collect at GLO','Deliver to me'], 'get'),
        isDeliver: s.get !== 'Collect at GLO',
        rideOpts: ['Uber','PickMe'].map(k => ({ label:k, on:k === s.ride, ...chip(k === s.ride), pick: () => this.setState({ ride:k }) })),
        getNote: s.get === 'Collect at GLO' ? '118A Galle Road, Wellawatte (ground floor) — we message you when it is ready.' : 'Sent by ' + s.ride + '. The charge depends on the size and distance — we confirm it with you before sending.',
        handoff: s.get === 'Collect at GLO' ? 'We will message you when it is ready to collect.' : 'We will message you to confirm the address and the ' + s.ride + ' charge.',
        price: s.fcust ? 'Price on WhatsApp' : rs((s.kind === 'Glass' ? G : D)[s.size] || 0),
        cName: s.cName, cPhone: s.cPhone, cEmail: s.cEmail, cAddr: s.cAddr,
        setCName: e => this.setState({ cName: e.target.value, err: '' }), setCPhone: e => this.setState({ cPhone: e.target.value, err: '' }),
        setCEmail: e => this.setState({ cEmail: e.target.value }), setCAddr: e => this.setState({ cAddr: e.target.value, err: '' }),
        hasErr: !!s.err, err: s.err, sending: s.sending, sendOp: s.sending ? '0.7' : '1',
        newOrder: () => { this.setState({ placed: false, orderNo: '', mode: 'frame' }); const el = document.getElementById('top'); if (el) el.scrollIntoView({ behavior: 'smooth' }); },
        placedLine: s.placedLine, placedPhone: s.placedPhone,
        ...(() => {
          const unitP = (s.kind === 'Glass' ? G : D)[s.size];
          const edits = [s.fb !== 100 && 'brightness ' + s.fb + '%', s.fc !== 100 && 'contrast ' + s.fc + '%', s.fz !== 100 && 'zoom ' + s.fz + '%', s.fbw && 'black & white',
            (s.fx || s.fy) && 'moved ' + s.fx + '/' + s.fy, (s.rot || s.fstr) && 'rotate ' + (s.rot + s.fstr) + '°', s.ffit !== 'Fill frame' && 'whole photo', s.bgc !== 'Original' && 'background ' + s.bgc].filter(Boolean).join(', ');
          const cur = () => {
            if (s.mode === 'prints') return { type:'print', title: (s.photos.length ? pq : 0) + ' prints · ' + (s.pcust ? 'custom size' : s.psize + '"'), sub: s.pfinish + ' paper', p: s.pcust ? null : (s.photos.length ? pq * unit : 0), img: (s.photos[0] || {}).src || '', lead:0,
              files: s.photos.map(p => ({ url: p.src, qty: p.qty })), spec: { type:'print', size: s.psize, custom: s.pcust, finish: s.pfinish, pbw: s.pbw, pbc: s.pbc, fit: s.pfit } };
            if (s.mode === 'design') return { type:'design', title: s.service, sub: s.service === 'Photo album' ? s.albSize + '" · ' + s.albPg + ' pages · ' + s.cphotos.length + ' photos' : s.dstyle + ' · ' + s.dsize + ' · ' + s.out, p:null, img: s.img || s.cphotos[0] || '', lead:2,
              files: (['Collage','Photo album'].includes(s.service) ? s.cphotos : [s.img]).filter(Boolean).map(u => ({ url: u })),
              spec: { type:'design', service: s.service, style: s.dstyle, dsize: s.dsize, out: s.out, t1: s.dt1, t2: s.dt2, note: s.dnote, albSize: s.albSize, albPg: s.albPg,
                drive: s.service === 'Photo album' ? s.drive : '', layout: s.service === 'Collage' ? s.clay + ', gap ' + s.cgap : '' } };
            if (s.mode === 'gift') return { type:'gift', title: s.gift + ' × ' + s.gq, sub: s.gtext || 'Photo gift', p: s.gift === 'Double-side frame' ? DBL * s.gq : null, img: s.img, lead:2,
              files: s.img ? [{ url: s.img }] : [], spec: { type:'gift', gift: s.gift, qty: s.gq, text: s.gtext, tcol: s.gcol, tplace: s.gplace, pcol: s.pcol, tsize: s.tsize } };
            return { type:'frame', kind:s.kind, title: s.kind + ' frame ' + (s.fcust ? s.cw + '×' + s.chh + ' custom' : s.size) + '"', sub: (s.kind === 'Glass' ? 'Border no. ' + b.code : 'Duro board') + ' · ' + s.mat + ' white border',
              code: s.kind === 'Glass' ? b.code : '', img: s.fill === 'Photo' ? s.img : '', p: s.fcust ? null : unitP, lead: s.kind === 'Glass' ? 2 : 1,
              files: s.fill === 'Photo' && s.img ? [{ url: s.img, w: s.iw, h: s.ih }] : [],
              spec: { type:'frame', kind: s.kind, size: s.size, custom: s.fcust, cw: s.cw, ch: s.chh, land: s.land, border: s.kind === 'Glass' ? b.code : '', mat: s.mat, fill: s.fill, note: s.fnote, edits: s.fill === 'Photo' && s.img ? edits : '' } };
          };
          const list = s.basket;
          const frames = list.filter(x => x.type === 'frame' && x.p != null), nF = list.filter(x => x.type === 'frame').length;
          const pct = nF >= 5 ? 10 : (nF >= 3 ? 5 : 0);
          const fSum = frames.reduce((t, x) => t + x.p, 0), other = list.filter(x => x.type !== 'frame' && x.p != null).reduce((t, x) => t + x.p, 0);
          const quotes = list.filter(x => x.p == null).length;
          const sub = fSum + other, tot = Math.round(fSum * (100 - pct) / 100) + other;
          const resetFrame = { img:'', fb:100, fc:100, fz:100, fbw:false, fx:0, fy:0, fnote:'', rot:0, fstr:0, bgc:'Original', iw:0, ih:0 };
          const resetMode = { prints: { photos: [] }, design: { img: '', cphotos: [], dnote: '', drive: '' }, gift: { img: '', gq: 1 } };
          const need = () => {
            if (s.mode === 'frame' && s.fill === 'Photo' && !s.img) return 'Please add your photo first, or choose Frame only.';
            if (s.mode === 'frame' && !s.fcust && unitP == null) return 'Please choose a size.';
            if (s.mode === 'prints' && !s.photos.length) return 'Please add the photos you want printed.';
            if (s.mode === 'design' && s.service === 'Photo album' && !s.cphotos.length && !/^https:\/\//.test(s.drive)) return 'Please add your photos or paste a Google Drive link.';
            if (s.mode === 'design' && s.service !== 'Photo album' && s.service !== 'Collage' && !s.img) return 'Please add the photo to work on.';
            if (s.mode === 'design' && s.service === 'Collage' && !s.cphotos.length) return 'Please add the photos for the collage.';
            if (s.mode === 'gift' && !s.img) return 'Please add the photo for the gift.';
            return '';
          };
          const nd = need();
          return { fSub: rs(sub), fTotal: rs(tot), hasDisc: pct > 0, hasBasket: list.length > 0, bCount: list.length === 1 ? '1 item' : list.length + ' items',
            totLabel: list.length + (list.length === 1 ? ' item' : ' items') + (pct ? ' · ' + pct + '% off frames' : (nF > 0 && nF < 3 ? ' · add ' + (3 - nF) + ' more frame' + (3 - nF > 1 ? 's' : '') + ' to save 5%' : '')) + (quotes ? ' · ' + quotes + ' priced on WhatsApp' : ''),
            justAdded: s.justAdded, orderNo: s.orderNo, addMsg: nd,
            basketItems: list.map((x, i) => ({ title: x.title, sub: x.sub, price: x.p == null ? 'Quote' : rs(x.p), thumb:x.img, hasThumb: !!x.img,
              pad: x.type === 'frame' ? '5px' : '0', frameBg: x.type === 'frame' ? (x.code ? 'url(' + strip(x.code) + ') center / auto 100%' : '#2A2A2A') : soft,
              remove: () => this.setState(st => ({ basket: st.basket.filter((_, j) => j !== i), placed:false })) })),
            addBasket: () => {
              if (nd) return this.setState({ err: '', justAdded: false, addErr: nd });
              this.setState(st => ({ basket: [...st.basket, cur()], ...(st.mode === 'frame' ? resetFrame : (resetMode[st.mode] || {})), justAdded:true, addErr:'', placed:false }));
              setTimeout(() => GLO.main && GLO.main.update(), 0);
            },
            hasAddErr: !!s.addErr, addErr: s.addErr,
            fOrder: () => this.place(),
            orderBtn: s.sending ? (s.sendMsg || 'Sending…') : 'Place order · ' + rs(tot) + (quotes ? ' + quotes' : ''),
            checking: s.checking && list.length > 0, notChecking: !s.checking, checkout: () => this.setState({ checking:true }),
            proof: s.proof, toggleProof: () => this.setState(st => ({ proof: !st.proof })) };
        })(),
        placed: !!s.orderNo,
        photos: shown.map((p, i) => ({ n:i+1, src:p.src, has:!!p.src, qty:p.qty,
          plus: () => this.setState(st => ({ photos: (st.photos.length ? st.photos : shown).map((q, j) => j === i ? { ...q, qty:q.qty + 1 } : q) })),
          minus: () => this.setState(st => ({ photos: (st.photos.length ? st.photos : shown).map((q, j) => j === i ? { ...q, qty:Math.max(1, q.qty - 1) } : q) })) })),
        psizes: Object.keys(P).map(k => ({ label:k, on:k === s.psize && !s.pcust, ...chip(k === s.psize && !s.pcust), pick: () => this.setState({ psize:k, pcust:false, placed:false }) })),
        psize: s.pcust ? 'custom' : s.psize,
        pcount: s.photos.length ? pq : 0, pphotos: s.photos.length,
        bulkNote: s.psize === '4×6' ? (pq >= 51 ? '51 or more 4×6 prints: ' + rs(BULK) + ' each.' : '4×6 drops to ' + rs(BULK) + ' each from 51 prints.') : rs(unit || 0) + ' each.',
        ptotal: s.pcust ? 'Price on WhatsApp' : rs(s.photos.length ? pq * unit : 0)
      };
    }
  }
  window.GLOBuilder = Builder;
})();
