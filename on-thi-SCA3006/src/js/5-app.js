/* ===== Điều hướng, sự kiện, đồng hồ ===== */
const NAV = [['trang-chu', 'home', 'Trang chủ'], ['ly-thuyet', 'book', 'Ôn tập lý thuyết'], ['tu-khoa', 'cards', 'Từ khóa & Flashcard'], ['so-sanh', 'cols', 'So sánh kiến thức'], ['luyen-tap', 'pen', 'Luyện tập trắc nghiệm'], ['thi-thu', 'clock', 'Thi thử tổng hợp'], ['cau-sai', 'redo', 'Sổ tay câu sai'], ['da-luu', 'mark', 'Câu hỏi đã lưu'], ['thong-ke', 'chart', 'Thống kê học tập']];
const MORE = [['du-lieu', 'save', 'Dữ liệu & sao lưu'], ['bao-cao', 'doc', 'Báo cáo kiểm tra dữ liệu']];
let view = 'trang-chu', arg = '';
function route() { const h = decodeURIComponent(location.hash.slice(1)), k = Object.keys(V).find(k => h === k || h.startsWith(k + '-')); view = k || 'trang-chu'; arg = k ? h.slice(k.length + 1) : ''; }
const dark = () => { const m = st.set.mode; if (m !== 'auto') return m === 'dark'; const t = document.documentElement.dataset.theme; return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; };
function applySet() { const r = document.documentElement; r.dataset.mode = dark() ? 'dark' : 'light'; r.classList.toggle('mini', st.set.mini); r.style.setProperty('--fs', st.set.fs + 'px'); side(); }
function side() {
  const n = { 'cau-sai': openWrongs().length, 'da-luu': Object.keys(st.bm).length, 'luyen-tap': st.sess ? 'đang dở' : 0, 'thi-thu': st.exam ? 'đang thi' : 0 }, f = ([k, i, t]) => `<a href="#${k}" ${k === view || view === 'ket-qua' && k === 'thong-ke' ? 'aria-current="page"' : ''} title="${t}">${ic(i)}<span>${t}</span>${!n[k] ? '' : typeof n[k] === 'string' ? `<span class="dot" role="img" aria-label="${n[k]}"></span>` : `<span class="n">${n[k]}</span>`}</a>`;
  $('#nav').innerHTML = NAV.map(f).join(''); $('#foot').innerHTML = MORE.map(f).join('') + `<button data-act="mode" id="md">${ic(dark() ? 'sun' : 'moon')}<span>${dark() ? 'Giao diện sáng' : 'Giao diện tối'}</span></button><button class="deskonly" data-act="mini" id="mn" title="Thu gọn hoặc mở rộng thanh bên">${ic('side')}<span>Thu gọn thanh bên</span></button>`;
}
function render(top) { $('#tip').style.display = 'none'; paint(V[view](arg), top); side(); }
function nav(open) { document.body.classList.toggle('nav', open); $('#mb').setAttribute('aria-expanded', open); if (open) $('#nav a').focus(); }

const chapQ = (c, lim = 20) => { const l = QS.filter(q => q.c === c), nw = l.filter(q => !isDone(q)); return pick(nw.length ? shuffle(nw) : shuffle(l), lim); };
const ACT = {
  go: a => go(a), chap: a => startRun('study', `Chương ${a}, ${QS.some(q => q.c === +a && !isDone(q)) ? 'câu chưa làm' : 'làm lại'}`, chapQ(+a)),
  topic: a => startRun('study', `${a} ${TP[a].t}`, shuffle(QS.filter(q => q.t === a))), focus: a => startRun('sim', `Kiểm tra ${a} ${TP[a].t}`, pick(shuffle(QS.filter(q => q.t === a)), 10)),
  theory: a => { thQ = ''; go('ly-thuyet-' + a.replace('.', '-')); }, learn: a => { if (st.th[a]) delete st.th[a]; else st.th[a] = Date.now(); save(); const op = $$('details.tp[open]').map(d => d.id), y = scrollY; render(); op.forEach(i => { const d = document.getElementById(i); if (d) d.open = true; }); scrollTo(0, y); document.getElementById('ln' + a)?.focus({ preventScroll: true }); },
  openall: () => $$('#thm details.tp').forEach(d => d.open = true), closeall: () => $$('#thm details.tp').forEach(d => d.open = false),
  flip: () => { fon = !fon; render(); }, fm: a => markCard(+a), fgo: a => { fi = (fi + +a + deck.length) % deck.length; fon = false; render(); }, fshuf: () => { fu.shuf = !fu.shuf; buildDeck(); render(); },
  fclr: () => { fu = { ch: 0, g: '', m: 'all', s: '', t: '', shuf: fu.shuf }; buildDeck(); render(); }, fct: a => { fz = null; fu = { ch: 0, g: '', m: 'all', s: '', t: a, shuf: false }; buildDeck(); go('tu-khoa'); }, fdue: () => { fz = null; fu = { ch: 0, g: '', m: 'due', s: '', t: '', shuf: true }; buildDeck(); go('tu-khoa'); },
  fquiz: () => { if (fz) buildDeck(); if (deck.length < 4) { ACT.fclr(); } startQuiz(); }, fzend: () => { fz = null; buildDeck(); render(true); }, fznext: () => { fz.i++; fz.sel = null; render(true); },
  fza: a => { const id = fz.it[fz.i].id; fz.sel = a; const r = st.fc[id] || { box: 0, n: 0, m: 0 }; r.n++; r.last = Date.now(); if (a === id) { fz.ok++; if (r.m !== 2) { r.m = 1; r.box = 1; r.due = Date.now() + DAY; } } else { r.m = 0; r.box = 0; r.due = Date.now(); } st.fc[id] = r; save(); render(); $('#fzn')?.focus({ preventScroll: true }); },
  hide: () => { cmpHide = !cmpHide; render(); }, cmpq: a => { const c = CMP.find(x => x.id === a), l = QS.filter(q => c.tp.includes(q.t)); startRun('study', 'So sánh: ' + c.t, pick(shuffle(l), 15)); },
  pch: a => { const p = pcfg(); a = +a; if (!a) p.ch = [1, 2, 3, 4, 5]; else if (p.ch.length === 5) p.ch = [a]; else { p.ch = p.ch.includes(a) ? p.ch.filter(x => x !== a) : [...p.ch, a].sort(); if (!p.ch.length) p.ch = [1, 2, 3, 4, 5]; } p.t = p.ch.includes(+p.t?.[0]) ? p.t : ''; setP(p); },
  plv: a => { const p = pcfg(); a = +a; if (!a) p.lv = [1, 2, 3, 4]; else if (p.lv.length === 4) p.lv = [a]; else { p.lv = p.lv.includes(a) ? p.lv.filter(x => x !== a) : [...p.lv, a].sort(); if (!p.lv.length) p.lv = [1, 2, 3, 4]; } setP(p); },
  pf: a => setP({ ...pcfg(), f: a }), pn: a => setP({ ...pcfg(), n: a === 'all' ? 'all' : +a }), po: a => setP({ ...pcfg(), ord: a }), pm: a => setP({ ...pcfg(), mode: a }),
  pstart: () => { const p = pcfg(), l = pool(p), n = p.n === 'all' ? l.length : Math.min(p.n, l.length); let s = pick(shuffle(l), n); if (p.ord === 'seq') s = p.n === 'all' ? l : pick(l, n); if (p.ord === 'seq') s = [...s].sort((a, b) => a.t < b.t ? -1 : a.t > b.t ? 1 : a.id < b.id ? -1 : 1); startRun(p.mode, cname(p), s, { cfg: { p } }); },
  op: a => { const r = activeRun(), id = r.ids[r.i]; if (r.chk[id]) return; r.ans[id] = +a; save(); render(); },
  check: () => { const r = st.sess, id = r.ids[r.i]; if (r.ans[id] === undefined || r.chk[id]) return; r.chk[id] = 1; record(id, r.ans[id]); save(); render(); ($('#next') || $('#fin'))?.focus({ preventScroll: true }); },
  qi: a => { const r = activeRun(); a = +a; if (!r || a < 0 || a >= r.ids.length) return; r.i = a; save(); render(); scrollTo(0, 0); }, flag: () => { const r = activeRun(), id = r.ids[r.i]; r.flag[id] ? delete r.flag[id] : r.flag[id] = 1; save(); render(); },
  pal: () => { palOpen = !palOpen; render(); }, submit,
  bm: a => { const on = st.bm[a]; if (on) { if (on.note) { ask({ title: 'Bỏ lưu câu này?', body: '<p>Ghi chú của bạn cho câu này cũng sẽ bị xóa.</p>', ok: 'Bỏ lưu và xóa ghi chú', danger: true }).then(y => { if (y) { delete st.bm[a]; save(); bmUi(a); } }); return; } delete st.bm[a]; } else st.bm[a] = { t: Date.now(), note: '' }; save(); bmUi(a); toast(on ? 'Đã bỏ lưu.' : 'Đã lưu câu hỏi.'); },
  rf: a => { resF = a; render(); }, again: a => { const r = st.ex.find(x => x.id === a), q = shuffle(r.ids.map(i => Q[i])); startRun(r.kind, r.name, q, r.kind === 'mock' ? { limit: r.limit, end: Date.now() + r.limit * 1e3, cfg: r.cfg } : { cfg: r.cfg }); },
  rewrong: a => { const r = st.ex.find(x => x.id === a); startRun('study', 'Làm lại câu sai: ' + r.name.replace(/^(Làm lại câu sai: )+/, ''), shuffle(r.ids.filter(i => r.ans[i] !== undefined && r.ans[i] !== Q[i].a).map(i => Q[i]))); },
  renew: a => { const r = st.ex.find(x => x.id === a); if (r.kind === 'mock' && r.cfg) { const e = { ...EC0, ...r.cfg }; if (plan(e).ok) return startExam(e); } go(r.kind === 'mock' ? 'thi-thu' : 'luyen-tap'); },
  pre: a => { const e = ecfg(); a = +a; setE(a ? { ...e, pre: a, n: a, m: a } : { ...e, pre: 0 }); }, ech: a => { const e = ecfg(); a = +a; if (!a) e.ch = [1, 2, 3, 4, 5]; else if (e.ch.length === 5) e.ch = [a]; else { e.ch = e.ch.includes(a) ? e.ch.filter(x => x !== a) : [...e.ch, a].sort(); if (!e.ch.length) e.ch = [1, 2, 3, 4, 5]; } setE(e); },
  mxdef: () => setE({ ...ecfg(), mx: [...MX0] }), mxfit: () => { const e = ecfg(), h = plan(e).have; let m = split(100, h); e.mx = m; const p = plan(e); if (!p.ok) { const c = split(e.n, h); e.mx = split(100, c); } setE(e); }, estart: () => { const e = ecfg(); if (plan(e).ok) startExam(e); },
  ws: a => { wf.s = a; render(); }, wredo: () => startRun('study', 'Câu sai: ' + WS[wf.s].toLowerCase() + (wf.ch ? `, Chương ${wf.ch}` : ''), shuffle(wList(wf.s))), wgrp: a => startRun('study', 'Câu sai: ' + GN[wf.g](wf.g === 't' ? a : +a), shuffle(wList(wf.s).filter(q => String(q[wf.g]) === a))), wtop: a => startRun('study', `Câu sai mục ${a}`, shuffle(openWrongs().filter(q => q.t === a))),
  bmq: () => startRun('study', 'Câu hỏi đã lưu', shuffle(bmSel())),
  exp: exportFile, cpy: async () => { try { await navigator.clipboard.writeText(dump()); toast('Đã sao chép. Dán vào một tệp văn bản để giữ lại.'); } catch (e) { const t = $('#impt'); t.value = dump(); t.focus(); t.select(); toast('Trình duyệt chặn sao chép. Nội dung đã hiện trong ô bên dưới, hãy chép thủ công.'); } },
  pickf: () => $('#impf').click(), impp: () => { const t = $('#impt').value.trim(); t ? importText(t) : toast('Dán nội dung sao lưu vào ô trước.'); },
  reset: async () => { if (!await ask({ title: 'Xóa toàn bộ tiến độ?', body: `<p>Sẽ xóa ${agg(QS).n} lượt làm, ${wrongs().length} câu sai, ${Object.keys(st.bm).length} câu đã lưu và ${st.ex.length} kết quả. Không thể hoàn tác nếu chưa xuất bản sao lưu.</p>`, ok: 'Xóa toàn bộ tiến độ', danger: true })) return; const s = st.set; st = blank(); st.set = s; deck = []; fz = null; save(); render(true); toast('Đã xóa toàn bộ tiến độ.'); },
  fsz: a => { st.set.fs = +a; save(); applySet(); render(); }, mode: () => { st.set.mode = dark() ? 'light' : 'dark'; save(); applySet(); $('#md').focus(); }, mini: () => { st.set.mini = !st.set.mini; save(); applySet(); $('#mn').focus(); }, menu: () => nav(!document.body.classList.contains('nav')), close: () => nav(false)
};
const setP = p => { st.pc = p; save(); render(); }, setE = e => { st.ec = e; save(); render(); };
function bmUi(id) { const b = document.getElementById('bm-' + id); if (b) { const on = !!st.bm[id]; b.setAttribute('aria-pressed', on); b.title = on ? 'Bỏ lưu câu này' : 'Lưu câu này'; b.setAttribute('aria-label', b.title); } if (view === 'da-luu') render(); side(); }

document.addEventListener('click', e => {
  const hc = e.target.closest('.hide td:not(:first-child)'); if (hc) { hc.classList.toggle('sh'); return; }
  const l = e.target.closest('#side a'); if (l) { nav(false); if (l.hash === location.hash) { e.preventDefault(); render(true); } return; }
  const b = e.target.closest('[data-act]'); if (!b || b.disabled) return; const i = b.dataset.act.indexOf(':'), k = i < 0 ? b.dataset.act : b.dataset.act.slice(0, i); lastAct = Date.now(); ACT[k]?.(i < 0 ? undefined : b.dataset.act.slice(i + 1));
});
document.addEventListener('input', e => {
  const t = e.target; lastAct = Date.now();
  if (t.id === 'thq') { thQ = t.value; $('#thr').innerHTML = thSearch(); $('#thm').hidden = fold(thQ.trim()).length > 1; }
  else if (t.id === 'fs') { fu.s = t.value; buildDeck(); const p = t.selectionStart; render(); const n = $('#fs'); n.focus(); n.setSelectionRange(p, p); }
  else if (t.id === 'bs') { bf.s = t.value; $('#blist').innerHTML = bmList(); }
  else if (t.dataset.note && st.bm[t.dataset.note]) { st.bm[t.dataset.note].note = t.value; save(); }
});
document.addEventListener('change', e => {
  const t = e.target, d = t.dataset;
  if (d.fu) { fu[d.fu] = d.fu === 'ch' ? +t.value : t.value; buildDeck(); render(); } else if (t.id === 'cmps') go('so-sanh-' + t.value); else if (d.pc) setP({ ...pcfg(), t: t.value });
  else if (d.ec) { const e2 = ecfg(); e2[d.ec] = t.value; st.ec = e2; st.ec = ecfg(); save(); render(); } else if (d.mx) { const e2 = ecfg(); e2.mx[+d.mx] = t.value; st.ec = e2; st.ec = ecfg(); save(); render(); }
  else if (d.wf) { wf[d.wf] = d.wf === 'ch' ? +t.value : t.value; render(); } else if (d.bf) { bf.ch = +t.value; render(); }
  else if (t.id === 'impf' && t.files[0]) { const f = t.files[0]; t.value = ''; f.text().then(importText, () => toast('Không đọc được tệp này. Thử chọn lại.')); }
});
document.addEventListener('toggle', e => { if (e.target.matches?.('details.qi')) openItem(e.target); if (e.target.matches?.('details.tp')) drawMap(); }, true);
document.addEventListener('mouseover', tipOn); document.addEventListener('focusin', tipOn);
document.addEventListener('keydown', e => {
  lastAct = Date.now(); if (e.key === 'Escape' && document.body.classList.contains('nav')) { nav(false); $('#mb').focus(); return; }
  if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]') || !e.target.closest || e.target.closest('input,textarea,select')) return;
  const r = activeRun(), btn = e.target.closest('button,a,summary');
  if (r) {
    const id = r.ids[r.i], n = '1234'.indexOf(e.key), m = 'abcd'.indexOf(e.key.toLowerCase()), k = n >= 0 && e.key ? n : m;
    if (k >= 0 && e.key.length === 1) { ACT.op(r.ord[id][k]); return; } if (e.key === 'ArrowRight') ACT.qi(r.i + 1); else if (e.key === 'ArrowLeft') ACT.qi(r.i - 1);
    else if (e.key === 'Enter' && (!btn || btn.classList.contains('op'))) { e.preventDefault(); if (r.kind === 'study' && !r.chk[id]) ACT.check(); else ACT.qi(r.i + 1); }
  } else if (view === 'tu-khoa' && !fz && deck.length) { if (e.key === ' ' && !btn) { e.preventDefault(); ACT.flip(); } else if (e.key === 'ArrowRight') ACT.fgo(1); else if (e.key === 'ArrowLeft') ACT.fgo(-1); else if ('123'.includes(e.key)) markCard(+e.key - 1); }
});
addEventListener('hashchange', () => { route(); if (view !== 'tu-khoa') fz = null; nav2(); render(!/^\d-\d/.test(arg) || view !== 'ly-thuyet'); });
const nav2 = () => document.body.classList.remove('nav');
addEventListener('storage', e => { if (e.key === KEY && e.newValue) { try { st = clean(JSON.parse(e.newValue)); applySet(); render(); } catch (x) { } } });   // đồng bộ giữa hai thẻ trình duyệt
new MutationObserver(applySet).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', applySet);

/* Đồng hồ: đếm giờ học khi trang đang hiện và có thao tác trong 3 phút; tự nộp bài khi hết giờ */
let lastAct = Date.now(), tk = 0;
['pointerdown', 'scroll'].forEach(n => addEventListener(n, () => lastAct = Date.now(), { passive: true }));
function tick() {
  const vis = document.visibilityState === 'visible', act = vis && Date.now() - lastAct < 18e4, x = st.exam;
  if (act) { const k = dayKey(); st.time[k] = (st.time[k] || 0) + 1; if (view === 'luyen-tap' && st.sess) st.sess.used++; }
  if (x) {
    const s = left(x), lim = x.limit;
    if (s <= 0) { $$('dialog[open]').forEach(d => d.remove()); const here = view === 'thi-thu', n = finish(x, true); toast(n ? 'Hết giờ. Bài đã được tự động nộp.' : 'Hết giờ. Bạn chưa trả lời câu nào nên bài không được lưu.'); if (n) go('ket-qua-' + x.id); else if (here) render(true); else side(); }
    else { const w = lim > 900 ? 300 : Math.round(lim * .2); if (s === w && lim > 60) toast(`Còn ${dur(s)}. Kiểm tra các câu chưa trả lời.`); if (s === 60 && w > 60) toast('Còn 1 phút.'); if (view === 'thi-thu') { const c = $('#clk'); if (c) { c.lastElementChild.textContent = clock(s); c.classList.toggle('low', s <= w); } } }
  } else if (view === 'luyen-tap' && st.sess) { const c = $('#clk'); if (c) c.lastElementChild.textContent = clock(st.sess.used); }
  if (act && ++tk % 10 === 0) save();
}
addEventListener('pagehide', save);

load(); route(); applySet(); render(); setInterval(tick, 1000); if (st.exam && left(st.exam) <= 0) tick();
$('#main').removeAttribute('aria-busy');
