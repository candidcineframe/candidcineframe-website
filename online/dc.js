/* GLO online — a tiny renderer for the approved design templates.
   Templates use {{path}} holes, <sc-if value>, <sc-for list as>, <dc-import name> and
   on* handlers, exactly as in the Claude Design source. Each component is a class with
   renderVals() and setState(); re-renders patch the page in place so typing and
   sliders keep their focus. */
(function () {
  'use strict';
  const EVENTS = { onclick: 'click', oninput: 'input', onchange: 'change', ondragover: 'dragover', ondrop: 'drop', onkeydown: 'keydown', onsubmit: 'submit' };
  const PROPS = new Set(['value', 'checked']);
  const BOOL = new Set(['disabled', 'checked', 'required']);
  const HOLE = /\{\{\s*([^}]+?)\s*\}\}/g;
  const registry = {};

  function lookup(scope, expr) {
    expr = expr.trim();
    if (expr === 'true') return true;
    if (expr === 'false') return false;
    const parts = expr.split('.');
    let v = scope;
    for (const p of parts) { if (v == null) return undefined; v = v[p]; }
    return v;
  }
  function single(str) { const m = /^\s*\{\{\s*([^}]+?)\s*\}\}\s*$/.exec(str); return m ? m[1] : null; }
  function interp(str, scope) {
    return str.replace(HOLE, (_, e) => { const v = lookup(scope, e); return v == null || v === false ? (v === false ? 'false' : '') : String(v); });
  }
  function withVar(scope, name, val) { const s = Object.create(scope); s[name] = val; return s; }

  class DCLogic {
    constructor(props) { this.props = props || {}; this.state = {}; this._host = null; this._q = false; }
    setState(u) {
      const patch = typeof u === 'function' ? u(this.state) : u;
      this.state = Object.assign({}, this.state, patch);
      this.update();
    }
    update() {
      if (this._q || !this._host) return; this._q = true;
      queueMicrotask(() => { this._q = false; this.render(); });
    }
    renderVals() { return {}; }
    render() {
      if (!this._host) return;
      const tpl = registry[this.constructor.dcName];
      const vals = this.renderVals();
      const frag = document.createDocumentFragment();
      build(tpl.content, vals, frag);
      morphChildren(this._host, frag);
      mountPending(this._host);
      if (this.didRender) this.didRender();
    }
    mount(host) { this._host = host; host.__inst = this; this.render(); }
  }

  // Build fresh nodes from a template node list
  function build(src, scope, out) {
    for (const n of Array.from(src.childNodes)) {
      if (n.nodeType === 3) { out.appendChild(document.createTextNode(n.nodeValue.indexOf('{{') >= 0 ? interp(n.nodeValue, scope) : n.nodeValue)); continue; }
      if (n.nodeType !== 1) continue;
      const tag = n.localName;
      if (tag === 'helmet') continue;
      if (tag === 'sc-if') { if (lookup(scope, single(n.getAttribute('value')) || 'false')) build(n, scope, out); continue; }
      if (tag === 'sc-for') {
        const list = lookup(scope, single(n.getAttribute('list')) || '') || [];
        const as = n.getAttribute('as') || 'item';
        list.forEach((it, i) => build(n, withVar(withVar(scope, as, it), as + 'Index', i), out));
        continue;
      }
      if (tag === 'dc-import') {
        const host = document.createElement('div');
        const props = {};
        for (const a of Array.from(n.attributes)) {
          if (a.name === 'name' || a.name.startsWith('hint-')) continue;
          const e = single(a.value); props[a.name] = e ? lookup(scope, e) : interp(a.value, scope);
        }
        host.setAttribute('data-dc', n.getAttribute('name'));
        host.style.cssText = 'width:100%;height:100%';
        host.__props = props;
        out.appendChild(host); continue;
      }
      const el = n.namespaceURI && n.namespaceURI !== 'http://www.w3.org/1999/xhtml'
        ? document.createElementNS(n.namespaceURI, n.localName) : document.createElement(n.localName);
      el.__h = null; el.__p = null;
      for (const a of Array.from(n.attributes)) {
        const name = a.name;
        if (name.startsWith('hint-')) continue;
        const e = single(a.value);
        if (EVENTS[name]) { const fn = e ? lookup(scope, e) : null; if (typeof fn === 'function') (el.__h || (el.__h = {}))[EVENTS[name]] = fn; continue; }
        let v = e ? lookup(scope, e) : (a.value.indexOf('{{') >= 0 ? interp(a.value, scope) : a.value);
        if (PROPS.has(name) && (n.localName === 'input' || n.localName === 'textarea' || n.localName === 'select')) {
          (el.__p || (el.__p = {}))[name] = name === 'checked' ? !!v : (v == null ? '' : String(v));
          if (name === 'checked') { if (v) el.setAttribute('checked', ''); }
          continue;
        }
        if (BOOL.has(name)) { if (v && v !== 'false') el.setAttribute(name, ''); continue; }
        if (v == null || v === false && !name.startsWith('aria-')) continue;
        el.setAttribute(name, String(v));
      }
      if (n.localName === 'template') { out.appendChild(el); continue; }
      build(n.content || n, scope, el);
      out.appendChild(el);
    }
  }

  function listen(el) {
    if (el.__l) return; el.__l = true;
    for (const t of Object.values(EVENTS)) el.addEventListener(t, ev => { const f = el.__h && el.__h[t]; if (f) f(ev); });
  }
  function applyProps(el) {
    if (!el.__p) return;
    for (const [k, v] of Object.entries(el.__p)) {
      if (k === 'value') { if (el.type !== 'file' && el.value !== v) el.value = v; }
      else if (k === 'checked') { if (el.checked !== v) el.checked = v; }
    }
  }
  function sameKind(a, b) {
    if (a.nodeType !== b.nodeType) return false;
    if (a.nodeType !== 1) return true;
    if (a.localName !== b.localName || a.namespaceURI !== b.namespaceURI) return false;
    if (a.getAttribute('data-key') !== b.getAttribute('data-key')) return false;
    if (a.getAttribute('data-dc') !== b.getAttribute('data-dc')) return false;
    if (a.localName === 'input' && (a.getAttribute('type') || '') !== (b.getAttribute('type') || '')) return false;
    return true;
  }
  function morphEl(old, nw) {
    if (nw.hasAttribute && nw.hasAttribute('data-dc')) {
      if (old.__inst) { old.__inst.props = nw.__props; old.__inst.update(); } else { old.__props = nw.__props; }
      return;
    }
    for (const a of Array.from(old.attributes)) if (!nw.hasAttribute(a.name)) old.removeAttribute(a.name);
    for (const a of Array.from(nw.attributes)) if (old.getAttribute(a.name) !== a.value) old.setAttribute(a.name, a.value);
    old.__h = nw.__h; old.__p = nw.__p;
    if (old.__h) listen(old);
    morphChildren(old, nw);
    applyProps(old);
  }
  function morphChildren(parent, src) {
    const a = Array.from(parent.childNodes), b = Array.from(src.childNodes);
    let i = 0;
    for (; i < b.length; i++) {
      const o = a[i], n = b[i];
      if (o && sameKind(o, n)) {
        if (o.nodeType === 1) morphEl(o, n); else if (o.nodeValue !== n.nodeValue) o.nodeValue = n.nodeValue;
      } else {
        if (n.nodeType === 1) prepare(n);
        if (o) parent.replaceChild(n, o); else parent.appendChild(n);
      }
    }
    for (; i < a.length; i++) parent.removeChild(a[i]);
  }
  function prepare(el) {
    if (el.__h) listen(el);
    applyProps(el);
    for (const c of Array.from(el.childNodes)) if (c.nodeType === 1 && !c.hasAttribute('data-dc')) prepare(c);
  }
  function mountPending(root) {
    for (const h of Array.from(root.querySelectorAll('[data-dc]'))) {
      if (h.__inst) continue;
      // only mount hosts that belong to this component (not inside a child component)
      const C = registry[h.getAttribute('data-dc')];
      if (!C || !C.cls) continue;
      const inst = new C.cls(h.__props || {});
      inst.mount(h);
    }
  }

  async function define(name, cls, url) {
    const t = document.createElement('template');
    t.innerHTML = await (await fetch(url, { cache: 'no-cache' })).text();
    registry[name] = { content: t.content, cls };
    cls.dcName = name;
  }
  window.DCLogic = DCLogic;
  window.DC = { define, mount(name, host, props) { const inst = new registry[name].cls(props || {}); inst.mount(host); return inst; } };
})();
