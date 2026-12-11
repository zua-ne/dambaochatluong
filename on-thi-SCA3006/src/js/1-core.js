/* ===== Dữ liệu, trạng thái, tiện ích dùng chung ===== */
const D = JSON.parse(document.getElementById('data').textContent);
const QS = D.questions, Q = Object.fromEntries(QS.map(q => [q.id, q]));
const CARDS = D.cards, CARD = Object.fromEntries(CARDS.map(c => [c.id, c]));
const CMP = D.compare;
const CH = D.theory;                       // 5 chương
const TOPICS = CH.flatMap(c => c.topics), TP = Object.fromEntries(TOPICS.map(t => [t.id, t]));
const LV = ['', 'Nhận biết', 'Thông hiểu', 'Vận dụng', 'Vận dụng cao'];
const LET = 'ABCD', FIX = 3;               // số lần đúng liên tiếp để “Đã khắc phục”
const KEY = 'sca3006.v1', APP = 'on-thi-sca3006';
const DAY = 864e5;

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const plain = s => String(s).replace(/\*\*/g, '');
const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
const sum = a => a.reduce((x, y) => x + y, 0);
const nf = n => n.toLocaleString('vi-VN');
const dec = n => (Math.round(n * 100) / 100).toLocaleString('vi-VN', { maximumFractionDigits: 2 });
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };
const dayKey = (t = Date.now()) => { const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const p2 = n => String(n).padStart(2, '0');
const when = t => { const d = new Date(t); return `${p2(d.getHours())}:${p2(d.getMinutes())} ${p2(d.getDate())}/${p2(d.getMonth() + 1)}/${d.getFullYear()}`; };
const dur = s => { s = Math.round(s); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h ? `${h} giờ ${m} phút` : m ? `${m} phút` : `${s} giây`; };
const clock = s => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600); return (h ? h + ':' : '') + p2(Math.floor(s % 3600 / 60)) + ':' + p2(s % 60); };
const fold = s => plain(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');

const IC = {
  home: '<path d="M3 11 12 4l9 7"/><path d="M5 9.5V20h5v-6h4v6h5V9.5"/>', book: '<path d="M12 6c-2-1.5-5-2-9-2v14c4 0 7 .5 9 2 2-1.500 5-2 9-2V4c-4 0-7 .5-9 2Z"/><path d="M12 6v14"/>',
  cards: '<rect x="3" y="7" width="13" height="13" rx="2"/><path d="M8 4h11a2 2 0 0 1 2 2v11"/>', cols: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16M3 10h18"/>',
  pen: '<path d="M4 20h4L19 9l-4-4L4 16v4Z"/><path d="m13 7 4 4"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  redo: '<path d="M4 12a8 8 0 1 0 2.600-5.900"/><path d="M4 4v5h5"/>', mark: '<path d="M6 4h12v16l-6-4-6 4V4Z"/>', chart: '<path d="M4 20h16"/><path d="M7 16v-4M12 16V6M17 16v-7"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.500 1.500M17.500 17.500 19 19M5 19l1.500-1.500M17.500 6.500 19 5"/>',
  moon: '<path d="M20 14a8 8 0 1 1-10-10 7 7 0 0 0 10 10Z"/>', flag: '<path d="M5 21V4h12l-2 4 2 4H5"/>', left: '<path d="m15 5-7 7 7 7"/>', right: '<path d="m9 5 7 7-7 7"/>',
  check: '<path d="m5 12.500 4.500 4.500L19 7.500"/>', x: '<path d="m6 6 12 12M18 6 6 18"/>', info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>', warn: '<path d="M12 4 2.500 20h19L12 4Z"/><path d="M12 10v4M12 17h.01"/>',
  bulb: '<path d="M9 18h6M10 21h4"/><path d="M8.500 15A6 6 0 1 1 15.500 15c-.6.6-.5 1.500-.5 3H9c0-1.500.1-2.400-.5-3Z"/>', shuf: '<path d="M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4"/><path d="m18 4 3 3-3 3M18 14l3 3-3 3"/>',
  save: '<path d="M12 4v11M7 10l5 5 5-5"/><path d="M4 19h16"/>', up: '<path d="M12 15V4M7 9l5-5 5 5"/><path d="M4 19h16"/>', trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>',
  doc: '<path d="M6 3h8l4 4v14H6V3Z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>', play: '<path d="M7 5v14l11-7L7 5Z"/>', aim: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>', eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  side: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>'
};
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;

/* ---- Trạng thái lưu trên trình duyệt ---- */
const blank = () => ({ v: 1, q: {}, bm: {}, th: {}, fc: {}, ex: [], sess: null, exam: null, time: {}, day: {}, set: { mode: 'auto', mini: false, fs: 17 }, pc: null, ec: null });
let st = blank(), canSave = true;
const isO = o => o && typeof o === 'object' && !Array.isArray(o);
const N = (v, d = 0) => Number.isFinite(+v) ? +v : d;
/* Chỉ nhận dữ liệu đúng cấu trúc và mã câu hỏi có thật */
function clean(o) {
  const s = blank(); if (!isO(o)) return s;
  const ans = a => [0, 1, 2, 3].includes(a);
  for (const [k, r] of Object.entries(isO(o.q) ? o.q : {})) if (Q[k] && isO(r)) {
    const x = { n: N(r.n), c: N(r.c), w: N(r.w), s: N(r.s), last: N(r.last), a: ans(r.a) ? r.a : null, h: (Array.isArray(r.h) ? r.h : []).filter(e => Array.isArray(e) && ans(e[1])).map(e => [N(e[0]), e[1]]).slice(-20) };
    if (r.w) { if (ans(r.lw)) x.lw = r.lw; x.lwt = N(r.lwt); } if (r.fx) x.fx = N(r.fx); s.q[k] = x;
  }
  for (const [k, r] of Object.entries(isO(o.bm) ? o.bm : {})) if (Q[k] && isO(r)) s.bm[k] = { t: N(r.t), note: String(r.note || '').slice(0, 2000) };
  for (const [k, t] of Object.entries(isO(o.th) ? o.th : {})) if (TP[k]) s.th[k] = N(t);
  for (const [k, r] of Object.entries(isO(o.fc) ? o.fc : {})) if (CARD[k] && isO(r)) s.fc[k] = { m: Math.min(2, Math.max(0, N(r.m))), box: Math.min(6, Math.max(0, N(r.box))), due: N(r.due), last: N(r.last), n: N(r.n) };
  const run = r => {
    if (!isO(r) || !Array.isArray(r.ids) || !r.ids.length || !r.ids.every(i => Q[i])) return null;
    const z = { id: String(r.id || '').replace(/[^a-z0-9]/gi, '') || uid(), kind: ['study', 'sim', 'mock'].includes(r.kind) ? r.kind : 'study', name: String(r.name || 'Phiên luyện tập').slice(0, 200), ids: [...new Set(r.ids)], ord: {}, ans: {}, chk: {}, flag: {}, i: 0, t0: N(r.t0), used: N(r.used), limit: N(r.limit), end: N(r.end), cfg: isO(r.cfg) ? r.cfg : null };
    z.i = Math.min(z.ids.length - 1, Math.max(0, N(r.i)));
    for (const i of z.ids) { const p = r.ord?.[i]; z.ord[i] = Array.isArray(p) && [...p].sort().join() === '0,1,2,3' ? p : [0, 1, 2, 3]; if (ans(r.ans?.[i])) z.ans[i] = r.ans[i]; if (r.chk?.[i]) z.chk[i] = 1; if (r.flag?.[i]) z.flag[i] = 1; }
    if (r.t) { z.t = N(r.t); z.ok = N(r.ok); z.bad = N(r.bad); z.un = N(r.un); z.auto = !!r.auto; }
    return z;
  };
  s.ex = (Array.isArray(o.ex) ? o.ex : []).map(run).filter(r => r && r.t).slice(0, 60);
  s.sess = run(o.sess); s.exam = run(o.exam);
  for (const [k, v] of Object.entries(isO(o.time) ? o.time : {})) if (/^\d{4}-\d\d-\d\d$/.test(k)) s.time[k] = N(v);
  for (const [k, v] of Object.entries(isO(o.day) ? o.day : {})) if (/^\d{4}-\d\d-\d\d$/.test(k) && Array.isArray(v)) s.day[k] = [N(v[0]), N(v[1])];
  if (isO(o.set)) s.set = { mode: ['auto', 'light', 'dark'].includes(o.set.mode) ? o.set.mode : 'auto', mini: !!o.set.mini, fs: Math.min(21, Math.max(15, N(o.set.fs, 17))) };
  if (isO(o.pc)) s.pc = o.pc; if (isO(o.ec)) s.ec = o.ec;
  return s;
}
function load() { try { const t = localStorage.getItem(KEY); if (t) st = clean(JSON.parse(t)); localStorage.setItem(KEY + '.t', '1'); localStorage.removeItem(KEY + '.t'); } catch (e) { canSave = false; } }
let saveErr = false;
function save() { if (!canSave) return; try { localStorage.setItem(KEY, JSON.stringify(st)); saveErr = false; } catch (e) { if (!saveErr) { saveErr = true; toast('Trình duyệt không lưu được tiến độ. Hãy mở Dữ liệu & sao lưu để xuất tệp.'); } } }
const uid = () => Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);

/* ---- Ghi nhận một lượt làm ---- */
function record(id, a) {
  const q = Q[id], t = Date.now(), ok = a === q.a, r = st.q[id] || (st.q[id] = { n: 0, c: 0, w: 0, s: 0, h: [] });
  r.n++; r.last = t; r.a = a; r.h.push([t, a]); if (r.h.length > 20) r.h.shift();
  if (ok) { r.c++; r.s++; if (r.w && r.s >= FIX && !r.fx) r.fx = t; } else { r.w++; r.s = 0; r.lw = a; r.lwt = t; delete r.fx; }
  const d = st.day[dayKey()] || (st.day[dayKey()] = [0, 0]); d[0]++; if (ok) d[1]++;
  return ok;
}
/* ---- Tổng hợp số liệu ---- */
function agg(list) {
  let done = 0, n = 0, k = 0, lastOk = 0, lastBad = 0;
  for (const q of list) { const r = st.q[q.id]; if (!r || !r.n) continue; done++; n += r.n; k += r.c; if (r.a === q.a) lastOk++; else lastBad++; }
  return { total: list.length, done, n, k, lastOk, lastBad, acc: n ? k / n : null, cov: list.length ? done / list.length : 0 };
}
const wrongs = () => QS.filter(q => st.q[q.id]?.w), openWrongs = () => wrongs().filter(q => !st.q[q.id].fx);
const MINC = 10, MINT = 4;                 // số lượt tối thiểu để nhận xét chương / chủ đề
const chapAgg = () => CH.map(c => ({ c, ...agg(QS.filter(q => q.c === c.n)) }));
const topicAgg = () => TOPICS.map(t => ({ t, ...agg(QS.filter(q => q.t === t.id)) }));

/* ---- Khung hiển thị ---- */
let toastT;
function toast(m) { const e = $('#toast'); e.textContent = m; clearTimeout(toastT); toastT = setTimeout(() => e.textContent = '', 4200); }
function paint(html, top) {
  const a = document.activeElement?.id; $('#main').innerHTML = html;
  if (top) { scrollTo(0, 0); $('#main h1')?.focus({ preventScroll: true }); } else if (a) document.getElementById(a)?.focus({ preventScroll: true });
}
function ask({ title, body, ok, danger, no = 'Quay lại' }) {
  return new Promise(res => {
    const d = document.createElement('dialog');
    d.innerHTML = `<div class="in"><h2>${title}</h2><div class="stk" style="gap:8px">${body}</div><div class="row" style="justify-content:flex-end"><button class="btn" value="0">${no}</button><button class="btn ${danger ? 'd' : 'p'}" value="1">${ok}</button></div></div>`;
    document.body.append(d); const back = document.activeElement;
    const end = v => { if (!d.isConnected) return; d.close(); d.remove(); if (back?.isConnected) back.focus({ preventScroll: true }); res(v); };
    d.addEventListener('click', e => { const b = e.target.closest('button'); if (b) end(b.value === '1'); });
    d.addEventListener('cancel', e => { e.preventDefault(); end(false); }); d.showModal();
  });
}
const tag = (t, c = '') => `<span class="tag ${c}">${t}</span>`;
const bar = (v, c = '') => `<div class="bar ${c}"><i style="width:${Math.round(v * 100)}%"></i></div>`;
const empty = (i, t, p, b = '') => `<div class="card empty">${ic(i)}<h2>${t}</h2><p class="mut">${p}</p><div class="row" style="justify-content:center">${b}</div></div>`;
const go = h => { if (location.hash === '#' + h) render(true); else location.hash = h; };
const slideTxt = s => /^[\d]/.test(s) ? 'Slide ' + s : s;
const srcQ = q => `Bài giảng Chương ${D.banks[q.b].lec}, slide ${esc(q.s)}`;

/* ---- Tooltip biểu đồ ---- */
function tipOn(e) { const g = e.target.closest?.('[data-tip]'), t = $('#tip'); if (!g) { t.style.display = 'none'; return; } t.textContent = g.dataset.tip; t.style.display = 'block'; const r = g.getBoundingClientRect(), w = t.offsetWidth; t.style.left = Math.min(innerWidth - w - 8, Math.max(8, r.left + r.width / 2 - w / 2)) + 'px'; t.style.top = Math.max(8, r.top - t.offsetHeight - 8) + 'px'; }
