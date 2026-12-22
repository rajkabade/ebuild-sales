/*
 * E Build Sales, web version for iPhone (and any phone): add it to the home screen from Safari.
 * Same Google script, sheet and personal codes as the Android app (drive/Code.gs). Data waits on the phone
 * (IndexedDB) until the script has it, and uploads whenever the app is open and online.
 */
'use strict';
const VERSION = '1.0';

// ---------- choices (same as the Android app) ----------
const TYPES = ['Architect', 'Contractor', 'Builder / developer', 'School / college', 'Hospital', 'Commercial / office', 'Homeowner', 'Dealer', 'Government', 'Other'];
const PRODUCTS = ['Ready wall partitions', 'Cement boards', 'Wall cladding', 'Roofing', 'Ceilings', 'Decorative panels', 'Heat insulation', 'PUF / prefab'];
const STAGES = ['New lead', 'Contacted', 'Site visit done', 'Quotation sent', 'Negotiation', 'Won', 'Lost', 'On hold'];
const SOURCES = ['Cold visit', 'Google Maps', 'IndiaMART', 'Referral', 'Architect', 'Contractor', 'Instagram', 'Website', 'Walk-in', 'Phone enquiry', 'Other'];
const PURPOSES = ['First meeting', 'Follow-up', 'Site measurement', 'Quotation discussion', 'Sample / demo', 'Work in progress', 'Payment collection', 'Complaint / service', 'Other'];
const EDITABLE = ['name', 'company', 'type', 'phone', 'phone2', 'email', 'address', 'city', 'products', 'requirement', 'area', 'value', 'stage', 'source', 'assigned', 'next', 'notes', 'lat', 'lon'];
const CODE = /(https:\/\/script\.google\.com\/(?:a\/macros\/[^/#?\s]+|macros)\/s\/[\w-]+\/exec|http:\/\/(?:localhost|127\.0\.0\.1):\d+\/macros\/s\/[\w-]+\/exec)#([0-9a-f]{64})/;

// ---------- icons (Material Design paths) ----------
const ICON = {
  back: 'M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z',
  home: 'M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z',
  person: 'M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z',
  visits: 'M19 3h-4.18C14.4 1.84 13.3 1 12 1s-2.4.84-2.82 2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 0c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm-2 14l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z',
  menu: 'M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z',
  camera: 'M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4zM9 2 7.17 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2h-3.17L15 2H9zm3 15c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5z',
  gallery: 'M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z',
  pin: 'M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 0 1 0-5 2.5 2.5 0 0 1 0 5z',
  cloud: 'M19.35 10.04A7.49 7.49 0 0 0 12 4C9.11 4 6.6 5.64 5.35 8.04A5.994 5.994 0 0 0 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96zM14 13v4h-4v-4H7l5-5 5 5h-3z',
  call: 'M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z',
  chat: 'M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z',
  map: 'M21.71 11.29l-9-9a.996.996 0 0 0-1.41 0l-9 9a.996.996 0 0 0 0 1.41l9 9c.39.39 1.02.39 1.41 0l9-9a.996.996 0 0 0 0-1.41zM14 14.5V12h-4v3H8v-4c0-.55.45-1 1-1h5V7.5l3.5 3.5-3.5 3.5z',
  edit: 'M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a.996.996 0 0 0 0-1.41l-2.34-2.34a.996.996 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z',
  add: 'M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z',
  sheet: 'M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 6h-8v2h8v2h-8v2h8v2h-8v2H9v-2H5v-2h4v-2H5v-2h4V9H5V7h14v2z',
  search: 'M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z',
};
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[n]}"/></svg>`;
const h = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = s => document.querySelector(s);
const uuid = () => crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); });

// ---------- storage: IndexedDB (photos are kept as pictures, not text) ----------
const dbp = new Promise((ok, no) => {
  const r = indexedDB.open('ebuild-sales', 1);
  r.onupgradeneeded = () => { r.result.createObjectStore('kv'); r.result.createObjectStore('visits', { keyPath: 'id' }); };
  r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
});
function idb(store, mode, fn) {
  return dbp.then(db => new Promise((ok, no) => {
    const t = db.transaction(store, mode), s = t.objectStore(store);
    let out; const q = fn(s); if (q) q.onsuccess = () => { out = q.result; };
    t.oncomplete = () => ok(out); t.onerror = () => no(t.error); t.onabort = () => no(t.error);
  }));
}
const kv = {
  get: k => idb('kv', 'readonly', s => s.get(k)),
  set: (k, v) => idb('kv', 'readwrite', s => s.put(v, k)),
  del: k => idb('kv', 'readwrite', s => s.delete(k)),
};
const visitsDb = {
  all: () => idb('visits', 'readonly', s => s.getAll()),
  put: v => idb('visits', 'readwrite', s => s.put(v)),
  del: id => idb('visits', 'readwrite', s => s.delete(id)),
  clear: () => idb('visits', 'readwrite', s => s.clear()),
};

// ---------- state ----------
const S = {
  conn: null,            // {url, key, name, role, sheet}
  clients: [],           // the sheet's list, as last read
  dirty: {},             // id -> {client, base}: edits not yet sent
  visits: [],            // this phone's visits, newest first
  draft: null,           // the visit being filled in
  lastSync: 0, syncError: '', syncing: false,
  team: null, history: null,   // from the sheet
  tab: 'home', stack: [],
};
const owner = () => S.conn && S.conn.role === 'owner';
const allClients = () => {
  const m = new Map(S.clients.map(c => [c.id, c]));
  Object.values(S.dirty).forEach(d => m.set(d.client.id, d.client));
  return [...m.values()].sort((a, b) => title(a).toLowerCase().localeCompare(title(b).toLowerCase()));
};
const client = id => allClients().find(c => c.id === id);
const title = c => (c.company || c.name || 'Unnamed client').trim();
const waiting = () => S.visits.filter(v => !v.sent).length;

async function load() {
  [S.conn, S.clients, S.dirty, S.draft, S.lastSync, S.syncError] = await Promise.all(['conn', 'clients', 'dirty', 'draft', 'lastSync', 'syncError'].map(kv.get));
  S.clients ||= []; S.dirty ||= {}; S.lastSync ||= 0; S.syncError ||= '';
  S.visits = (await visitsDb.all()).sort((a, b) => b.time - a.time);
}
const saveDraft = () => S.draft ? kv.set('draft', Object.assign(S.draft, { touched: Date.now() })) : kv.del('draft');
const emptyDraft = () => ({ id: uuid(), clientId: '', clientName: '', company: '', purpose: 'Follow-up', note: '', stage: '', next: '', photos: [] });

// ---------- talking to the Google script ----------
class Fail extends Error { constructor(code, msg, retry) { super(msg); this.code = code; this.retry = !!retry; } }
async function ask(url, body) {
  let r;
  try { r = await fetch(url, { method: 'POST', body: JSON.stringify(body), headers: { 'Content-Type': 'text/plain;charset=utf-8' }, redirect: 'follow', cache: 'no-store' }); }
  catch (e) { throw new Fail('offline', 'No internet. Visits wait on the phone and go when it is online and the app is open.', true); }
  let a;
  try { a = await r.json(); } catch (e) { throw new Fail('script', 'Google didn\'t answer as expected. Ask Amit to check the script is deployed with access for "Anyone".', true); }
  if (a.ok) return a;
  if (a.error === 'key') throw new Fail('key', 'This connection code no longer works. Ask Amit for a new code.');
  if (a.error === 'busy') throw new Fail('busy', 'Google is busy. The app tries again by itself.', true);
  throw new Fail(a.error, 'The Google script reported a problem: ' + (a.detail || a.error), true);
}
const call = (action, extra = {}) => ask(S.conn.url, { key: S.conn.key, action, ...extra });

async function connect(code) {
  const m = CODE.exec(code.replace(/\s+/g, ''));
  if (!m) throw new Fail('code', 'That isn\'t a connection code. Copy all of it, from https:// to the end.');
  const a = await ask(m[1], { key: m[2], action: 'hello' });
  S.conn = { url: m[1], key: m[2], name: a.name, role: a.role, sheet: a.sheet || '' };
  await kv.set('conn', S.conn);
}

const toB64 = blob => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = () => no(r.error); r.readAsDataURL(blob); });
function changes(c, base) { const f = {}; EDITABLE.forEach(k => { if (!base || (base[k] || '') !== (c[k] || '')) f[k] = c[k] || ''; }); return f; }

/** Sends client edits, then each waiting visit (photos first, then the row), then reads the client list back. */
async function sync(quiet = true) {
  if (!S.conn || S.syncing) return;
  S.syncing = true; bgRender();
  try {
    for (const [id, d] of Object.entries(S.dirty)) {
      const a = await call('saveClient', { id, fields: changes(d.client, d.base) });
      if (S.dirty[id] && S.dirty[id].client === d.client) delete S.dirty[id];
      const i = S.clients.findIndex(c => c.id === id);
      if (i >= 0) S.clients[i] = a.client; else S.clients.push(a.client);
      await kv.set('dirty', S.dirty); await kv.set('clients', S.clients);
    }
    for (const v of [...S.visits].filter(v => !v.sent).sort((a, b) => a.time - b.time)) {
      for (let i = v.photosSent || 0; i < v.photos.length; i++) {
        await call('photo', { visit: v.id, n: i + 1, client: v.company || v.clientName || 'Client', time: v.time, data: await toB64(v.photos[i].blob) });
        v.photosSent = i + 1; await visitsDb.put(v); bgRender();
      }
      const a = await call('visit', { visit: {
        id: v.id, clientId: v.clientId, purpose: v.purpose, note: v.note, stage: v.stage, next: v.next, time: v.time,
        photos: v.photos.length, gallery: v.photos.filter(p => p.gallery).length,
        lat: v.fix.lat ?? null, lon: v.fix.lon ?? null, accuracy: v.fix.accuracy ?? null, fixTime: v.fix.time || 0, mock: false, problem: v.fix.problem || '' } });
      v.sent = true; v.folder = a.folder || ''; await visitsDb.put(v); bgRender();
    }
    S.clients = (await call('clients')).clients; await kv.set('clients', S.clients);
    const me = await call('hello');
    Object.assign(S.conn, { name: me.name, role: me.role, sheet: me.sheet || '' }); await kv.set('conn', S.conn);
    S.lastSync = Date.now(); S.syncError = '';
    await tidy();
    if (owner()) loadTeam();
  } catch (e) {
    S.syncError = e.message || String(e);
    if (!quiet) toast(S.syncError);
    if (e.code === 'key') { /* stays connected so waiting visits are not lost; More shows the problem */ }
  } finally {
    S.syncing = false;
    await kv.set('lastSync', S.lastSync); await kv.set('syncError', S.syncError);
    bgRender();
  }
}

/** Sent visits: photos leave the phone after 7 days, the visit after 30. The sheet and Drive keep them. */
async function tidy() {
  const now = Date.now();
  for (const v of S.visits) {
    if (!v.sent) continue;
    if (now - v.time > 30 * 864e5) await visitsDb.del(v.id);
    else if (now - v.time > 7 * 864e5 && v.photos.some(p => p.blob)) { v.photos = v.photos.map(p => ({ gallery: p.gallery })); await visitsDb.put(v); }
  }
  S.visits = (await visitsDb.all()).sort((a, b) => b.time - a.time);
}

async function loadTeam() { try { S.team = (await call('visits')).visits; } catch (e) { if (!S.team) S.team = []; } bgRender(); }
async function loadHistory(id) { try { S.history = { id, list: (await call('visits', { client: id })).visits }; } catch (e) { S.history = { id, list: null }; } bgRender(); }

// ---------- photos and location ----------
/** Makes the picture smaller (longest side 1600 px) and upright, as a JPEG. */
function shrink(file) {
  return new Promise((ok, no) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      c.toBlob(b => b ? ok(b) : no(new Error('no picture')), 'image/jpeg', 0.82);
    };
    img.onerror = () => { URL.revokeObjectURL(url); no(new Error('unreadable')); };
    img.src = url;
  });
}

/** Where the phone is: waits for a fix within 35 m, or takes the best one heard in 30 seconds. */
function locate(waitMs = 30000) {
  if (window.FAKE_FIX) return Promise.resolve(window.FAKE_FIX());
  return new Promise(ok => {
    if (!navigator.geolocation) return ok({ problem: 'This browser cannot read the location' });
    let best = null, id = null, done = false;
    const fix = p => ({ lat: p.coords.latitude, lon: p.coords.longitude, accuracy: p.coords.accuracy, time: p.timestamp });
    const end = f => { if (done) return; done = true; clearTimeout(t); if (id !== null) navigator.geolocation.clearWatch(id); ok(f); };
    const t = setTimeout(() => end(best ? fix(best) : { problem: `No GPS signal within ${waitMs / 1000} seconds` }), waitMs);
    id = navigator.geolocation.watchPosition(p => {
      if (!best || p.coords.accuracy < best.coords.accuracy) best = p;
      if (p.coords.accuracy <= 35) end(fix(p));
    }, e => {
      if (e.code === 1) end({ problem: 'Location permission not given' });
      // other errors: keep waiting until the time is up
    }, { enableHighAccuracy: true, maximumAge: 0, timeout: waitMs });
  });
}

// ---------- small helpers for the screens ----------
let toastTimer;
function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => e.classList.remove('show'), 3500); }
function modal(html) { $('#modal').innerHTML = html ? `<div class="dialog" role="dialog">${html}</div>` : ''; }
const today = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
const dayOf = ms => { const d = new Date(ms); return new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
function niceDay(s) {
  if (!/^\d{4}-\d{2}-\d{2}/.test(s || '')) return s || '';
  const t = today(), d = new Date(s.slice(0, 10) + 'T12:00:00');
  const diff = Math.round((d - new Date(t + 'T12:00:00')) / 864e5);
  if (diff === 0) return 'Today'; if (diff === 1) return 'Tomorrow'; if (diff === -1) return 'Yesterday';
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}
const niceTime = ms => niceDay(dayOf(ms)) + ', ' + new Date(ms).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true });
function stageTag(s) {
  if (!s) return '';
  const k = s === 'Won' ? 'green' : s === 'Lost' ? 'grey' : (s === 'Quotation sent' || s === 'Negotiation') ? 'amber' : s === 'New lead' ? 'blue' : '';
  return `<span class="tag ${k}">${h(s)}</span>`;
}
const line = (label, value) => value ? `<div class="line"><span class="soft">${h(label)}</span><div>${h(value)}</div></div>` : '';
const bar = (t, back = true, extra = '') => `<header class="bar">${back ? `<button class="icon-btn" data-act="back" aria-label="Back">${ic('back')}</button>` : '<span style="width:8px"></span>'}<h1>${h(t)}</h1>${extra}</header>`;
const brand = () => `<div class="brand"><img src="icons/logo-mark.png" alt=""><div><b>E BUILD SOLUTIONS</b><small>Ready Wall · Cement Boards · Roofings</small></div></div>`;
const phoneDigits = p => { const d = (p || '').replace(/\D/g, ''); return d.length === 10 ? '91' + d : d.replace(/^0/, ''); };
const mapUrl = (lat, lon) => `https://www.google.com/maps/search/?api=1&query=${lat},${lon}`;
const matches = (c, q) => !q || [c.name, c.company, c.phone, c.phone2, c.city, c.address, c.type].some(x => (x || '').toLowerCase().includes(q.toLowerCase().trim()));

// Photo thumbnails: object URLs, made once per picture
const urls = new WeakMap();
const photoUrl = b => { if (!urls.has(b)) urls.set(b, URL.createObjectURL(b)); return urls.get(b); };

// ---------- navigation ----------
// The app keeps its own list of open pages. One browser history entry stands guard, so a phone's Back button closes a page instead of the app.
let armed = false;
function arm() { if (S.stack.length && !armed) { history.pushState({ guard: 1 }, ''); armed = true; } }
window.addEventListener('popstate', () => { armed = false; if (S.stack.length) { S.stack.pop(); modal(''); render(true); arm(); } });
function open(view) { S.stack.push(view); arm(); render(true); }
function back() { if (S.stack.length) { S.stack.pop(); render(true); } else if (S.tab !== 'home') { S.tab = 'home'; render(true); } }
function go(tab) { S.stack = []; S.tab = tab; render(true); }

// ---------- screens ----------
const ui = {};   // per-screen values that must survive a redraw (search text, the client form)

/** For updates that arrive by themselves (an upload finishing): not while someone is typing, so their words and taps are never lost. */
function bgRender() {
  const a = document.activeElement;
  if (a && a.matches && a.matches('input, textarea, select') && $('#app').contains(a)) return;
  render();
}

function render(top = false) {
  const app = $('#app');
  const v = S.stack[S.stack.length - 1];
  let html;
  if (!S.conn) html = setupScreen();
  else if (!v) html = ({ home: homeTab, clients: clientsTab, visits: visitsTab, more: moreTab })[S.tab]();
  else html = ({ client: clientScreen, edit: editScreen, visit: visitScreen, pick: pickScreen, seen: visitViewScreen })[v.type](v);
  const nav = S.conn && !v ? `<nav class="tabs">${[['home', 'Home', 'home'], ['clients', 'Clients', 'person'], ['visits', 'Visits', 'visits'], ['more', 'More', 'menu']]
    .map(([t, l, i]) => `<button data-tab="${t}" class="${S.tab === t ? 'on' : ''}"><span class="pill">${ic(i)}</span>${l}</button>`).join('')}</nav>` : '';
  app.innerHTML = html + nav;
  if (top) window.scrollTo(0, 0);
}

function setupScreen() {
  return `<div class="page stack">
    <div style="height:20px"></div>${brand()}
    <h2 style="font-size:26px">Sales visits</h2>
    <p class="soft">Record every client visit with a note, photos, the time and your location. Everything goes to the company's Google Sheet.</p>
    <div class="panel stack">
      <div><b>Connect this phone</b><div class="soft">Paste the connection code Amit sent you. It is personal: it puts your name on your visits.</div></div>
      <label class="f"><span>Connection code</span><textarea id="code" rows="4" autocapitalize="off" autocorrect="off" spellcheck="false"></textarea></label>
      <div id="code-err" class="warn"></div>
      <button class="big" data-act="connect">Connect</button>
    </div>
    ${standalone() ? '' : `<div class="panel blue">On iPhone: tap <b>Share</b> then <b>Add to Home Screen</b> in Safari, then open E Build from the home screen.</div>`}
  </div>`;
}
const standalone = () => window.navigator.standalone || matchMedia('(display-mode: standalone)').matches;

function syncPanel() {
  const w = waiting();
  const sub = S.syncing ? 'Uploading now…' : w && S.syncError ? S.syncError : w ? 'They go when the phone is online and this app is open.' : S.lastSync ? 'Last synced ' + niceTime(S.lastSync) : 'Not synced yet.';
  return `<div class="panel ${w ? 'amber' : ''}"><div class="row">
    <span style="color:${w ? 'var(--amberInk)' : 'var(--green)'}">${ic('cloud')}</span>
    <div class="grow"><b style="font-weight:500">${w ? `${w} visit${w === 1 ? '' : 's'} waiting to upload` : 'All visits uploaded'}</b><div class="soft">${h(sub)}</div></div>
    ${S.syncing ? '<div class="spin"></div>' : '<button class="link" style="color:var(--red);font-weight:600;margin:0;padding:8px" data-act="sync">Sync</button>'}
  </div></div>`;
}

function clientRow(c) {
  const due = c.next && c.next <= today();
  const sub = [c.company ? c.name : '', c.city].filter(Boolean).join(' · ');
  return `<button class="panel" data-client="${h(c.id)}"><div class="row"><div class="grow"><div class="title">${h(title(c))}</div>${sub ? `<div class="soft">${h(sub)}</div>` : ''}</div>${stageTag(c.stage)}</div>
    ${c.next ? `<div style="font-size:13px;color:${due ? 'var(--red)' : 'var(--soft)'};font-weight:${due ? 600 : 400}">Follow-up: ${h(niceDay(c.next))}</div>` : ''}</button>`;
}
function uploadTag(v) { return v.sent ? '<span class="tag green">Uploaded</span>' : v.photosSent ? `<span class="tag amber">Uploading ${v.photosSent}/${v.photos.length}</span>` : '<span class="tag amber">Waiting to upload</span>'; }
function visitRow(v) {
  return `<button class="panel" data-seen="${h(v.id)}"><div class="row"><div class="grow"><div class="title">${h(v.company || v.clientName || 'Client')}</div><div class="soft">${h(niceTime(v.time) + ' · ' + v.purpose)}</div></div>${uploadTag(v)}</div>
    <div class="soft clamp2">${h(v.note)}</div>${v.fix.lat == null ? '<div class="warn">No location</div>' : ''}</button>`;
}
function sheetVisitRow(v, showClient) {
  const head = showClient ? v.client : niceDay(v.date) + ', ' + v.time;
  const sub = (showClient ? niceDay(v.date) + ', ' + v.time + ' · ' : '') + v.rep + ' · ' + v.purpose;
  const inner = `<div class="row"><div class="grow"><div class="title">${h(head)}</div><div class="soft">${h(sub)}</div></div>${stageTag(v.stage)}</div>
    <div class="soft clamp3">${h(v.note)}</div>${v.check && !v.check.startsWith('GPS') ? `<div class="warn">${h(v.check)}</div>` : ''}${v.next ? `<div class="soft">Next follow-up: ${h(niceDay(v.next))}</div>` : ''}`;
  return v.folder ? `<a class="panel" style="color:inherit;text-decoration:none" href="${h(v.folder)}" target="_blank" rel="noopener">${inner}</a>` : `<div class="panel">${inner}</div>`;
}

function homeTab() {
  const t = today(), d = S.draft;
  const due = allClients().filter(c => c.next && c.next <= t && (owner() || !c.assigned || c.assigned.toLowerCase() === S.conn.name.toLowerCase())).sort((a, b) => a.next.localeCompare(b.next));
  const todays = S.visits.filter(v => dayOf(v.time) === t).length;
  const started = d && (d.clientId || d.photos.length || d.note.trim());
  let latest = '';
  if (owner()) latest = `<h3>Team's latest visits <button data-tab="visits">See all</button></h3>` + (S.team == null ? '<p class="soft">Loading…</p>' : !S.team.length ? '<p class="soft">No visits in the sheet yet.</p>' : `<div class="stack">${S.team.slice(0, 5).map(v => sheetVisitRow(v, true)).join('')}</div>`);
  else if (S.visits.length) latest = `<h3>My latest visits <button data-tab="visits">See all</button></h3><div class="stack">${S.visits.slice(0, 3).map(visitRow).join('')}</div>`;
  return `<div class="page">${brand()}
    <h2>Hello, ${h(S.conn.name.split(' ')[0] || 'there')}</h2><p class="soft" style="margin:0 0 14px">${todays ? `${todays} visit${todays === 1 ? '' : 's'} logged today.` : 'No visits logged today yet.'}</p>
    <div class="stack"><button class="big" data-act="start">${ic('camera')}${started ? 'Continue visit' + (d.clientId ? ' to ' + h(d.company || d.clientName) : '') : 'Log a client visit'}</button>${syncPanel()}</div>
    <h3>Follow-ups due ${due.length ? `<span style="color:var(--red)">${due.length}</span>` : ''}</h3>
    ${due.length ? `<div class="stack">${due.slice(0, 15).map(clientRow).join('')}</div>` : '<p class="soft">None due today.</p>'}
    ${latest}</div>`;
}

function clientsTab() {
  ui.stage ??= ''; ui.q ??= '';
  const all = allClients(), list = all.filter(c => matches(c, ui.q) && (!ui.stage || c.stage === ui.stage));
  return `<div class="page">${bar('Clients', false)}
    <div class="stack"><input class="search" id="q" type="search" placeholder="Search name, firm, phone, area" value="${h(ui.q)}">
    <div class="chips scroll">${['', ...STAGES].map(s => `<button class="chip ${ui.stage === s ? 'on' : ''}" data-stage="${h(s)}">${h(s || `All (${all.length})`)}</button>`).join('')}</div>
    <div id="list" class="stack">${clientList(all, list)}</div></div></div>
    <button class="fab" data-act="newclient">${ic('add')}Add client</button>`;
}
function clientList(all, list) {
  if (!all.length) return `<div class="empty"><b>No clients yet</b><span class="soft">${S.syncing ? 'Loading the client list…' : 'Add the first one.'}</span></div>`;
  if (!list.length) return '<div class="empty"><b>No match</b><span class="soft">Try another spelling, or clear the filter.</span></div>';
  return list.map(clientRow).join('');
}

function pickScreen() {
  ui.pq ??= '';
  return `<div class="page">${bar('Which client?')}<div class="stack">
    <input class="search" id="pq" type="search" placeholder="Search name, firm, phone, area" value="${h(ui.pq)}">
    <button class="out" style="width:100%" data-act="pick-new">${ic('add')}New client</button>
    <div id="plist" class="stack">${allClients().filter(c => matches(c, ui.pq)).map(c => clientRow(c).replace('data-client=', 'data-pick=')).join('')}</div></div></div>`;
}

function clientScreen(v) {
  const c = client(v.id);
  if (!c) return `<div class="page">${bar('Client')}<div class="empty"><b>Client not found</b></div></div>`;
  if (!S.history || S.history.id !== c.id) { S.history = { id: c.id }; loadHistory(c.id); }
  const mine = S.visits.filter(x => x.clientId === c.id && !x.sent);
  const hist = S.history.list;
  const where = c.lat ? mapUrl(c.lat, c.lon) : (c.address || c.city) ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent((c.address || '') + ' ' + (c.city || '')) : '';
  return `<div class="page">${bar(title(c), true, `<button class="icon-btn" data-act="editclient" aria-label="Edit client">${ic('edit')}</button>`)}<div class="stack">
    <div class="panel stack"><div class="row"><div class="grow">${c.company ? `<div>${h(c.name)}</div>` : ''}<div class="soft">${h([c.type, c.city].filter(Boolean).join(' · '))}</div></div>${stageTag(c.stage)}</div>
      <div class="btns">${c.phone ? `<a class="out" href="tel:${h(c.phone.replace(/\s/g, ''))}">${ic('call')}Call</a><a class="out" href="https://wa.me/${phoneDigits(c.phone)}" target="_blank" rel="noopener">${ic('chat')}WhatsApp</a>` : ''}${where ? `<a class="out" href="${h(where)}" target="_blank" rel="noopener">${ic('map')}Map</a>` : ''}</div></div>
    <button class="big" data-act="start" data-id="${h(c.id)}">${ic('camera')}Log a visit</button>
    <div class="panel">${line('Next follow-up', niceDay(c.next))}${line('Phone', [c.phone, c.phone2].filter(Boolean).join(', '))}${line('Email', c.email)}
      ${line('Address', [c.address, c.city].filter(Boolean).join(', '))}${line('Interested in', c.products)}${line('Requirement', c.requirement)}${line('Area (sq ft)', c.area)}
      ${line('Estimated value', c.value ? '₹ ' + c.value : '')}${line('Lead source', c.source)}${line('Assigned to', c.assigned)}${line('Notes', c.notes)}
      ${line('Visits', [c.visits && c.visits !== '0' ? c.visits : '', c.lastVisit ? 'last ' + niceDay(c.lastVisit) : ''].filter(Boolean).join(', '))}${line('Added', [c.addedBy, niceDay(c.addedOn)].filter(Boolean).join(', '))}</div>
    <h3>Visit history</h3>
    ${mine.map(visitRow).join('')}
    ${hist === undefined ? '<p class="soft">Loading visits from the sheet…</p>' : hist === null ? '<p class="soft">Visit history needs internet.</p>' : !hist.length && !mine.length ? '<p class="soft">No visits yet.</p>' : hist.map(x => sheetVisitRow(x, false)).join('')}
  </div></div>`;
}

function editScreen(v) {
  if (!ui.form || ui.form.key !== v.key) {
    const c = v.id ? client(v.id) : null;
    ui.form = { key: v.key, start: JSON.stringify(c || {}), c: c ? { ...c } : { id: uuid(), stage: 'New lead', assigned: owner() ? '' : S.conn.name } };
  }
  const c = ui.form.c;
  const inp = (k, label, extra = '') => `<label class="f"><span>${label}</span><input data-f="${k}" value="${h(c[k] || '')}" ${extra}></label>`;
  const list = (id, items) => `<datalist id="${id}">${items.map(x => `<option value="${h(x)}">`).join('')}</datalist>`;
  const chosen = (c.products || '').split(',').map(s => s.trim()).filter(Boolean);
  return `<div class="page form">${bar(v.id ? 'Edit client' : 'New client')}<div class="stack">
    ${inp('name', 'Contact person', 'autocapitalize="words"')}${inp('company', 'Firm / company / project', 'autocapitalize="words"')}
    ${inp('type', 'Client type', 'list="types"')}${list('types', TYPES)}
    ${inp('phone', 'Phone', 'type="tel"')}${inp('phone2', 'Other phone', 'type="tel"')}${inp('email', 'Email', 'type="email" autocapitalize="off"')}
    <label class="f"><span>Address / site</span><textarea data-f="address" rows="3" style="min-height:80px">${h(c.address || '')}</textarea></label>
    ${inp('city', 'City / area', 'autocapitalize="words"')}
    <div class="panel"><b style="font-weight:500">Site location</b><div class="soft" id="site">${c.lat ? `Saved: ${h(c.lat)}, ${h(c.lon)}` : 'Not saved. Stand at the site and tap the button.'}</div>
      <button class="out" style="width:100%;margin-top:8px" data-act="site">${ic('pin')}${c.lat ? 'Replace with my current location' : 'Save my current location as the site'}</button></div>
    <div><span class="soft">Interested in</span><div class="chips" style="margin-top:6px">${[...PRODUCTS, ...chosen.filter(x => !PRODUCTS.includes(x))].map(p => `<button class="chip ${chosen.includes(p) ? 'on' : ''}" data-product="${h(p)}">${h(p)}</button>`).join('')}</div></div>
    <label class="f"><span>Requirement / project details</span><textarea data-f="requirement" rows="4">${h(c.requirement || '')}</textarea></label>
    <div class="two">${inp('area', 'Area (sq ft)', 'inputmode="decimal"')}${inp('value', 'Est. value (₹)', 'inputmode="decimal"')}</div>
    <label class="f"><span>Stage</span><select data-f="stage">${STAGES.map(s => `<option ${c.stage === s ? 'selected' : ''}>${h(s)}</option>`).join('')}</select></label>
    ${inp('source', 'Lead source', 'list="sources"')}${list('sources', SOURCES)}
    ${inp('assigned', 'Assigned to', 'autocapitalize="words"')}
    ${inp('next', 'Next follow-up', 'type="date"')}
    <label class="f"><span>Notes</span><textarea data-f="notes" rows="4">${h(c.notes || '')}</textarea></label>
  </div></div>
  <div class="bottom-action"><div><div class="problem" id="problem"></div><button class="big" data-act="saveclient">Save</button></div></div>`;
}

function visitScreen() {
  const d = S.draft;
  return `<div class="page form">${bar('Client visit')}<div class="stack">
    <label class="f"><span>Client</span><button class="picker" data-act="pick">${d.clientId ? h(d.company || d.clientName) : '<span class="soft">Choose the client</span>'}</button></label>
    <label class="f"><span>Purpose of visit</span><input data-d="purpose" list="purposes" value="${h(d.purpose)}"></label>
    <datalist id="purposes">${PURPOSES.map(x => `<option value="${h(x)}">`).join('')}</datalist>
    <div><b style="font-weight:500">Photos</b><div class="soft">At least one: the site, the meeting, samples shown or the work.</div>
      <div class="thumbs" style="margin:8px 0">${d.photos.map((p, i) => `<div class="thumb"><img src="${photoUrl(p.blob)}" alt="Photo ${i + 1}"><button data-rmphoto="${i}" aria-label="Remove photo">×</button></div>`).join('')}${ui.adding ? '<div class="thumb" style="display:grid;place-items:center;background:none"><div class="spin"></div></div>' : ''}</div>
      <div class="btns"><button class="out" data-act="camera">${ic('camera')}Take photo</button><button class="out" data-act="library">${ic('gallery')}Gallery</button></div></div>
    <label class="f"><span>Note: what was discussed, next steps</span><textarea data-d="note" rows="7">${h(d.note)}</textarea></label>
    <label class="f"><span>Client's stage after this visit</span><select data-d="stage"><option value="">(no change)</option>${STAGES.map(s => `<option ${d.stage === s ? 'selected' : ''}>${h(s)}</option>`).join('')}</select></label>
    <label class="f"><span>Next follow-up</span><input data-d="next" type="date" value="${h(d.next)}"></label>
    <div class="panel blue"><div class="row">${ic('pin')}<span style="font-size:14px">On Submit the app records today's date, the time and where you are.</span></div></div>
    <button class="link" data-act="discard">Discard this visit</button>
  </div></div>
  <div class="bottom-action"><div><div class="problem" id="problem"></div><button class="big" data-act="submit">Submit visit</button></div></div>`;
}

function visitViewScreen(v) {
  const x = S.visits.find(y => y.id === v.id);
  if (!x) return `<div class="page">${bar('Visit')}<div class="empty"><b>Visit not found</b></div></div>`;
  const loc = x.fix.lat == null ? 'Not recorded: ' + x.fix.problem : `${x.fix.lat.toFixed(5)}, ${x.fix.lon.toFixed(5)}${x.fix.accuracy ? ` (±${Math.round(x.fix.accuracy)} m)` : ''}`;
  return `<div class="page">${bar(x.company || x.clientName || 'Visit')}<div class="stack">
    <div class="panel"><div class="row"><b class="grow">${h(niceTime(x.time))}</b>${uploadTag(x)}</div>
      ${line('Purpose', x.purpose)}${line('Note', x.note)}${line('Stage after visit', x.stage)}${line('Next follow-up', niceDay(x.next))}${line('Location', loc)}${line('Sent by', x.rep)}</div>
    <div class="thumbs">${x.photos.filter(p => p.blob).map(p => `<div class="thumb big2"><img src="${photoUrl(p.blob)}" alt="Photo"></div>`).join('')}</div>
    ${x.fix.lat != null ? `<a class="out" href="${mapUrl(x.fix.lat, x.fix.lon)}" target="_blank" rel="noopener">${ic('pin')}Show on map</a>` : ''}
    ${x.folder ? `<a class="out" href="${h(x.folder)}" target="_blank" rel="noopener">${ic('gallery')}Open photos in Google Drive</a>` : ''}
  </div></div>`;
}

function visitsTab() {
  ui.team ??= owner();
  if (ui.team && owner() && S.team == null) { S.team = undefined; loadTeam(); }
  let body;
  if (ui.team && owner()) body = S.team == null ? '<p class="soft">Loading the team\'s visits from the sheet…</p>' : !S.team.length ? '<div class="empty"><b>No visits in the sheet yet</b><span class="soft">They appear here as reps submit them.</span></div>' : S.team.map(v => sheetVisitRow(v, true)).join('');
  else body = S.visits.length ? S.visits.map(visitRow).join('') : '<div class="empty"><b>No visits yet</b><span class="soft">Visits you submit from this phone show here.</span></div>';
  return `<div class="page">${bar('Visits', false, `<button class="link" style="color:var(--red);font-weight:600;margin:0" data-act="refresh">${S.syncing ? 'Syncing…' : 'Refresh'}</button>`)}<div class="stack">
    ${owner() ? `<div class="chips"><button class="chip ${ui.team ? 'on' : ''}" data-team="1">Whole team</button><button class="chip ${ui.team ? '' : 'on'}" data-team="0">Mine</button></div>` : ''}
    ${body}</div></div>`;
}

function moreTab() {
  return `<div class="page">${bar('More', false)}<div class="stack">
    <div class="panel"><b style="font-size:18px">${h(S.conn.name)}</b><div class="soft">${owner() ? "Owner: sees the whole team's visits" : 'Sales rep'}</div></div>
    ${syncPanel()}
    ${owner() && S.conn.sheet ? `<a class="out" href="${h(S.conn.sheet)}" target="_blank" rel="noopener">${ic('sheet')}Open the Google Sheet</a>` : ''}
    <div class="panel"><b>How visits are recorded</b><p class="soft" style="margin:6px 0 0;white-space:pre-line">• Each visit needs a note and at least one photo.
      • Date, time and location are taken when you press Submit. Allow location for this app when asked.
      • No internet? The visit waits on the phone and uploads the next time the app is open with internet. Don't delete the app or clear Safari's website data while visits are waiting.
      • Photos go to a Google Drive folder for each visit; the sheet links to it.
      • New clients and edits are shared with the whole team.</p></div>
    <button class="out" style="width:100%" data-act="disconnect">Disconnect this phone</button>
    <p class="soft" style="text-align:center">E Build Sales ${VERSION} (web)</p>
  </div></div>`;
}

// ---------- actions ----------
function problemOf() {
  const d = S.draft;
  if (!d.clientId) return 'Choose the client you visited.';
  if (!d.photos.length) return 'Add at least one photo from the visit.';
  if (!d.note.trim()) return 'Write a note about the visit.';
  if (ui.adding) return 'Wait for the photo to be added.';
  return null;
}

async function startVisit(id) {
  const c = id ? client(id) : null;
  S.draft ||= emptyDraft();
  const d = S.draft, empty = !d.note.trim() && !d.photos.length;
  if (c) {
    if (empty || !d.clientId || d.clientId === c.id) Object.assign(d, { clientId: c.id, clientName: c.name || '', company: c.company || '', stage: d.stage || '' });
    else toast(`Finish or discard the visit to ${d.company || d.clientName} first.`);
  }
  await saveDraft();
  open({ type: 'visit' });
}

async function addPhotos(files, gallery) {
  if (!files.length) return;
  ui.adding = true; render();
  let bad = 0;
  for (const f of files) {
    try { S.draft.photos.push({ blob: await shrink(f), gallery }); } catch (e) { bad++; }
  }
  ui.adding = false;
  await saveDraft();
  if (bad) toast("A photo couldn't be read.");
  render();
}

async function submit() {
  const p = problemOf();
  if (p) { $('#problem').textContent = p; return; }
  const time = Date.now();
  modal(`<h4>Recording location</h4><div class="row"><div class="spin"></div><span>Getting your location. Stay outdoors or near a window for a few seconds.</span></div>`);
  const fix = await locate();
  if (fix.lat == null) {
    const help = fix.problem === 'Location permission not given'
      ? 'Allow location: iPhone Settings > Privacy & Security > Location Services > Safari Websites > While Using the App. Then try again.'
      : 'Turn on Location Services and try again.';
    modal(`<h4>No location</h4><p>${h(fix.problem)}.</p><p class="soft">${help} A visit sent without location is marked in the sheet.</p>
      <div class="acts"><button class="dim" data-act="nofix" data-time="${time}" data-problem="${h(fix.problem)}">Submit without location</button><button data-act="submit">Try again</button></div>`);
    return;
  }
  await finish(time, fix);
}

async function finish(time, fix) {
  modal('');
  const v = { ...S.draft, time, fix, rep: S.conn.name, photosSent: 0, sent: false, folder: '' };
  await visitsDb.put(v);
  S.visits.unshift(v);
  S.draft = null; await saveDraft();
  S.stack = []; S.tab = 'home'; render(true);
  toast(fix.lat == null ? 'Visit saved without location. Uploading…' : 'Visit saved. Uploading…');
  sync();
}

async function saveClient() {
  const f = ui.form, c = { ...f.c, name: (f.c.name || '').trim(), company: (f.c.company || '').trim(), phone: (f.c.phone || '').trim() };
  const p = !c.name && !c.company ? "Write the contact person's name or the firm's name." : c.phone && c.phone.replace(/\D/g, '').length < 8 ? 'The phone number looks too short.' : null;
  if (p) { $('#problem').textContent = p; return; }
  const base = S.dirty[c.id] ? S.dirty[c.id].base : S.clients.find(x => x.id === c.id) || null;
  if (!base) c.addedBy ||= S.conn.name;
  S.dirty[c.id] = { client: c, base };
  await kv.set('dirty', S.dirty);
  const pick = S.stack[S.stack.length - 1].pick, isNew = !S.stack[S.stack.length - 1].id;
  ui.form = null;
  S.stack.pop();
  if (pick) { Object.assign(S.draft, { clientId: c.id, clientName: c.name, company: c.company }); await saveDraft(); render(true); }
  else if (isNew) open({ type: 'client', id: c.id });
  else render(true);
  sync();
}

document.addEventListener('click', async e => {
  const t = e.target.closest('[data-act],[data-tab],[data-client],[data-pick],[data-seen],[data-stage],[data-team],[data-product],[data-rmphoto]');
  if (!t) return;
  const a = t.dataset.act;
  if (t.dataset.tab) return go(t.dataset.tab);
  if (t.dataset.client) return open({ type: 'client', id: t.dataset.client });
  if (t.dataset.seen) return open({ type: 'seen', id: t.dataset.seen });
  if (t.dataset.pick) { const c = client(t.dataset.pick); Object.assign(S.draft, { clientId: c.id, clientName: c.name || '', company: c.company || '' }); await saveDraft(); return back(); }
  if (t.dataset.stage !== undefined) { ui.stage = t.dataset.stage; return render(); }
  if (t.dataset.team) { ui.team = t.dataset.team === '1'; return render(); }
  if (t.dataset.product) {
    const c = ui.form.c, l = (c.products || '').split(',').map(s => s.trim()).filter(Boolean), p = t.dataset.product;
    c.products = (l.includes(p) ? l.filter(x => x !== p) : [...l, p]).join(', ');
    t.classList.toggle('on'); return;
  }
  if (t.dataset.rmphoto) { S.draft.photos.splice(+t.dataset.rmphoto, 1); await saveDraft(); return render(); }
  switch (a) {
    case 'back': return back();
    case 'connect': {
      const err = $('#code-err'), btn = t;
      btn.disabled = true; btn.textContent = 'Checking…'; err.textContent = '';
      try { await connect($('#code').value); render(true); toast('Connected as ' + S.conn.name); sync(); }
      catch (x) { btn.disabled = false; btn.textContent = 'Connect'; err.textContent = x.message; }
      return;
    }
    case 'sync': case 'refresh': return sync(false);
    case 'start': return startVisit(t.dataset.id);
    case 'newclient': return open({ type: 'edit', key: uuid() });
    case 'editclient': return open({ type: 'edit', key: uuid(), id: S.stack[S.stack.length - 1].id });
    case 'pick': ui.pq = ''; return open({ type: 'pick' });
    case 'pick-new': S.stack.pop(); return open({ type: 'edit', key: uuid(), pick: true });
    case 'camera': return $('#cam').click();
    case 'library': return $('#lib').click();
    case 'submit': return submit();
    case 'nofix': return finish(+t.dataset.time, { problem: t.dataset.problem });
    case 'saveclient': return saveClient();
    case 'site': {
      t.textContent = 'Finding location…';
      const f = await locate();
      if (f.lat == null) { toast(f.problem); }
      else { ui.form.c.lat = f.lat.toFixed(6); ui.form.c.lon = f.lon.toFixed(6); }
      return render();
    }
    case 'discard': return modal(`<h4>Discard this visit?</h4><p class="soft">The note and photos are deleted from the phone.</p><div class="acts"><button class="dim" data-act="close">Cancel</button><button data-act="discard-yes">Discard</button></div>`);
    case 'discard-yes': modal(''); S.draft = null; await saveDraft(); return back();
    case 'disconnect': {
      const w = waiting();
      return modal(`<h4>Disconnect this phone?</h4><p class="soft">${w ? `${w} visit(s) have not uploaded yet and will be lost. Sync first.` : 'The client list is removed from this phone. The sheet keeps everything. You will need a connection code to use the app again.'}</p>
        <div class="acts"><button class="dim" data-act="close">Cancel</button><button data-act="disconnect-yes">Disconnect</button></div>`);
    }
    case 'disconnect-yes':
      modal(''); await Promise.all(['conn', 'clients', 'dirty', 'draft', 'lastSync', 'syncError'].map(kv.del)); await visitsDb.clear();
      Object.assign(S, { conn: null, clients: [], dirty: {}, visits: [], draft: null, team: null, history: null, lastSync: 0, syncError: '', tab: 'home', stack: [] });
      return render(true);
    case 'close': return modal('');
  }
});

document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'q') { ui.q = t.value; const all = allClients(); $('#list').innerHTML = clientList(all, all.filter(c => matches(c, ui.q) && (!ui.stage || c.stage === ui.stage))); }
  else if (t.id === 'pq') { ui.pq = t.value; $('#plist').innerHTML = allClients().filter(c => matches(c, ui.pq)).map(c => clientRow(c).replace('data-client=', 'data-pick=')).join(''); }
  else if (t.dataset.f) { let v = t.value; if (t.dataset.f === 'area' || t.dataset.f === 'value') v = v.replace(/[^\d.]/g, ''); ui.form.c[t.dataset.f] = v; }
  else if (t.dataset.d) { S.draft[t.dataset.d] = t.value; saveDraft(); const p = $('#problem'); if (p) p.textContent = ''; }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'cam' || t.id === 'lib') { const files = [...t.files]; t.value = ''; addPhotos(files, t.id === 'lib'); }
  else if (t.dataset.f) ui.form.c[t.dataset.f] = t.value;
  else if (t.dataset.d) { S.draft[t.dataset.d] = t.value; saveDraft(); }
});

// ---------- start ----------
window.addEventListener('online', () => sync());
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') sync(); });
setInterval(() => { if (waiting() && navigator.onLine) sync(); }, 60000);
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js');
if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
load().then(() => {
  // iPhones sometimes reload the page while the camera is open: go back to the visit being filled in
  const d = S.draft;
  if (S.conn && d && Date.now() - (d.touched || 0) < 15 * 60000 && (d.clientId || d.photos.length || d.note.trim())) open({ type: 'visit' });
  else render(true);
  sync();
});
