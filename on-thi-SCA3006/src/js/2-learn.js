/* ===== Trang chủ, Lý thuyết, Flashcard, So sánh ===== */
const V = {};                              // các trang
const tblH = (rows, cls = '') => `<div class="tw stack ${cls}"><table><thead><tr>${rows[0].map(c => `<th scope="col">${md(c)}</th>`).join('')}</tr></thead><tbody>${rows.slice(1).map(r => `<tr>${rows[0].map((h, i) => `<td data-l="${esc(plain(h))}">${md(r[i] || '')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

/* ---- Việc nên làm tiếp & kế hoạch ---- */
function weakTopics() { return topicAgg().filter(x => x.n >= MINT && x.acc < .7).sort((a, b) => a.acc - b.acc || b.n - a.n); }
function strongTopics() { return topicAgg().filter(x => x.n >= MINT && x.acc >= .85 && x.cov >= .5).sort((a, b) => b.acc - a.acc); }
function nextStep() {
  if (st.exam) return { t: 'Bài thi thử đang dở', p: `${esc(st.exam.name)}. Đồng hồ vẫn đang chạy.`, b: 'Tiếp tục bài thi', a: 'go:thi-thu' };
  if (st.sess) return { t: 'Phiên luyện tập đang dở', p: `${esc(st.sess.name)}, đã làm ${Object.keys(st.sess.ans).length}/${st.sess.ids.length} câu.`, b: 'Làm tiếp', a: 'go:luyen-tap' };
  const w = weakTopics()[0];
  if (w) return { t: `Ôn lại: ${esc(w.t.t)}`, p: `Bạn mới đúng ${pct(w.k, w.n)}% trong ${w.n} lượt của chủ đề này. Đọc lại lý thuyết rồi làm một lượt ngắn.`, b: 'Mở lý thuyết', a: 'go:ly-thuyet-' + w.t.id.replace('.', '-') };
  const c = chapAgg().find(x => x.done < x.total);
  if (!sum(Object.values(st.q).map(r => r.n))) return { t: 'Bắt đầu từ Chương 1', p: 'Đọc lý thuyết từng mục, rồi bấm luyện các câu của mục đó ngay bên dưới.', b: 'Mở lý thuyết Chương 1', a: 'go:ly-thuyet-1' };
  return c ? { t: `Làm tiếp Chương ${c.c.n}`, p: `Còn ${c.total - c.done} câu chưa làm trong chương này.`, b: 'Luyện 20 câu chưa làm', a: `chap:${c.c.n}` } : { t: 'Đã phủ hết ngân hàng câu hỏi', p: 'Giờ là lúc thi thử tổng hợp để luyện tốc độ.', b: 'Tạo đề thi thử', a: 'go:thi-thu' };
}

V['trang-chu'] = () => {
  const a = agg(QS), ca = chapAgg(), rated = ca.filter(x => x.n >= MINC), t = sum(Object.values(st.time)), ex = st.ex.find(x => x.kind === 'mock'), nx = nextStep();
  const best = [...rated].sort((x, y) => y.acc - x.acc)[0], worst = rated.length > 1 ? [...rated].sort((x, y) => x.acc - y.acc)[0] : null;
  const no = '<b class="t mut">Chưa có dữ liệu</b>';
  return `<div class="stk g24">
  <section class="hero"><div><h1 tabindex="-1">Ôn thi Đảm bảo chất lượng trong giáo dục</h1><p><b>${nx.t}.</b> ${nx.p}</p>
  <div class="row"><button class="btn p" data-act="${nx.a}">${ic('play')}${nx.b}</button><button class="btn" data-act="go:luyen-tap">${ic('pen')}Chọn bộ câu luyện tập</button></div></div>
  <div><div class="big num">${a.done}<small> / ${a.total} câu đã làm</small></div>${bar(a.cov)}<div class="sm" style="color:var(--onnavy2)">Đã học ${Object.keys(st.th).length}/${TOPICS.length} mục lý thuyết, nhớ ${Object.values(st.fc).filter(c => c.m === 2).length}/${CARDS.length} flashcard</div></div></section>
  <section class="stats" aria-label="Tổng quan kết quả">
   <div><span>Câu hỏi trong ngân hàng</span><b class="num">${a.total}</b><small>sau khi loại ${D.removed.length} câu trùng</small></div>
   <div><span>Chưa làm</span><b class="num">${a.total - a.done}</b><small>${100 - pct(a.done, a.total)}% ngân hàng</small></div>
   <div><span>Đúng ở lần làm gần nhất</span><b class="num" style="color:var(--ok)">${a.lastOk}</b><small>câu</small></div>
   <div><span>Sai ở lần làm gần nhất</span><b class="num" style="color:var(--bad)">${a.lastBad}</b><small>câu</small></div>
   <div><span>Tỷ lệ chính xác</span>${a.n ? `<b class="num">${pct(a.k, a.n)}%</b><small>${nf(a.k)} đúng trong ${nf(a.n)} lượt</small>` : no}</div>
   <div><span>Thời gian học</span>${t >= 60 ? `<b class="num">${dur(t)}</b><small>tính khi trang đang mở và có thao tác</small>` : no}</div>
   <div><span>Thi thử gần nhất</span>${ex ? `<b class="num">${dec(10 * ex.ok / ex.ids.length)}/10</b><small>${ex.ok}/${ex.ids.length} câu, ${when(ex.t)}</small>` : no}</div>
   <div><span>Kết quả theo chương</span>${best ? `<b class="t">Tốt nhất: Chương ${best.c.n} (${Math.round(best.acc * 100)}%)</b><small>${worst && worst !== best ? `Cần ôn thêm: Chương ${worst.c.n} (${Math.round(worst.acc * 100)}%)` : 'Cần thêm dữ liệu ở chương khác để so sánh'}</small>` : `${no}<small>cần ít nhất ${MINC} lượt mỗi chương</small>`}</div>
  </section>
  <section class="chaps"><h2>Năm chương</h2>${ca.map(x => `<article class="card chap"><div class="cn" aria-hidden="true">${x.c.n}</div><div><h3>Chương ${x.c.n}. ${esc(x.c.title)}</h3><p class="sm mut">${x.total} câu hỏi, ${x.c.topics.length} mục lý thuyết</p></div>
   <div class="stk" style="gap:8px"><div class="mt"><div><span>Hoàn thành</span><b class="num">${pct(x.done, x.total)}%</b></div>${bar(x.cov)}</div><div class="sm mut">${x.n ? `Chính xác <b class="num" style="color:var(--ink)">${Math.round(x.acc * 100)}%</b> (${x.n} lượt)` : 'Độ chính xác: chưa có dữ liệu'}</div></div>
   <div class="row"><button class="btn" data-act="go:ly-thuyet-${x.c.n}">Lý thuyết</button><button class="btn p" data-act="chap:${x.c.n}">${x.done === 0 ? 'Bắt đầu luyện' : x.done < x.total ? 'Luyện tiếp' : 'Luyện lại'}</button></div></article>`).join('')}</section></div>`;
};

/* ---- Lý thuyết ---- */
const BLK = {
  h: b => `<h4>${md(b.t)}${b.s ? ` <span class="tag">${esc(b.s)}</span>` : ''}</h4>`, p: b => `<p>${md(b.t)}</p>`,
  ul: b => `<ul class="l ${b.i.length > 5 && b.i.every(x => x.length < 60) ? 'two' : ''}">${b.i.map(x => `<li>${md(x)}</li>`).join('')}</ul>`,
  ol: b => `<ol class="steps">${b.i.map(x => `<li><span>${md(x)}</span></li>`).join('')}</ol>`,
  dl: b => `<dl class="defs">${b.i.map(x => `<div><dt>${md(x[0])}</dt><dd>${md(x[1])}</dd></div>`).join('')}</dl>`,
  tb: b => tblH(b.i), tl: b => `<ul class="tl">${b.i.map(x => `<li><b>${md(x[0])}</b><i></i><span>${md(x[1])}</span></li>`).join('')}</ul>`,
  ly: b => `<ol class="lay">${b.i.map(x => `<li><b>${md(x[0])}</b><span>${md(x[1])}</span></li>`).join('')}</ol>`,
  q: b => `<div class="call bl"><b>${ic('aim')}Dễ ra trắc nghiệm</b><ul>${b.i.map(x => `<li>${md(x)}</li>`).join('')}</ul></div>`,
  w: b => `<div class="call r"><b>${ic('warn')}Dễ nhầm</b><ul>${b.i.map(x => `<li>${md(x)}</li>`).join('')}</ul></div>`,
  m: b => `<div class="call y"><b>${ic('bulb')}Mẹo nhớ</b>${b.i.map(x => `<p>${md(x)}</p>`).join('')}</div>`,
  n: b => `<div class="call"><b>${ic('info')}Lưu ý về nguồn</b>${b.i.map(x => `<p class="sm">${md(x)}</p>`).join('')}</div>`
};
let thCh = 1, thQ = '';
const bText = b => b.t || b.i.map(x => Array.isArray(x) ? x.join(' ') : x).join(' ');
function topicHtml(t, open, hl) {
  const n = QS.filter(q => q.t === t.id).length, cm = CMP.filter(c => c.tp.includes(t.id)), fc = CARDS.filter(c => c.t === t.id).length, done = !!st.th[t.id];
  let body = t.b.map(b => BLK[b.k](b)).join(''); if (hl) body = body.replace(/>([^<]+)</g, (m, s) => '>' + hiText(s, hl) + '<');
  return `<details class="tp" id="t-${t.id.replace('.', '-')}" ${open ? 'open' : ''}><summary><span class="ch">${ic('right')}</span><h3>${t.id}. ${hl ? hiText(esc(t.t), hl) : esc(t.t)}</h3>${done ? tag(ic('check') + 'Đã học', 'g') : ''}</summary><div class="tb">
  <p class="sm mut">Nguồn: Bài giảng Chương ${t.id[0]}, slide ${esc(t.s)}</p>${body}
  <div class="row" style="padding-top:8px"><button class="btn p" data-act="topic:${t.id}" id="pt${t.id}">${ic('pen')}Luyện ${n} câu của mục này</button><button class="btn" data-act="learn:${t.id}" id="ln${t.id}" aria-pressed="${done}">${ic('check')}${done ? 'Đã học' : 'Đánh dấu đã học'}</button>${fc ? `<button class="btn" data-act="fct:${t.id}">${ic('cards')}${fc} flashcard</button>` : ''}${cm.map(c => `<button class="btn q" data-act="go:so-sanh-${c.id}">${ic('cols')}${esc(c.t)}</button>`).join('')}</div></div></details>`;
}
/* Tô sáng kết quả tìm kiếm, không phân biệt dấu */
function hiText(s, q) { const f = fold(s); if (f.length !== s.length) return s; let o = '', i = 0, j; while ((j = f.indexOf(q, i)) >= 0) { o += s.slice(i, j) + '<mark>' + s.slice(j, j + q.length) + '</mark>'; i = j + q.length; } return o + s.slice(i); }
function thSearch() {
  const q = fold(thQ.trim()); if (q.length < 2) return '';
  const r = TOPICS.filter(t => fold(t.t + ' ' + t.b.map(bText).join(' ')).includes(q));
  return `<p class="mut" role="status">${r.length ? `${r.length} mục có “${esc(thQ.trim())}”` : `Không có mục nào chứa “${esc(thQ.trim())}”. Thử từ ngắn hơn, có thể gõ không dấu.`}</p>${r.map((t, i) => topicHtml(t, i === 0, q)).join('')}`;
}
function mindmap(m) { const l = m.c.filter((_, i) => i % 2), r = m.c.filter((_, i) => i % 2 === 0), f = a => a.map(b => `<div class="br"><b>${md(b.t)}</b><ul>${b.c.map(x => `<li>${md(x)}</li>`).join('')}</ul></div>`).join(''); return `<div class="mm"><svg aria-hidden="true"></svg><div class="sd l">${f(l)}</div><div class="rt">${md(m.t)}</div><div class="sd r">${f(r)}</div></div>`; }
function drawMap() { for (const m of $$('.mm')) { const s = $('svg', m), o = m.getBoundingClientRect(), k = $('.rt', m).getBoundingClientRect(), y = k.top + k.height / 2 - o.top; s.innerHTML = $$('.br', m).map(b => { const r = b.getBoundingClientRect(), L = r.left < k.left, x1 = (L ? k.left : k.right) - o.left, x2 = (L ? r.right : r.left) - o.left, y2 = r.top + r.height / 2 - o.top, mx = (x1 + x2) / 2; return `<path d="M${x1} ${y}C${mx} ${y} ${mx} ${y2} ${x2} ${y2}"/>`; }).join(''); } }
const mapRO = new ResizeObserver(drawMap);
V['ly-thuyet'] = arg => {
  let open = null; if (arg) { const [c, t] = arg.split('-'); if (CH[+c - 1]) thCh = +c; if (t && TP[c + '.' + t]) { open = c + '.' + t; thQ = ''; } }
  const c = CH[thCh - 1], n = c.topics.filter(t => st.th[t.id]).length;
  setTimeout(() => { mapRO.disconnect(); $$('.mm').forEach(m => mapRO.observe(m)); drawMap(); if (open) $('#t-' + open.replace('.', '-'))?.scrollIntoView({ block: 'start' }); });
  return `<div class="head"><h1 tabindex="-1">Ôn tập lý thuyết</h1><p>Nội dung, con số và văn bản ghi theo bài giảng của học phần. Khi cần áp dụng thực tế, hãy tra cứu văn bản pháp luật hiện hành.</p></div>
  <div class="stk"><label class="f" for="thq">Tìm trong lý thuyết cả 5 chương<input type="search" id="thq" value="${esc(thQ)}" placeholder="Ví dụ: tiêu chí điều kiện, Woodhouse, PDCA" autocomplete="off"></label>
  <div id="thr" class="stk">${thSearch()}</div><div id="thm" class="stk" ${fold(thQ.trim()).length > 1 ? 'hidden' : ''}>
  <div class="tabs" role="group" aria-label="Chọn chương">${CH.map(x => `<button class="chip" id="tab${x.n}" aria-pressed="${x.n === thCh}" data-act="go:ly-thuyet-${x.n}">Chương ${x.n}<small>${x.topics.filter(t => st.th[t.id]).length}/${x.topics.length} mục</small></button>`).join('')}</div>
  <div class="th"><div class="stk"><div class="card stk"><h2>Chương ${c.n}. ${esc(c.title)}</h2><p>${md(c.o)}</p><div><h3 style="margin-bottom:6px">Phải nhớ</h3><ul class="l" style="padding-left:20px;display:grid;gap:5px;margin:0">${c.k.map(x => `<li>${md(x)}</li>`).join('')}</ul></div>
  <div class="row"><button class="btn p" data-act="chap:${c.n}">${ic('pen')}Luyện câu Chương ${c.n}</button><button class="btn" data-act="openall">Mở tất cả mục</button><button class="btn" data-act="closeall">Thu gọn</button></div></div>
  ${c.topics.map(t => topicHtml(t, t.id === open)).join('')}
  <section class="card stk" id="sdtd"><h2>Sơ đồ tư duy Chương ${c.n}</h2>${mindmap(c.map)}</section>
  ${c.n < 5 ? `<button class="btn" data-act="go:ly-thuyet-${c.n + 1}">Sang Chương ${c.n + 1}${ic('right')}</button>` : ''}</div>
  <nav class="toc" aria-label="Mục trong chương"><b style="padding:0 10px 4px">Đã học ${n}/${c.topics.length} mục</b>${c.topics.map(t => `<a href="#ly-thuyet-${t.id.replace('.', '-')}" class="${st.th[t.id] ? 'done' : ''}">${ic(st.th[t.id] ? 'check' : 'book')}<span>${t.id}. ${esc(t.t)}</span></a>`).join('')}</nav></div></div></div>`;
};

/* ---- Flashcard ---- */
const FG = { c: 'Khái niệm', p: 'Phân biệt', a: 'Tác giả', s: 'Con số, mốc năm, số tiêu chuẩn', v: 'Từ viết tắt', b: 'Thứ tự các bước' };
const FM = ['Chưa nhớ', 'Chưa chắc', 'Đã nhớ'], GAP = [0, 2, 4, 8, 16, 30, 60];
let fu = { ch: 0, g: '', m: 'all', s: '', t: '', shuf: false }, deck = [], fi = 0, fon = false, fz = null;
const fState = c => st.fc[c.id], isDue = c => { const r = fState(c); return r && r.m < 2 || r && r.due <= Date.now(); };
function buildDeck() {
  const q = fold(fu.s.trim());
  deck = CARDS.filter(c => (!fu.ch || +c.t[0] === fu.ch) && (!fu.g || (fu.g === 'num' ? 'asvb'.includes(c.g) : c.g === fu.g)) && (!fu.t || c.t === fu.t) && (!q || fold(c.f + ' ' + c.b + ' ' + c.n).includes(q)) && (fu.m === 'all' || fu.m === 'new' && !fState(c) || fu.m === 'due' && isDue(c) || fu.m === 'un' && fState(c) && fState(c).m < 2 || fu.m === 'ok' && fState(c)?.m === 2)).map(c => c.id);
  if (fu.shuf) deck = shuffle(deck); fi = 0; fon = false;
}
V['tu-khoa'] = () => {
  if (fz) return quizView(); if (!deck.length) buildDeck();
  const c = CARD[deck[fi]], r = c && fState(c), cnt = m => CARDS.filter(x => m === 'new' ? !fState(x) : m === 'due' ? isDue(x) : m === 'ok' ? fState(x)?.m === 2 : fState(x) && fState(x).m < 2).length;
  return `<div class="head"><h1 tabindex="-1">Từ khóa và flashcard</h1><p>${CARDS.length} thẻ. Đánh dấu mức nhớ để web nhắc lại đúng lúc: thẻ chưa nhớ quay lại ngay, thẻ đã nhớ giãn dần 2, 4, 8, 16 ngày.</p></div>
  <div class="fcw"><div class="stk">${c ? `<div class="row sp"><span class="mut num">Thẻ ${fi + 1}/${deck.length}</span><span class="row">${r ? tag(FM[r.m], 'ryg'[r.m]) + (r.m === 2 ? `<span class="sm mut">ôn lại ${when(r.due).slice(6)}</span>` : '') : tag('Thẻ mới')}</span></div>
   <button class="fc ${fon ? 'on' : ''}" data-act="flip" id="fc" aria-live="polite"><span class="row">${tag(FG[c.g], 'b')}${tag('Chương ' + c.t[0])}</span>${fon ? `<span class="bk"><span class="mut sm">${md(c.f)}</span><span>${md(c.b)}</span><span class="call y" style="font-size:16px">${md(c.n)}</span></span>` : `<span class="ft">${md(c.f)}</span>`}<span class="sm mut">${fon ? `Chương ${c.t[0]}, slide ${esc(c.s)}` : 'Bấm vào thẻ hoặc phím cách để lật'}</span></button>
   <div class="mk"><button class="btn r" id="m0" data-act="fm:0">Chưa nhớ</button><button class="btn y" id="m1" data-act="fm:1">Chưa chắc</button><button class="btn g" id="m2" data-act="fm:2">Đã nhớ</button></div>
   <div class="row sp"><button class="btn" id="fp" data-act="fgo:-1">${ic('left')}Trước</button><button class="btn q" data-act="go:ly-thuyet-${c.t.replace('.', '-')}">Xem lý thuyết mục ${c.t}</button><button class="btn" id="fn" data-act="fgo:1">Tiếp${ic('right')}</button></div>` : empty('cards', 'Không có thẻ phù hợp', fu.m === 'due' ? 'Chưa có thẻ nào đến hạn ôn. Đánh dấu mức nhớ cho vài thẻ trước.' : 'Nới bộ lọc hoặc đổi từ khóa tìm kiếm.', '<button class="btn p" data-act="fclr">Xóa bộ lọc</button>')}</div>
  <div class="card stk"><label class="f" for="fs">Tìm thẻ<input type="search" id="fs" value="${esc(fu.s)}" autocomplete="off"></label>
   <label class="f" for="fch">Chương<select id="fch" data-fu="ch"><option value="0">Cả 5 chương</option>${CH.map(x => `<option value="${x.n}" ${fu.ch === x.n ? 'selected' : ''}>Chương ${x.n}</option>`).join('')}</select></label>
   <label class="f" for="fg">Nhóm thẻ<select id="fg" data-fu="g"><option value="">Tất cả</option><option value="num" ${fu.g === 'num' ? 'selected' : ''}>Số liệu, tác giả, viết tắt, các bước</option>${Object.entries(FG).map(([k, v]) => `<option value="${k}" ${fu.g === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
   <label class="f" for="fm">Mức nhớ<select id="fm" data-fu="m">${[['all', 'Tất cả', CARDS.length], ['due', 'Đến hạn ôn', cnt('due')], ['un', 'Chưa nhớ, chưa chắc', cnt('un')], ['new', 'Thẻ mới', cnt('new')], ['ok', 'Đã nhớ', cnt('ok')]].map(([k, v, n]) => `<option value="${k}" ${fu.m === k ? 'selected' : ''}>${v} (${n})</option>`).join('')}</select></label>
   ${c && (fu.t || fu.ch || fu.g || fu.s || fu.m !== 'all') ? `<div class="row">${fu.t ? tag('Chỉ mục ' + fu.t, 'b') : ''}<button class="btn q" data-act="fclr">Xóa bộ lọc</button></div>` : ''}
   <button class="btn" data-act="fshuf" id="fsh" aria-pressed="${fu.shuf}">${ic('shuf')}Trộn thẻ</button>
   <button class="btn p" data-act="fquiz" ${deck.length < 4 ? 'disabled' : ''}>${ic('aim')}Kiểm tra nhanh ${Math.min(10, deck.length)} thẻ</button>${deck.length < 4 ? '<p class="sm mut">Cần ít nhất 4 thẻ để tạo bài kiểm tra.</p>' : ''}</div></div>`;
};
function markCard(m) {
  const c = CARD[deck[fi]]; if (!c) return; const r = st.fc[c.id] || { box: 0, n: 0 }, t = Date.now();
  r.m = m; r.n++; r.last = t; r.box = m === 2 ? Math.min(6, r.box + 1) : m === 1 ? Math.max(1, Math.min(r.box, 1)) : 0;
  r.due = t + (m === 2 ? GAP[r.box] * DAY : m === 1 ? DAY : 0); st.fc[c.id] = r; save();
  if (m === 0 && deck.length > 1 && deck.lastIndexOf(c.id) <= fi) deck.splice(Math.min(deck.length, fi + 5), 0, c.id);   // gặp lại sau vài thẻ
  if (fi < deck.length - 1) fi++; else { toast('Đã hết bộ thẻ. Bắt đầu lại từ thẻ đầu.'); buildDeck(); } fon = false; render();
}
function startQuiz() {
  const ids = shuffle([...new Set(deck)]).slice(0, 10);
  fz = { i: 0, ok: 0, sel: null, it: ids.map(id => { const c = CARD[id], s = shuffle(CARDS.filter(x => x.id !== id && x.t !== c.t)), rank = x => (x.g === c.g ? 0 : 2) + (x.t[0] === c.t[0] ? 0 : 1) + Math.min(2, Math.abs(x.b.length - c.b.length) / 60); s.sort((a, b) => rank(a) - rank(b)); return { id, o: shuffle([id, ...s.slice(0, 3).map(x => x.id)]) }; }) }; render(true);
}
function quizView() {
  if (fz.i >= fz.it.length) return `<div class="head"><h1 tabindex="-1">Kết quả kiểm tra nhanh</h1></div><div class="card stk"><div class="big num" style="color:var(--prit)">${fz.ok}/${fz.it.length}</div><p>Thẻ trả lời sai đã được chuyển về mức “Chưa nhớ” để bạn ôn lại.</p><div class="row"><button class="btn p" data-act="fquiz">Làm lượt khác</button><button class="btn" data-act="fzend">Về bộ thẻ</button></div></div>`;
  const x = fz.it[fz.i], c = CARD[x.id], dn = fz.sel !== null;
  return `<div class="stk" style="max-width:820px"><div class="row sp"><h1 tabindex="-1" style="font-size:20px">Kiểm tra nhanh, câu ${fz.i + 1}/${fz.it.length}</h1><button class="btn q" data-act="fzend">Dừng kiểm tra</button></div>${bar(fz.i / fz.it.length)}<div class="card stk"><p class="qt">${md(c.f)}</p><div class="ops">${x.o.map((o, i) => `<${dn ? 'div' : 'button'} class="op ${dn ? o === x.id ? 'ok' : o === fz.sel ? 'no' : '' : ''}" ${dn ? '' : `data-act="fza:${o}" id="op${i}"`}><span class="k">${LET[i]}</span><span class="tx">${esc(plain(CARD[o].b))}</span><span class="st">${dn && o === x.id ? ic('check') + 'Đúng' : dn && o === fz.sel ? ic('x') + 'Bạn chọn' : ''}</span></${dn ? 'div' : 'button'}>`).join('')}</div>${dn ? `<div class="call y"><b>${ic('bulb')}Ghi nhớ</b><p>${md(c.n)}</p></div><button class="btn p" id="fzn" data-act="fznext">${fz.i + 1 < fz.it.length ? 'Câu tiếp' : 'Xem kết quả'}</button>` : ''}</div></div>`;
}

/* ---- So sánh ---- */
let cmpHide = false;
V['so-sanh'] = arg => {
  const c = CMP.find(x => x.id === arg) || CMP[0], n = QS.filter(q => c.tp.includes(q.t)).length;
  return `<div class="head"><h1 tabindex="-1">So sánh kiến thức</h1><p>Chọn một nhóm khái niệm. Bật “Che ô” để tự nhớ rồi bấm vào từng ô để kiểm tra.</p></div><div class="stk">
  <div class="deskonly chips">${CMP.map(x => `<button class="chip" aria-pressed="${x === c}" data-act="go:so-sanh-${x.id}" id="c-${x.id}">${esc(x.t)}</button>`).join('')}</div>
  <label class="f mobonly" for="cmps">Nhóm so sánh<select id="cmps">${CMP.map(x => `<option value="${x.id}" ${x === c ? 'selected' : ''}>${esc(x.t)}</option>`).join('')}</select></label>
  <section class="card stk"><div class="row sp"><h2>${esc(c.t)}</h2><button class="btn" data-act="hide" id="chide" aria-pressed="${cmpHide}">${ic('eye')}Che ô để tự nhớ</button></div><p>${md(c.d)}</p>${tblH(c.r, cmpHide ? 'hide' : '')}
  ${c.same ? `<div class="call"><b>${ic('check')}Điểm giống nhau</b><p>${md(c.same)}</p></div>` : ''}<div class="call r"><b>${ic('warn')}Bẫy trắc nghiệm</b><p>${md(c.trap)}</p></div><div class="call y"><b>${ic('bulb')}Ví dụ</b><p>${md(c.ex)}</p></div>${c.note ? `<p class="sm mut">${md(c.note)}</p>` : ''}
  <p class="sm mut">Nguồn: ${esc(c.s)} (C = bài giảng Chương, S = slide)</p>
  <div class="row"><button class="btn p" data-act="cmpq:${c.id}">${ic('pen')}Luyện ${Math.min(15, n)} câu liên quan</button>${c.tp.map(t => `<button class="btn q" data-act="go:ly-thuyet-${t.replace('.', '-')}">Mục ${t}</button>`).join('')}</div></section></div>`;
};
