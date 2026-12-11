/* ===== Chọn câu, làm bài, chấm điểm ===== */
const isDone = q => !!st.q[q.id]?.n;
/* Tránh hai câu gần như trùng ý nằm chung một lượt khi còn đủ câu khác để thay */
function pick(list, n) { const out = [], set = new Set(), skip = []; for (const q of list) { if (out.length >= n) break; if (q.sim && set.has(q.sim)) { skip.push(q); continue; } out.push(q); set.add(q.id); } while (out.length < n && skip.length) out.push(skip.shift()); return out; }
const order = q => q.fx ? [0, 1, 2, 3] : shuffle([0, 1, 2, 3]);   // fx: phương án phụ thuộc vị trí thì giữ nguyên thứ tự
const mkRun = (kind, name, qs, x = {}) => ({ id: uid(), kind, name, ids: qs.map(q => q.id), ord: Object.fromEntries(qs.map(q => [q.id, order(q)])), ans: {}, chk: {}, flag: {}, i: 0, t0: Date.now(), used: 0, limit: 0, end: 0, cfg: null, ...x });
async function startRun(kind, name, qs, x) {
  if (!qs.length) { toast('Không có câu hỏi phù hợp.'); return; }
  const slot = kind === 'mock' ? 'exam' : 'sess', cur = st[slot];
  if (cur && Object.keys(cur.ans).length && !await ask({ title: kind === 'mock' ? 'Bỏ bài thi đang làm?' : 'Thay phiên đang làm dở?', body: `<p>“${esc(cur.name)}” đã chọn đáp án ${Object.keys(cur.ans).length}/${cur.ids.length} câu. ${cur.kind === 'study' ? 'Các câu đã kiểm tra vẫn được lưu trong thống kê.' : 'Các câu trong phiên này chưa được chấm và sẽ không được lưu.'}</p>`, ok: 'Bắt đầu phiên mới' })) return;
  st[slot] = mkRun(kind, name, qs, x); save(); go(kind === 'mock' ? 'thi-thu' : 'luyen-tap');
}

/* ---- Cấu hình luyện tập ---- */
const PC0 = { ch: [1, 2, 3, 4, 5], t: '', lv: [1, 2, 3, 4], f: 'all', n: 20, mode: 'study', ord: 'rand' };
const pcfg = () => { const p = { ...PC0, ...(st.pc || {}) }; p.ch = (Array.isArray(p.ch) ? p.ch : []).filter(c => c >= 1 && c <= 5); p.lv = (Array.isArray(p.lv) ? p.lv : []).filter(c => c >= 1 && c <= 4); if (p.t && !(TP[p.t] && p.ch.includes(+p.t[0]))) p.t = ''; p.n = p.n === 'all' ? 'all' : [10, 20, 30, 40, 50, 60].includes(+p.n) ? +p.n : 20; return p; };
const FL = { all: 'Tất cả câu', new: 'Chưa làm', wrong: 'Từng làm sai', bm: 'Đã lưu' };
const pool = p => QS.filter(q => p.ch.includes(q.c) && (!p.t || q.t === p.t) && p.lv.includes(q.l) && (p.f === 'new' ? !isDone(q) : p.f === 'wrong' ? st.q[q.id]?.w : p.f === 'bm' ? st.bm[q.id] : true));
const cname = p => (p.t ? `${p.t} ${TP[p.t].t}` : p.ch.length === 5 ? 'Cả 5 chương' : 'Chương ' + p.ch.join(', ')) + (p.f !== 'all' ? `, ${FL[p.f].toLowerCase()}` : '');
V['luyen-tap'] = () => {
  if (st.sess) return runView(st.sess);
  const p = pcfg(), list = pool(p), n = p.n === 'all' ? list.length : Math.min(p.n, list.length), tg = (arr, v) => arr.includes(v);
  const chip = (id, on, act, t) => `<button class="chip" id="${id}" aria-pressed="${on}" data-act="${act}">${t}</button>`;
  return `<div class="head"><h1 tabindex="-1">Luyện tập trắc nghiệm</h1><p>Chọn phạm vi, mức độ và số câu. Web luôn cho biết còn bao nhiêu câu phù hợp.</p></div>
  <div class="fcw"><div class="card stk g24">
   <div class="f" role="group" aria-label="Chương">Chương<div class="chips">${chip('pa', p.ch.length === 5, 'pch:0', 'Cả 5 chương')}${CH.map(c => chip('pc' + c.n, p.ch.length < 5 && tg(p.ch, c.n), 'pch:' + c.n, 'Chương ' + c.n)).join('')}</div></div>
   <label class="f" for="pt">Chủ đề<select id="pt" data-pc="t"><option value="">Tất cả chủ đề trong phạm vi đã chọn</option>${CH.filter(c => tg(p.ch, c.n)).map(c => `<optgroup label="Chương ${c.n}">${c.topics.map(t => `<option value="${t.id}" ${p.t === t.id ? 'selected' : ''}>${t.id}. ${esc(t.t)} (${QS.filter(q => q.t === t.id).length})</option>`).join('')}</optgroup>`).join('')}</select></label>
   <div class="f" role="group" aria-label="Mức độ">Mức độ<div class="chips">${chip('la', p.lv.length === 4, 'plv:0', 'Tất cả')}${[1, 2, 3, 4].map(l => chip('l' + l, p.lv.length < 4 && tg(p.lv, l), 'plv:' + l, LV[l])).join('')}</div></div>
   <div class="f" role="group" aria-label="Lọc câu">Lọc câu<div class="chips">${Object.entries(FL).map(([k, v]) => chip('f' + k, p.f === k, 'pf:' + k, `${v} <span class="num" style="opacity:.8">(${pool({ ...p, f: k }).length})</span>`)).join('')}</div></div>
   <div class="f" role="group" aria-label="Số câu">Số câu<div class="chips">${[10, 20, 30, 40, 50, 60, 'all'].map(v => chip('n' + v, p.n === v, 'pn:' + v, v === 'all' ? 'Tất cả' : v)).join('')}</div></div>
   <div class="f" role="group" aria-label="Thứ tự">Thứ tự câu<div class="chips">${chip('or', p.ord === 'rand', 'po:rand', 'Ngẫu nhiên')}${chip('os', p.ord === 'seq', 'po:seq', 'Theo chương và chủ đề')}</div></div></div>
  <div class="card stk"><div class="f" role="group" aria-label="Chế độ">Chế độ<button class="chip" id="ms" style="display:grid;gap:2px" aria-pressed="${p.mode === 'study'}" data-act="pm:study"><b>Học tập</b><span class="sm">Xem đáp án và giải thích ngay sau mỗi câu</span></button><button class="chip" id="me" style="display:grid;gap:2px" aria-pressed="${p.mode === 'sim'}" data-act="pm:sim"><b>Kiểm tra</b><span class="sm">Chỉ xem đáp án sau khi nộp bài</span></button></div>
   <div role="status"><div class="big num" style="font-size:40px">${n} <small style="color:var(--mut)">câu</small></div><p class="sm mut">${list.length} câu phù hợp${p.n !== 'all' && list.length < p.n ? `, ít hơn ${p.n} câu bạn chọn` : ''}. Phương án được đảo ngẫu nhiên.</p></div>
   <button class="btn p" id="pgo" data-act="pstart" ${n ? '' : 'disabled'}>${ic('play')}Bắt đầu luyện ${n} câu</button>${n ? '' : '<p class="sm mut">Không có câu nào khớp. Hãy nới phạm vi, mức độ hoặc bộ lọc.</p>'}</div></div>`;
};

/* ---- Màn hình làm bài (dùng chung) ---- */
function whyHtml(q, ord, chosen) {
  const t = TP[q.t], tip = t.b.find(b => b.k === 'm')?.i[0], mix = t.b.find(b => b.k === 'w')?.i.slice(0, 2) || [];
  return `<div class="ex"><div class="call bl"><b>${ic('check')}Vì sao ${LET[ord.indexOf(q.a)]} đúng</b><p>${md(q.e)}</p></div>
  <div><b>Vì sao các phương án khác sai</b><ul class="why" style="margin-top:8px">${ord.map((o, i) => o === q.a ? '' : `<li><span class="k">${LET[i]}</span><span>${md(q.w[o])}${o === chosen ? ' <b>(bạn đã chọn)</b>' : ''}</span></li>`).join('')}</ul></div>
  <div class="call y"><b>${ic('bulb')}Từ khóa cần nhớ</b><p>${md(q.k)}</p></div>
  <details><summary style="cursor:pointer;font-weight:600;min-height:32px">Kiến thức liên quan: ${esc(t.t)}</summary><div class="stk" style="gap:8px;padding-top:8px">${tip ? `<p>${md(tip)}</p>` : ''}${mix.length ? `<ul style="padding-left:20px">${mix.map(x => `<li>${md(x)}</li>`).join('')}</ul>` : ''}</div></details>
  <div class="row sp"><span class="sm mut">Nguồn: ${srcQ(q)}. Mã câu ${q.id}</span><button class="btn q" data-act="theory:${q.t}">${ic('book')}Ôn mục ${q.t}</button></div></div>`;
}
const opts = (q, ord, chosen, show, act) => `<div class="ops" role="group" aria-label="Các phương án">${ord.map((o, i) => { const s = show ? o === q.a ? 'ok' : o === chosen ? 'no' : '' : o === chosen ? 'sel' : '', T = act ? 'button' : 'div'; return `<${T} class="op ${s}" ${act ? `data-act="op:${o}" id="op${i}" aria-pressed="${o === chosen}"` : ''}><span class="k">${LET[i]}</span><span class="tx">${esc(q.o[o])}</span><span class="st">${show && o === q.a ? ic('check') + (o === chosen ? 'Bạn chọn đúng' : 'Đáp án đúng') : show && o === chosen ? ic('x') + 'Bạn chọn' : ''}</span></${T}>`; }).join('')}</div>`;
const bmBtn = id => `<button class="btn ic" data-act="bm:${id}" id="bm-${id}" aria-pressed="${!!st.bm[id]}" title="${st.bm[id] ? 'Bỏ lưu câu này' : 'Lưu câu này'}" aria-label="${st.bm[id] ? 'Bỏ lưu câu này' : 'Lưu câu này'}">${ic('mark')}</button>`;
const left = r => Math.max(0, Math.round((r.end - Date.now()) / 1000));
let palOpen = false;
function runView(r) {
  const q = Q[r.ids[r.i]], study = r.kind === 'study', mock = r.kind === 'mock', show = !!r.chk[q.id], a = r.ans[q.id], done = Object.keys(study ? r.chk : r.ans).length, last = r.i === r.ids.length - 1;
  const okN = study ? r.ids.filter(i => r.chk[i] && r.ans[i] === Q[i].a).length : 0;
  return `<div class="rtop"><div class="row sp"><h1 tabindex="-1">${esc(r.name)}</h1><div class="row">${mock ? `<span class="time" id="clk" role="timer" aria-label="Thời gian còn lại">${ic('clock')}<span>${clock(left(r))}</span></span>` : `<span class="mut num" id="clk">${ic('clock').replace('class="i"', 'class="i" style="vertical-align:-5px"')} <span>${clock(r.used)}</span></span>`}<button class="btn" id="palbtn" data-act="pal" aria-expanded="${palOpen}">Bảng câu</button><button class="btn ${mock || !study ? 'p' : ''}" id="sub" data-act="submit">${study ? 'Kết thúc' : 'Nộp bài'}</button></div></div>${bar(done / r.ids.length)}<div class="row sp sm mut num"><span>${study ? 'Đã kiểm tra' : 'Đã trả lời'} ${done}/${r.ids.length}</span>${study ? `<span>Đúng ${okN}, sai ${done - okN}</span>` : `<span>Cắm cờ ${Object.keys(r.flag).length}</span>`}</div></div>
  <div class="run ${palOpen ? 'sp1' : ''}"><div class="stk"><article class="card qc stk"><div class="row sp"><div class="row"><b class="num">Câu ${r.i + 1}</b>${tag(LV[q.l])}${tag('Chương ' + q.c)}</div><div class="row">${study ? '' : `<button class="btn ic" data-act="flag" id="flag" aria-pressed="${!!r.flag[q.id]}" title="Cắm cờ để xem lại" aria-label="Cắm cờ để xem lại">${ic('flag')}</button>`}${bmBtn(q.id)}</div></div>
   <p class="qt">${esc(q.q)}</p>${opts(q, r.ord[q.id], a, show, !show)}
   ${show ? `<div class="row" role="status">${a === q.a ? tag(ic('check') + 'Chính xác', 'g') : tag(ic('x') + 'Chưa đúng, câu này đã vào Sổ tay câu sai', 'r')}</div>${whyHtml(q, r.ord[q.id], a)}` : ''}</article>
   <div class="nv"><button class="btn" id="prev" data-act="qi:${r.i - 1}" ${r.i ? '' : 'disabled'}>${ic('left')}Trước</button><span class="grow"></span>${study && !show ? `<button class="btn p" id="chk" data-act="check" ${a === undefined ? 'disabled' : ''}>Kiểm tra đáp án</button>` : ''}${last ? (study && !show ? '' : `<button class="btn p" id="fin" data-act="submit">${study ? 'Xem kết quả' : 'Nộp bài'}</button>`) : `<button class="btn ${study && !show ? '' : 'p'}" id="next" data-act="qi:${r.i + 1}">Tiếp${ic('right')}</button>`}</div></div>
  <aside class="card pal stk" aria-label="Bảng câu hỏi"><b>Bảng câu hỏi</b><div class="pg">${r.ids.map((id, i) => { const c = study ? r.chk[id] ? r.ans[id] === Q[id].a ? 'ok' : 'no' : '' : r.ans[id] !== undefined ? 'a' : ''; return `<button data-act="qi:${i}" id="g${i}" class="${c} ${i === r.i ? 'cur' : ''} ${r.flag[id] ? 'fl' : ''}" aria-label="Câu ${i + 1}${c === 'a' ? ', đã trả lời' : c === 'ok' ? ', đúng' : c === 'no' ? ', sai' : ', chưa làm'}${r.flag[id] ? ', cắm cờ' : ''}" ${i === r.i ? 'aria-current="true"' : ''}>${i + 1}</button>`; }).join('')}</div>
  <div class="lg">${study ? '<span><i class="ok"></i>Đúng</span><span><i class="no"></i>Sai</span>' : '<span><i class="a"></i>Đã trả lời</span><span><i class="f"></i>Cắm cờ</span>'}<span><i></i>Chưa làm</span><span><i class="c"></i>Đang xem</span></div>${mock || r.kind === 'sim' ? '<p class="sm mut">Có thể đổi đáp án đến khi nộp bài.</p>' : ''}<p class="sm mut deskonly">Phím tắt: 1–4 chọn, Enter ${study ? 'kiểm tra/câu tiếp' : 'câu tiếp'}, ← → chuyển câu.</p></aside></div>`;
}
const activeRun = () => view === 'luyen-tap' ? st.sess : view === 'thi-thu' ? st.exam : null;
function finish(r, auto) {
  r.ok = 0; r.bad = 0; r.un = 0; r.auto = !!auto; r.t = auto && r.end ? Math.min(r.end, Date.now()) : Date.now();
  for (const id of r.ids) { const a = r.ans[id], got = r.kind === 'study' ? r.chk[id] : a !== undefined; if (!got) { r.un++; delete r.ans[id]; continue; } const ok = r.kind === 'study' ? a === Q[id].a : record(id, a); ok ? r.ok++ : r.bad++; }
  if (r.kind === 'mock') r.used = Math.max(0, Math.min(r.limit, Math.round((r.t - r.t0) / 1000)));
  if (r.kind === 'mock') st.exam = null; else st.sess = null;
  if (r.ok + r.bad) { st.ex.unshift(r); if (st.ex.length > 60) st.ex.pop(); }
  save(); return r.ok + r.bad;
}
async function submit() {
  const r = activeRun(); if (!r) return; const un = r.ids.filter(i => r.kind === 'study' ? !r.chk[i] : r.ans[i] === undefined).length, back = r.kind === 'mock' ? 'thi-thu' : 'luyen-tap';
  if (un) {
    const none = un === r.ids.length;
    if (!await ask({ title: r.kind === 'study' ? 'Kết thúc phiên luyện?' : 'Nộp bài?', body: none ? '<p>Bạn chưa làm câu nào. Phiên này sẽ bị hủy và không tính vào thống kê.</p>' : `<p>Còn <b>${un} câu ${r.kind === 'study' ? 'chưa kiểm tra' : 'chưa trả lời'}</b>${r.kind === 'study' ? '' : ', mỗi câu bỏ trống tính 0 điểm'}.</p>${r.kind !== 'study' && Object.keys(r.flag).length ? `<p>Có ${Object.keys(r.flag).length} câu đang cắm cờ.</p>` : ''}`, ok: none ? 'Hủy phiên' : r.kind === 'study' ? 'Kết thúc và xem kết quả' : 'Nộp bài', no: 'Làm tiếp', danger: none })) return;
    if (!(r.kind === 'mock' ? st.exam : st.sess)) return;          // đã tự nộp trong lúc hỏi
  } else if (r.kind === 'mock' && !await ask({ title: 'Nộp bài?', body: `<p>Bạn đã trả lời đủ ${r.ids.length} câu, còn ${clock(left(r))}.</p>`, ok: 'Nộp bài', no: 'Xem lại bài' })) return;
  if (activeRun() !== r) return;
  palOpen = false; finish(r) ? go('ket-qua-' + r.id) : go(back);
}

/* ---- Kết quả ---- */
const brk = (r, key) => { const m = new Map(); for (const id of r.ids) { const k = key(Q[id]); const x = m.get(k) || [0, 0]; x[1]++; if (r.ans[id] === Q[id].a) x[0]++; m.set(k, x); } return [...m].sort((a, b) => a[0] < b[0] ? -1 : 1); };
const hbars = rows => `<div class="hb">${rows.map(([l, a, b, x]) => `<div><div class="row"><span>${l}</span><span class="num"><b>${pct(a, b)}%</b> <span class="mut sm">(${a}/${b}${x || ''})</span></span></div>${bar(b ? a / b : 0)}</div>`).join('')}</div>`;
let resF = 'bad';
V['ket-qua'] = arg => {
  const r = st.ex.find(x => x.id === arg); if (!r) return empty('info', 'Không tìm thấy kết quả này', 'Bài có thể đã bị xóa khi đặt lại dữ liệu.', '<button class="btn p" data-act="go:thong-ke">Xem thống kê</button>');
  const n = r.ids.length, done = r.ok + r.bad, sc = 10 * r.ok / n, wrong = r.ids.filter(i => r.ans[i] !== undefined && r.ans[i] !== Q[i].a), tps = brk(r, q => q.t).map(([t, x]) => ({ t, ok: x[0], n: x[1], miss: x[1] - x[0] })).filter(x => x.miss).sort((a, b) => b.miss - a.miss || a.ok / a.n - b.ok / b.n).slice(0, 4);
  const list = r.ids.map((id, i) => ({ id, i })).filter(({ id }) => resF === 'all' || (resF === 'bad' ? wrong.includes(id) : r.ans[id] === undefined));
  return `<div class="head"><h1 tabindex="-1">Kết quả: ${esc(r.name)}</h1><p>${when(r.t)}${r.auto ? '. Bài được tự động nộp khi hết giờ.' : ''}</p></div><div class="stk g24">
  <section class="card score"><div class="big num">${r.kind === 'study' ? `${r.ok}<small>/${done} đúng</small>` : `${dec(sc)}<small>/10</small>`}</div><div class="stk"><div class="row">${tag(ic('check') + r.ok + ' đúng', 'g')}${tag(ic('x') + r.bad + ' sai', 'r')}${tag(r.un + (r.kind === 'study' ? ' chưa làm' : ' bỏ trống'))}${tag(pct(r.ok, r.kind === 'study' ? done : n) + '% chính xác', 'b')}${tag(ic('clock') + dur(r.used) + (r.limit ? ' / ' + dur(r.limit) : ''))}</div>
   <div class="row"><button class="btn p" data-act="again:${r.id}">${ic('redo')}${r.kind === 'mock' ? 'Làm lại đề này' : 'Làm lại bộ câu này'}</button>${wrong.length ? `<button class="btn" data-act="rewrong:${r.id}">Chỉ làm lại ${wrong.length} câu sai</button>` : ''}<button class="btn" data-act="renew:${r.id}">Tạo đề mới</button></div></div></section>
  <section class="two"><div class="card stk"><h2>Theo chương</h2>${hbars(brk(r, q => q.c).map(([k, x]) => ['Chương ' + k, ...x]))}</div><div class="card stk"><h2>Theo mức độ</h2>${hbars(brk(r, q => q.l).map(([k, x]) => [LV[k], ...x]))}</div></section>
  ${tps.length ? `<section class="card stk"><h2>Nên ôn lại</h2><ul style="list-style:none;padding:0" class="stk">${tps.map(x => `<li class="row sp"><span><b>${x.t}. ${esc(TP[x.t].t)}</b> <span class="mut sm">mất điểm ${x.miss}/${x.n} câu</span></span><span class="row"><button class="btn" data-act="theory:${x.t}">Ôn lý thuyết</button><button class="btn q" data-act="topic:${x.t}">Luyện mục này</button></span></li>`).join('')}</ul></section>` : `<div class="call"><b>${ic('check')}Không mất điểm câu nào.</b></div>`}
  <section class="stk"><h2>Xem lại từng câu</h2><div class="chips">${[['bad', `Câu sai (${wrong.length})`], ['un', `Chưa trả lời (${r.un})`], ['all', `Toàn bộ (${n})`]].map(([k, t]) => `<button class="chip" id="rf${k}" aria-pressed="${resF === k}" data-act="rf:${k}">${t}</button>`).join('')}</div>
  <div class="ql">${list.length ? list.map(({ id, i }) => qItem(Q[id], { n: i + 1, ord: r.ord[id], a: r.ans[id], st: r.ans[id] === undefined ? tag('Chưa trả lời') : r.ans[id] === Q[id].a ? tag('Đúng', 'g') : tag('Sai', 'r') })).join('') : '<p class="mut">Không có câu nào trong nhóm này.</p>'}</div></section></div>`;
};
/* Một câu dạng thu gọn, mở ra mới dựng nội dung chi tiết */
const qItem = (q, x) => `<details class="qi" data-q="${q.id}" data-o="${(x.ord || [0, 1, 2, 3]).join('')}" data-a="${x.a ?? ''}" ${x.note ? 'data-n="1"' : ''}><summary><span class="row">${x.n ? `<b class="num">Câu ${x.n}</b>` : ''}${x.st || ''}${tag(LV[q.l])}${tag(`Ch.${q.c}, mục ${q.t}`)}</span><span class="qx">${esc(q.q)}</span>${x.sub ? `<span class="sm mut">${x.sub}</span>` : ''}</summary><div class="bd"></div></details>`;
function openItem(d) {
  const b = $('.bd', d); if (!d.open || b.childElementCount) return; const q = Q[d.dataset.q], o = [...d.dataset.o].map(Number), a = d.dataset.a === '' ? undefined : +d.dataset.a;
  b.innerHTML = opts(q, o, a, true, false) + whyHtml(q, o, a) + `<div class="row">${bmBtn(q.id)}<span class="sm mut">Lưu câu</span></div>` + (d.dataset.n ? `<label class="f" for="nt-${q.id}">Ghi chú của bạn<textarea id="nt-${q.id}" data-note="${q.id}" maxlength="2000">${esc(st.bm[q.id]?.note)}</textarea></label>` : '');
}

/* ---- Thi thử ---- */
const PRE = [30, 40, 50, 60, 80], MX0 = [25, 25, 30, 20], EC0 = { n: 40, m: 40, pre: 40, ch: [1, 2, 3, 4, 5], mx: MX0 };
const ecfg = () => { const e = { ...EC0, ...(st.ec || {}) }; e.ch = (Array.isArray(e.ch) ? e.ch : []).filter(c => c >= 1 && c <= 5); e.mx = Array.isArray(e.mx) && e.mx.length === 4 ? e.mx.map(v => Math.min(100, Math.max(0, Math.round(N(v))))) : [...MX0]; e.n = Math.min(QS.length, Math.max(1, Math.round(N(e.n, 40)))); e.m = Math.min(300, Math.max(1, Math.round(N(e.m, 40)))); return e; };
function split(n, w) { const s = sum(w); if (!s) return w.map(() => 0); const x = w.map(v => n * v / s), f = x.map(Math.floor); let r = n - sum(f); x.map((v, i) => [v - f[i], i]).sort((a, b) => b[0] - a[0]).slice(0, r).forEach(([, i]) => f[i]++); return f; }
function plan(e) { const need = split(e.n, e.mx), have = [1, 2, 3, 4].map(l => QS.filter(q => e.ch.includes(q.c) && q.l === l).length); return { need, have, ok: e.ch.length > 0 && sum(e.mx) === 100 && need.every((v, i) => v <= have[i]) }; }
/* Bốc câu: đúng số câu từng mức độ, chia giữa các chương theo tỷ lệ câu hiện có */
function build(e) {
  const { need } = plan(e), out = [], has = new Set();
  need.forEach((k, i) => { const by = e.ch.map(c => shuffle(QS.filter(q => q.c === c && q.l === i + 1))), quota = split(k, by.map(x => x.length)), rest = []; by.forEach((b, j) => { let c = 0; for (const q of b) { if (c < quota[j] && !(q.sim && has.has(q.sim))) { out.push(q); has.add(q.id); c++; } else rest.push(q); } });
    while (out.filter(q => q.l === i + 1).length < k) { const j = rest.findIndex(q => !(q.sim && has.has(q.sim))); const q = rest.splice(Math.max(0, j), 1)[0]; if (!q) break; out.push(q); has.add(q.id); } });
  return shuffle(out);
}
const startExam = e => startRun('mock', `Đề ${e.n} câu / ${e.m} phút, ${e.ch.length === 5 ? 'cả 5 chương' : 'Chương ' + e.ch.join(', ')}`, build(e), { limit: e.m * 60, end: Date.now() + e.m * 6e4, cfg: { n: e.n, m: e.m, ch: e.ch, mx: e.mx } });
V['thi-thu'] = () => {
  if (st.exam) return runView(st.exam); const e = ecfg(), p = plan(e), s = sum(e.mx), hist = st.ex.filter(x => x.kind === 'mock');
  const tot = sum(p.have), msg = !e.ch.length ? 'Chọn ít nhất một chương.' : s !== 100 ? `Tổng tỷ lệ đang là ${s}%, cần đúng 100%.` : p.need.some((v, i) => v > p.have[i]) ? 'Phạm vi này không đủ câu: ' + p.need.map((v, i) => v > p.have[i] ? `${LV[i + 1]} cần ${v}, có ${p.have[i]}` : '').filter(Boolean).join('; ') + '.' : '';
  return `<div class="head"><h1 tabindex="-1">Thi thử tổng hợp</h1><p>Đây là các cấu hình để <b>tự luyện</b>, không phải cấu trúc đề thi chính thức của học phần.</p></div><div class="stk g24"><section class="fcw"><div class="card stk g24">
   <div class="f" role="group" aria-label="Cấu hình">Số câu và thời gian<div class="presets">${PRE.map(n => `<button class="chip" id="pr${n}" aria-pressed="${e.pre === n}" data-act="pre:${n}"><b>${n} câu</b><small>${n} phút</small></button>`).join('')}<button class="chip" id="pr0" aria-pressed="${e.pre === 0}" data-act="pre:0"><b>Tùy chỉnh</b><small>tự đặt</small></button></div></div>
   ${e.pre === 0 ? `<div class="two"><label class="f" for="en">Số câu (1–${tot || 402})<input type="number" id="en" data-ec="n" min="1" max="402" value="${e.n}" inputmode="numeric"></label><label class="f" for="em">Thời gian (phút, 1–300)<input type="number" id="em" data-ec="m" min="1" max="300" value="${e.m}" inputmode="numeric"></label></div>` : ''}
   <div class="f" role="group" aria-label="Phạm vi">Phạm vi<div class="chips"><button class="chip" id="ea" aria-pressed="${e.ch.length === 5}" data-act="ech:0">Cả 5 chương</button>${CH.map(c => `<button class="chip" id="ec${c.n}" aria-pressed="${e.ch.length < 5 && e.ch.includes(c.n)}" data-act="ech:${c.n}">Chương ${c.n}</button>`).join('')}</div></div>
   <div class="f" role="group" aria-label="Ma trận mức độ">Ma trận mức độ<div class="mx" style="font-weight:400"><b class="hd">Mức độ</b><b class="hd">Tỷ lệ %</b><b class="hd">Số câu</b><b class="hd">Ngân hàng có</b>${[0, 1, 2, 3].map(i => `<label for="mx${i}">${LV[i + 1]}</label><input type="number" id="mx${i}" data-mx="${i}" min="0" max="100" value="${e.mx[i]}" inputmode="numeric"><b class="num">${p.need[i]}</b><span class="av sm ${p.need[i] > p.have[i] ? '' : 'mut'}" ${p.need[i] > p.have[i] ? 'style="color:var(--bad);font-weight:600"' : ''}>${p.have[i]} câu ${p.need[i] > p.have[i] ? '(không đủ)' : 'trong phạm vi'}</span>`).join('')}</div><div class="row"><button class="btn q" data-act="mxdef">Về mặc định 25 / 25 / 30 / 20</button>${e.ch.length && e.n <= tot ? '<button class="btn q" data-act="mxfit">Chia theo số câu hiện có</button>' : ''}</div></div></div>
  <div class="card stk"><div><div class="big num" style="font-size:40px">${e.n} <small style="color:var(--mut)">câu</small></div><p class="mut">${e.m} phút, ${e.ch.length === 5 ? 'cả 5 chương' : e.ch.length ? 'Chương ' + e.ch.join(', ') : 'chưa chọn chương'}</p></div>
   <div role="status">${msg ? `<div class="call r"><b>${ic('warn')}Chưa tạo được đề</b><p>${msg}</p></div>` : `<div class="call"><b>${ic('check')}Đủ câu hỏi cho ma trận này</b></div>`}</div>
   <button class="btn p" id="ego" data-act="estart" ${msg ? 'disabled' : ''}>${ic('play')}Bắt đầu làm bài</button><ul class="sm mut" style="padding-left:18px"><li>Đồng hồ chạy liên tục, kể cả khi đóng trang.</li><li>Hết giờ bài sẽ tự nộp.</li><li>Đáp án chỉ hiện sau khi nộp.</li></ul></div></section>
  <section class="stk"><h2>Các lần thi thử</h2>${hist.length ? histTable(hist) : '<p class="mut">Chưa có lần thi nào. Kết quả sẽ được lưu tại đây sau khi nộp bài.</p>'}</section></div>`;
};
const histTable = h => `<div class="tw"><table><thead><tr><th>Thời điểm</th><th>Đề</th><th class="num">Điểm</th><th class="num">Đúng</th><th></th></tr></thead><tbody>${h.map(x => `<tr><td class="num" style="text-align:left">${when(x.t)}</td><td>${esc(x.name)}</td><td class="num"><b>${dec(10 * x.ok / x.ids.length)}</b></td><td class="num">${x.ok}/${x.ids.length}</td><td><button class="btn q" data-act="go:ket-qua-${x.id}">Xem lại</button></td></tr>`).join('')}</tbody></table></div>`;
