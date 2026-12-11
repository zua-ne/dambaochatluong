/* ===== Sổ câu sai, câu đã lưu, thống kê, dữ liệu ===== */
let wf = { ch: 0, g: 'c', s: 'open' }, bf = { ch: 0, s: '' };
const groupBy = (l, k) => { const m = new Map(); for (const x of l) { const g = k(x); m.has(g) ? m.get(g).push(x) : m.set(g, [x]); } return [...m].sort((a, b) => a[0] < b[0] ? -1 : 1); };
const GN = { c: k => 'Chương ' + k, t: k => `${k}. ${TP[k].t}`, l: k => LV[k] };
const WS = { open: 'Chưa khắc phục', many: 'Sai từ 2 lần', recent: 'Sai trong 7 ngày', fixed: 'Đã khắc phục', all: 'Tất cả' };
const wList = (s, ch = wf.ch) => wrongs().filter(q => { const r = st.q[q.id]; return (!ch || q.c === ch) && (s === 'open' ? !r.fx : s === 'many' ? r.w >= 2 : s === 'recent' ? Date.now() - r.lwt < 7 * DAY : s === 'fixed' ? r.fx : true); }).sort((a, b) => st.q[b.id].lwt - st.q[a.id].lwt);
V['cau-sai'] = () => {
  const all = wrongs(); if (!all.length) return `<div class="head"><h1 tabindex="-1">Sổ tay câu sai</h1></div>` + empty('redo', 'Chưa có câu sai nào', 'Mỗi câu bạn làm sai khi luyện tập hoặc thi thử sẽ tự động vào đây, kèm giải thích và liên kết về lý thuyết.', '<button class="btn p" data-act="go:luyen-tap">Chọn câu để luyện</button>');
  const l = wList(wf.s), fx = all.filter(q => st.q[q.id].fx).length;
  return `<div class="head"><h1 tabindex="-1">Sổ tay câu sai</h1><p>${all.length} câu từng sai, ${fx} câu đã khắc phục. Một câu được coi là đã khắc phục khi trả lời đúng ${FIX} lần liên tiếp; lịch sử sai vẫn được giữ.</p></div><div class="stk">
  <div class="chips" role="group" aria-label="Trạng thái">${Object.entries(WS).map(([k, v]) => `<button class="chip" id="w${k}" aria-pressed="${wf.s === k}" data-act="ws:${k}">${v} (${wList(k).length})</button>`).join('')}</div>
  <div class="two"><label class="f" for="wch">Chương<select id="wch" data-wf="ch"><option value="0">Cả 5 chương</option>${CH.map(c => `<option value="${c.n}" ${wf.ch === c.n ? 'selected' : ''}>Chương ${c.n} (${all.filter(q => q.c === c.n).length})</option>`).join('')}</select></label><label class="f" for="wg">Nhóm theo<select id="wg" data-wf="g">${[['c', 'Chương'], ['t', 'Chủ đề'], ['l', 'Mức độ']].map(([k, v]) => `<option value="${k}" ${wf.g === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label></div>
  <div class="row"><button class="btn p" data-act="wredo" ${l.length ? '' : 'disabled'}>${ic('redo')}Làm lại ${l.length} câu đang lọc</button><span class="sm mut">Chế độ học tập, có giải thích ngay.</span></div>
  ${l.length ? groupBy(l, q => q[wf.g]).map(([k, qs]) => `<section class="stk" style="gap:10px"><div class="row sp"><h2>${esc(GN[wf.g](k))} <span class="mut" style="font-weight:400">(${qs.length})</span></h2><button class="btn q" data-act="wgrp:${k}">Làm lại nhóm này</button></div><div class="ql">${qs.map(q => { const r = st.q[q.id]; return qItem(q, { a: r.lw, st: r.fx ? tag(ic('check') + 'Đã khắc phục', 'g') : tag(`Đúng liên tiếp ${Math.min(r.s, FIX)}/${FIX}`, 'y'), sub: `Sai ${r.w} lần, đúng ${r.c} lần. Luyện gần nhất ${when(r.last)}. Bạn từng chọn: ${esc(q.o[r.lw])}` }); }).join('')}</div></section>`).join('') : '<p class="mut">Không có câu nào khớp bộ lọc.</p>'}</div>`;
};

V['da-luu'] = () => {
  const all = QS.filter(q => st.bm[q.id]); if (!all.length) return `<div class="head"><h1 tabindex="-1">Câu hỏi đã lưu</h1></div>` + empty('mark', 'Chưa lưu câu nào', 'Bấm biểu tượng dấu trang ở góc câu hỏi khi làm bài để lưu lại và ghi chú riêng.', '<button class="btn p" data-act="go:luyen-tap">Chọn câu để luyện</button>');
  return `<div class="head"><h1 tabindex="-1">Câu hỏi đã lưu</h1><p>${all.length} câu. Mở từng câu để viết ghi chú, ghi chú được lưu tự động.</p></div><div class="stk"><div class="two"><label class="f" for="bs">Tìm trong câu hỏi và ghi chú<input type="search" id="bs" value="${esc(bf.s)}" autocomplete="off"></label><label class="f" for="bch">Chương<select id="bch" data-bf="ch"><option value="0">Cả 5 chương</option>${CH.map(c => `<option value="${c.n}" ${bf.ch === c.n ? 'selected' : ''}>Chương ${c.n} (${all.filter(q => q.c === c.n).length})</option>`).join('')}</select></label></div><div id="blist" class="stk">${bmList()}</div></div>`;
};
const bmSel = () => { const s = fold(bf.s.trim()); return QS.filter(q => st.bm[q.id] && (!bf.ch || q.c === bf.ch) && (!s || fold(q.q + ' ' + q.o.join(' ') + ' ' + st.bm[q.id].note).includes(s))).sort((a, b) => st.bm[b.id].t - st.bm[a.id].t); };
function bmList() { const l = bmSel(); return `<div class="row"><button class="btn p" data-act="bmq" ${l.length ? '' : 'disabled'}>${ic('pen')}Luyện ${l.length} câu đang hiện</button></div><div class="ql">${l.length ? l.map(q => qItem(q, { a: st.q[q.id]?.a ?? undefined, note: 1, sub: `${st.bm[q.id].note ? 'Ghi chú: ' + esc(st.bm[q.id].note.slice(0, 120)) + '. ' : ''}Lưu lúc ${when(st.bm[q.id].t)}`, st: isDone(q) ? '' : tag('Chưa làm') })).join('') : '<p class="mut">Không có câu đã lưu nào khớp.</p>'}</div>`; }

/* ---- Biểu đồ ---- */
function cols(el, d) {                      // cột: số lượt mỗi ngày
  const W = el.clientWidth, H = 190, b = 24, l = 34, mx = Math.max(5, ...d.map(x => x.v)), st1 = mx <= 10 ? 5 : mx <= 50 ? 10 : mx <= 100 ? 25 : 50 * Math.ceil(mx / 200), top = Math.ceil(mx / st1) * st1, y = v => 10 + (H - b - 10) * (1 - v / top), w = (W - l) / d.length, bw = Math.min(24, w - 4);
  let s = ''; for (let v = 0; v <= top; v += st1) s += `<line class="gl" x1="${l}" x2="${W}" y1="${y(v)}" y2="${y(v)}"/><text x="${l - 8}" y="${y(v) + 4}" text-anchor="end">${v}</text>`;
  const ev = Math.ceil(d.length / Math.max(1, Math.floor((W - l) / 52)));
  d.forEach((x, i) => { const cx = l + w * i + w / 2, h = y(0) - y(x.v), r = Math.min(4, h); s += `<g data-tip="${x.tip}" tabindex="${x.v ? 0 : -1}" role="img" aria-label="${x.tip}"><rect class="hit" x="${l + w * i}" y="0" width="${w}" height="${H - b}"/>${h > 0 ? `<path class="m" fill="var(--viz)" d="M${cx - bw / 2} ${y(0)}v${-(h - r)}q0 ${-r} ${r} ${-r}h${bw - 2 * r}q${r} 0 ${r} ${r}v${h - r}z"/>` : ''}</g>`; if ((d.length - 1 - i) % ev === 0) s += `<text x="${cx}" y="${H - 5}" text-anchor="middle">${x.l}</text>`; });
  el.innerHTML = `<svg height="${H}" viewBox="0 0 ${W} ${H}">${s}</svg>`;
}
function line(el, d, top, unit) {            // đường: độ chính xác tích lũy, điểm thi
  const W = el.clientWidth, H = 190, b = 24, l = 40, r = 44, y = v => 12 + (H - b - 12) * (1 - v / top), x = i => d.length < 2 ? l + (W - l - r) / 2 : l + (W - l - r) * i / (d.length - 1);
  let s = ''; for (let k = 0; k <= 4; k++) { const v = top * k / 4; s += `<line class="gl" x1="${l}" x2="${W - r + 8}" y1="${y(v)}" y2="${y(v)}"/><text x="${l - 8}" y="${y(v) + 4}" text-anchor="end">${dec(v)}</text>`; }
  if (d.length > 1) s += `<path d="M${d.map((p, i) => x(i) + ' ' + y(p.v)).join('L')}" fill="none" stroke="var(--viz)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
  const w = d.length < 2 ? W - l - r : (W - l - r) / (d.length - 1), ev = Math.ceil(d.length / Math.max(1, Math.floor((W - l) / 60)));
  d.forEach((p, i) => { s += `<g data-tip="${p.tip}" tabindex="0" role="img" aria-label="${p.tip}"><rect class="hit" x="${x(i) - w / 2}" y="0" width="${w}" height="${H - b}"/><circle class="m" cx="${x(i)}" cy="${y(p.v)}" r="4.500" fill="var(--viz)" stroke="var(--card)" stroke-width="2"/></g>`; if ((d.length - 1 - i) % ev === 0) s += `<text x="${x(i)}" y="${H - 5}" text-anchor="middle">${p.l}</text>`; });
  const z = d.at(-1); s += `<text x="${x(d.length - 1) + 9}" y="${y(z.v) + 4}" style="fill:var(--ink);font-weight:600">${unit ? Math.round(z.v) : dec(z.v)}${unit}</text>`;
  el.innerHTML = `<svg height="${H}" viewBox="0 0 ${W} ${H}">${s}</svg>`;
}
function series() {
  const keys = Object.keys(st.day).sort(), out = []; if (!keys.length) return { days: [], acc: [] };
  for (let i = 13; i >= 0; i--) { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - i); const k = dayKey(+d), v = st.day[k] || [0, 0], l = `${d.getDate()}/${d.getMonth() + 1}`; out.push({ l, v: v[0], tip: v[0] ? `${l}: ${v[0]} lượt, đúng ${pct(v[1], v[0])}%` : `${l}: không luyện` }); }
  let n = 0, c = 0; const acc = keys.map(k => { n += st.day[k][0]; c += st.day[k][1]; const [, m, d] = k.split('-').map(Number), l = `${d}/${m}`; return { l, v: 100 * c / n, tip: `${l}: ${pct(c, n)}% sau ${n} lượt` }; }).slice(-20);
  return { days: out, acc };
}
const chRO = new ResizeObserver(() => drawCharts());
function drawCharts() { const s = series(), a = $('#cd'), b = $('#ca'), m = $('#cm'); if (a) cols(a, s.days); if (b) line(b, s.acc, 100, '%'); if (m) line(m, st.ex.filter(x => x.kind === 'mock').slice(0, 20).reverse().map((x, i) => ({ l: 'Lần ' + (i + 1), v: 10 * x.ok / x.ids.length, tip: `${when(x.t)}: ${dec(10 * x.ok / x.ids.length)}/10, ${x.ids.length} câu` })), 10, ''); }
const thin = p => `<p class="mut">Chưa có dữ liệu. ${p}</p>`;

/* ---- Kế hoạch ôn tập ---- */
function studyPlan() {
  const ca = chapAgg(), wk = weakTopics().slice(0, 3), none = ca.filter(x => !x.n), few = ca.filter(x => x.n && x.n < MINC), due = CARDS.filter(isDue).length, ow = openWrongs();
  const step = x => { const t = x.t, cm = CMP.find(c => c.tp.includes(t.id)), w = ow.filter(q => q.t === t.id).length, fc = CARDS.filter(c => c.t === t.id).length; return `<li class="card stk"><div><h3>${t.id}. ${esc(t.t)}</h3><p class="sm mut">Chương ${t.id[0]}, đúng ${pct(x.k, x.n)}% trong ${x.n} lượt</p></div><ol class="steps">${[`<button class="btn q" data-act="theory:${t.id}">Đọc lý thuyết</button>`, cm ? `<button class="btn q" data-act="go:so-sanh-${cm.id}">Xem bảng ${esc(cm.t)}</button>` : '', fc ? `<button class="btn q" data-act="fct:${t.id}">${fc} flashcard</button>` : '', w ? `<button class="btn q" data-act="wtop:${t.id}">Làm lại ${w} câu sai</button>` : '', `<button class="btn q" data-act="focus:${t.id}">Kiểm tra 10 câu</button>`].filter(Boolean).map(s => `<li>${s}</li>`).join('')}</ol></li>`; };
  if (!agg(QS).n) return thin('Làm ít nhất một lượt luyện tập để web gợi ý nội dung cần ôn.');
  return `${wk.length ? `<ul style="list-style:none;padding:0" class="stk">${wk.map(step).join('')}</ul>` : `<p>Chưa có chủ đề nào dưới 70% chính xác (tính với chủ đề có từ ${MINT} lượt).</p>`}
  <ul style="padding-left:20px" class="stk">${due ? `<li>${due} flashcard đến hạn ôn. <button class="btn q" data-act="fdue">Ôn ngay</button></li>` : ''}${none.length ? `<li><b>Chưa có dữ liệu:</b> ${none.map(x => 'Chương ' + x.c.n).join(', ')}. Làm khoảng 10 câu mỗi chương để được gợi ý.</li>` : ''}${few.length ? `<li><b>Chưa đủ dữ liệu để nhận xét</b> (dưới ${MINC} lượt): ${few.map(x => `Chương ${x.c.n} (${x.n} lượt)`).join(', ')}.</li>` : ''}</ul>`;
}
V['thong-ke'] = () => {
  const a = agg(QS), ca = chapAgg(), lv = [1, 2, 3, 4].map(l => ({ l, ...agg(QS.filter(q => q.l === l)) })), ta = topicAgg(), wk = weakTopics(), sg = strongTopics(), mock = st.ex.filter(x => x.kind === 'mock'), s = series();
  setTimeout(() => { chRO.disconnect(); $$('.chart').forEach(c => chRO.observe(c)); drawCharts(); });
  const li = l => `<ul style="padding-left:20px;display:grid;gap:6px">${l.map(x => `<li>${x.t.id}. ${esc(x.t.t)} <span class="mut sm">(${pct(x.k, x.n)}%, ${x.n} lượt)</span></li>`).join('')}</ul>`;
  return `<div class="head"><h1 tabindex="-1">Thống kê học tập</h1><p>Mọi con số tính từ bài bạn đã làm trên trình duyệt này.</p></div><div class="stk g24">
  <section class="stats"><div><span>Câu đã từng làm</span><b class="num">${a.done}/${a.total}</b><small>mỗi câu tính một lần</small></div><div><span>Tổng lượt làm</span><b class="num">${nf(a.n)}</b><small>tính cả lần làm lại</small></div><div><span>Độ chính xác theo lượt</span>${a.n ? `<b class="num">${pct(a.k, a.n)}%</b><small>${nf(a.k)} lượt đúng</small>` : '<b class="t mut">Chưa có dữ liệu</b>'}</div><div><span>Hoàn thành ngân hàng</span><b class="num">${pct(a.done, a.total)}%</b><small>câu đã làm trên tổng số câu</small></div></section>
  <section class="two"><div class="card stk"><h2>Độ chính xác theo chương</h2>${hbars2(ca.map(x => ['Chương ' + x.c.n, x]))}</div><div class="card stk"><h2>Độ chính xác theo mức độ</h2>${hbars2(lv.map(x => [LV[x.l], x]))}</div></section>
  <section class="two"><div class="card stk"><h2>Lượt làm mỗi ngày</h2><p class="sm mut">14 ngày gần nhất</p>${s.days.length ? '<div class="chart" id="cd" style="height:190px"></div>' : thin('')}</div><div class="card stk"><h2>Độ chính xác tích lũy</h2><p class="sm mut">Phần trăm đúng tính từ đầu đến mỗi ngày có luyện</p>${s.acc.length ? '<div class="chart" id="ca" style="height:190px"></div>' : thin('')}</div></section>
  <section class="card stk"><h2>Điểm thi thử</h2>${mock.length ? `<div class="chart" id="cm" style="height:190px"></div>${histTable(mock)}` : thin('Làm một đề thi thử để thấy điểm thay đổi qua các lần.')}</section>
  <section class="stk"><h2>Kế hoạch ôn tập cho bạn</h2>${studyPlan()}</section>
  <section class="two"><div class="card stk"><h2>Cần ôn thêm</h2>${wk.length ? li(wk) : thin(`Chủ đề có từ ${MINT} lượt và đúng dưới 70% sẽ hiện ở đây.`).replace('Chưa có dữ liệu. ', '')}</div><div class="card stk"><h2>Đã nắm tốt</h2>${sg.length ? li(sg) : thin('Chủ đề đã làm quá nửa số câu và đúng từ 85% sẽ hiện ở đây.').replace('Chưa có dữ liệu. ', '')}</div></section>
  <section class="stk"><h2>Chi tiết theo chủ đề</h2><div class="tw"><table><thead><tr><th>Chủ đề</th><th class="num">Đã làm</th><th class="num">Lượt</th><th class="num">Đúng</th></tr></thead><tbody>${ta.map(x => `<tr><td><a href="#ly-thuyet-${x.t.id.replace('.', '-')}">${x.t.id}. ${esc(x.t.t)}</a></td><td class="num">${x.done}/${x.total}</td><td class="num">${x.n}</td><td class="num">${x.n ? pct(x.k, x.n) + '%' : '–'}</td></tr>`).join('')}</tbody></table></div></section></div>`;
};
const hbars2 = r => `<div class="hb">${r.map(([l, x]) => `<div><div class="row"><span>${l}</span><span class="num">${x.n ? `<b>${pct(x.k, x.n)}%</b> <span class="mut sm">(${x.n} lượt, phủ ${pct(x.done, x.total)}%)</span>` : '<span class="mut sm">Chưa có dữ liệu</span>'}</span></div>${bar(x.n ? x.acc : 0)}</div>`).join('')}</div>`;

/* ---- Sao lưu ---- */
V['du-lieu'] = () => `<div class="head"><h1 tabindex="-1">Dữ liệu và sao lưu</h1><p>Tiến độ chỉ lưu trong trình duyệt này. Xuất tệp để giữ bản sao hoặc chuyển sang máy khác.</p></div><div class="stk g24">
  ${canSave ? '' : `<div class="call r"><b>${ic('warn')}Trình duyệt đang chặn lưu trữ</b><p>Tiến độ sẽ mất khi đóng trang. Hãy xuất dữ liệu trước khi rời đi, hoặc mở bản HTML ngoại tuyến.</p></div>`}
  <section class="card stk"><h2>Xuất dữ liệu</h2><p class="mut">${agg(QS).n} lượt làm, ${Object.keys(st.bm).length} câu đã lưu, ${Object.keys(st.fc).length} flashcard đã học, ${st.ex.length} kết quả.</p><div class="row"><button class="btn p" data-act="exp">${ic('save')}Tải tệp JSON</button><button class="btn" data-act="cpy">${ic('copy')}Sao chép vào bộ nhớ tạm</button></div></section>
  <section class="card stk"><h2>Khôi phục dữ liệu</h2><p class="mut">Dữ liệu khôi phục sẽ thay thế tiến độ hiện tại.</p><div class="row"><button class="btn" data-act="pickf">${ic('up')}Chọn tệp JSON</button><input type="file" id="impf" accept=".json,application/json" hidden></div><label class="f" for="impt">Hoặc dán nội dung đã sao chép<textarea id="impt" spellcheck="false"></textarea></label><div class="row"><button class="btn" data-act="impp">Khôi phục từ nội dung dán</button></div></section>
  <section class="card stk"><h2>Cỡ chữ câu hỏi</h2><div class="chips">${[15, 17, 19, 21].map((v, i) => `<button class="chip" id="fs${v}" aria-pressed="${st.set.fs === v}" data-act="fsz:${v}" style="font-size:${v}px">${['Nhỏ', 'Vừa', 'Lớn', 'Rất lớn'][i]}</button>`).join('')}</div></section>
  <section class="card stk"><h2>Đặt lại tiến độ</h2><p class="mut">Xóa toàn bộ lượt làm, câu sai, câu đã lưu, flashcard và kết quả thi trên trình duyệt này.</p><div><button class="btn d" data-act="reset">${ic('trash')}Xóa toàn bộ tiến độ</button></div></section></div>`;
const dump = () => JSON.stringify({ app: APP, v: 1, at: new Date().toISOString(), data: st });
const dlReady = window.claude?.use ? Promise.resolve(claude.use('downloads')).catch(() => null) : null;   // xin sẵn để lúc bấm không phải chờ
async function exportFile() {
  const name = `on-thi-SCA3006-${dayKey()}.json`, data = dump();
  if (dlReady) { toast('Đang chuẩn bị tệp…'); try { const d = await dlReady; if (d) { await d.save({ filename: name, data }); toast('Đã gửi tệp sao lưu.'); return; } } catch (e) { toast('Chưa tải được tệp. Dùng nút Sao chép để lưu nội dung.'); return; } toast('Bản xem này không cho tải tệp. Dùng nút Sao chép để lưu nội dung.'); return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' })); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); toast(`Đã tạo tệp ${name}.`);
}
async function importText(t) {
  let o; try { o = JSON.parse(t); } catch (e) { toast('Nội dung không phải JSON hợp lệ. Kiểm tra lại tệp đã xuất từ web này.'); return; }
  if (o?.app !== APP || !isO(o.data)) { toast('Tệp này không phải bản sao lưu của web ôn thi SCA3006.'); return; }
  const s = clean(o.data), n = sum(Object.values(s.q).map(r => r.n));
  if (!await ask({ title: 'Khôi phục dữ liệu?', body: `<p>Bản sao lưu có <b>${n} lượt làm</b>, ${Object.keys(s.bm).length} câu đã lưu, ${s.ex.length} kết quả. Tiến độ hiện tại (${agg(QS).n} lượt làm) sẽ bị thay thế.</p>`, ok: 'Thay bằng bản sao lưu', danger: true })) return;
  st = s; save(); applySet(); render(); toast('Đã khôi phục dữ liệu.');
}

/* ---- Báo cáo dữ liệu ---- */
V['bao-cao'] = () => {
  const R = D.report, cnt = f => QS.filter(f).length;
  return `<div class="head"><h1 tabindex="-1">Báo cáo kiểm tra dữ liệu</h1><p>${R.total} câu gốc, loại ${D.removed.length} câu trùng thật sự, còn ${QS.length} câu.</p></div><div class="stk g24">
  <section class="stk"><h2>Số câu theo tệp nguồn</h2>${tblH([['Tệp', 'Số câu gốc', 'Loại trùng', 'Giữ lại', 'NB / TH / VD / VDC (gốc)'], ...R.files.map(f => [f.f, f.n + '', f.rm + '', f.n - f.rm + '', f.lv.join(' / ')])])}</section>
  <section class="stk"><h2>Số câu sau phân loại</h2>${tblH([['Chương', ...LV.slice(1), 'Tổng'], ...CH.map(c => ['Chương ' + c.n, ...[1, 2, 3, 4].map(l => cnt(q => q.c === c.n && q.l === l) + ''), `**${cnt(q => q.c === c.n)}**`]), ['**Tổng**', ...[1, 2, 3, 4].map(l => `**${cnt(q => q.l === l)}**`), `**${QS.length}**`]])}<p class="sm mut">133 câu của tệp Chương 1&amp;2 được xếp lại theo nội dung: ${R.re}.</p></section>
  <section class="stk"><h2>Câu trùng đã loại</h2>${D.removed.map(r => `<div class="card two"><div><p class="sm mut">Đã loại: ${r.gone}</p><p><b>${esc(r.gq.q)}</b></p><p class="sm">Đáp án: ${esc(r.gq.o[r.gq.a])}</p></div><div><p class="sm mut">Giữ lại: ${r.keep}</p><p><b>${esc(r.kq.q)}</b></p><p class="sm">Đáp án: ${esc(r.kq.o[r.kq.a])}</p></div></div>`).join('')}</section>
  <section class="stk"><h2>Ghi nhận khi đối chiếu</h2><ul style="padding-left:20px;display:grid;gap:10px;max-width:90ch">${R.notes.map(x => `<li>${md(x)}</li>`).join('')}</ul></section></div>`;
};
