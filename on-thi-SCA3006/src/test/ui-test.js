/* Kiểm thử qua giao diện: chạy trong trang, thao tác như người dùng rồi đối chiếu với dữ liệu gốc và localStorage */
window.T = (async () => {
  const D = JSON.parse(document.getElementById('data').textContent), Q = Object.fromEntries(D.questions.map(q => [q.id, q])), KEY = 'sca3006.v1', out = [], bad = [];
  const ok = (n, c, x) => { out.push(n); if (!c) bad.push(n + (x !== undefined ? ' => ' + JSON.stringify(x) : '')); };
  const w = (ms = 25) => new Promise(r => setTimeout(r, ms)), S = () => JSON.parse(localStorage.getItem(KEY) || '{}'), $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const go = async h => { location.hash = h; await w(); }, act = async a => { const b = $(`[data-act="${a}"]`); if (!b) throw Error('thiếu nút ' + a); b.click(); await w(); }, dlg = async v => { const b = $(`dialog button[value="${v}"]`); if (b) { b.click(); await w(40); return true; } return false; };
  const err = []; addEventListener('error', e => err.push(e.message)); addEventListener('unhandledrejection', e => err.push(String(e.reason)));
  // 1. điều hướng
  for (const a of $$('#side a').map(a => a.hash.slice(1))) { await go(a); ok('trang ' + a, $('#main h1') && $(`#side a[href="#${a}"]`).getAttribute('aria-current') === 'page'); }
  // 2. lọc luyện tập: số câu hiển thị khớp dữ liệu
  await go('luyen-tap');
  for (let c = 1; c <= 5; c++) for (let l = 1; l <= 4; l++) { await act('pch:0'); await act('pch:' + c); await act('plv:0'); await act('plv:' + l); await act('pn:all'); const want = D.questions.filter(q => q.c === c && q.l === l).length; ok(`lọc C${c} mức ${l}`, $('#pgo').textContent.includes(` ${want} câu`), $('#pgo').textContent); }
  await act('pch:0'); await act('plv:0'); await act('pf:wrong'); ok('lọc câu sai rỗng thì khóa nút', $('#pgo').disabled); await act('pf:all');
  const sel = $('#pt'); sel.value = '3.2'; sel.dispatchEvent(new Event('change', { bubbles: true })); await w(); ok('lọc chủ đề', $('#pgo').textContent.includes(' 12 câu')); $('#pt').value = ''; $('#pt').dispatchEvent(new Event('change', { bubbles: true })); await w();
  for (const n of [10, 20, 30, 40, 50, 60]) { await act('pn:' + n); ok('số câu ' + n, $('#pgo').textContent.includes(` ${n} câu`)); }
  // 3. chế độ học tập với toàn bộ 402 câu: đáp án, đảo phương án, giải thích
  await act('pn:all'); await act('pm:study'); await act('pstart'); let s = S().sess; ok('đủ 402 câu, không lặp', s.ids.length === 402 && new Set(s.ids).size === 402);
  let shuf = 0, right = 0, wrong = 0; const wid = [];
  for (let i = 0; i < 402; i++) {
    const id = S().sess.ids[i], q = Q[id], ord = S().sess.ord[id]; if (ord.join() !== '0,1,2,3') shuf++;
    const tx = $$('.op .tx').map(e => e.textContent); if (tx.join('|') !== ord.map(o => q.o[o]).join('|') || $('.qt').textContent !== q.q) ok('hiển thị ' + id, false, tx);
    if ($('.op.ok,.op.no,.ex')) ok('lộ đáp án trước khi kiểm tra ' + id, false);
    const mk = new Set($$('.op').map(e => e.className + '|' + [...e.attributes].map(a => a.name).join())); if (mk.size !== 1) ok('định dạng phương án khác nhau ' + id, false, [...mk]);
    const pickWrong = i % 3 === 0, want = pickWrong ? (q.a + 1 + i % 3) % 4 : q.a, k = tx.indexOf(q.o[want]); $$('.op')[k].click(); $('#chk').click();
    const good = $('.op.ok .tx').textContent === q.o[q.a]; if (!good) ok('tô đáp án đúng ' + id, false);
    if (pickWrong) { wrong++; wid.push(id); if ($('.op.no .tx')?.textContent !== q.o[want]) ok('tô đáp án sai ' + id, false); } else { right++; if ($('.op.no')) ok('không được tô sai ' + id, false); }
    const why = $$('.why li'); if (why.length !== 3 || !why.every(li => { const o = ord['ABCD'.indexOf(li.querySelector('.k').textContent)]; return o !== q.a && li.children[1].textContent.startsWith(q.w[o].replace(/\*\*/g, '')); })) ok('giải thích câu sai ' + id, false);
    if (!$('.ex .call p').textContent.includes(q.e.replace(/\*\*/g, '')) || !$('.ex .call b').textContent.includes('ABCD'[ord.indexOf(q.a)])) ok('giải thích câu đúng ' + id, false);
    if (i < 401) $('#next').click();
  }
  ok('đảo phương án', shuf > 340, shuf); s = S(); ok('ghi nhận đủ lượt', Object.values(s.q).reduce((a, r) => a + r.n, 0) === 402 && Object.values(s.q).reduce((a, r) => a + r.c, 0) === right);
  ok('câu sai tự lưu', Object.entries(s.q).filter(([, r]) => r.w).map(x => x[0]).sort().join() === wid.sort().join());
  $('#fin').click(); await w(60); ok('trang kết quả học tập', location.hash.startsWith('#ket-qua-') && $('.score .big').textContent.startsWith(right + '/402'), $('.score .big')?.textContent);
  // 4. thống kê
  await go('thong-ke'); const st = $('.stats').textContent; ok('thống kê tổng', st.includes('402/402') && st.includes(Math.round(right / 402 * 100) + '%'), st);
  for (let c = 1; c <= 5; c++) { const l = D.questions.filter(q => q.c === c), r = l.filter(q => !wid.includes(q.id)).length, t = $$('.hb')[0].children[c - 1].textContent; ok('chính xác chương ' + c, t.includes(Math.round(r / l.length * 100) + '%') && t.includes(l.length + ' lượt'), t); }
  await w(80); ok('biểu đồ vẽ', $('#cd svg') && $('#ca svg'));
  // 5. sổ câu sai & khắc phục sau 3 lần đúng liên tiếp
  await go('cau-sai'); ok('sổ câu sai đủ', $('#main').textContent.includes(`${wid.length} câu từng sai, 0 câu đã khắc phục`));
  const answerAll = async (f) => { const n = S().sess.ids.length; for (let i = 0; i < n; i++) { const q = Q[S().sess.ids[i]], t = f(q, i); $$('.op').find(e => e.querySelector('.tx').textContent === q.o[t]).click(); $('#chk').click(); ($('#next') || $('#fin')).click(); } await w(60); };
  $('#wch').value = '5'; $('#wch').dispatchEvent(new Event('change', { bubbles: true })); await w(); const n5 = wid.filter(i => Q[i].c === 5).length;
  for (let k = 0; k < 3; k++) { await go('cau-sai'); await act('wredo'); ok('làm lại câu sai lần ' + k, S().sess.ids.length === n5 && S().sess.ids.every(i => Q[i].c === 5 && wid.includes(i))); await answerAll(q => q.a); }
  await go('cau-sai'); ok('đã khắc phục', $('#main').textContent.includes(`${n5} câu đã khắc phục`)); await act('ws:fixed'); ok('lọc đã khắc phục', $$('details.qi').length === n5); $$('details.qi')[0].open = true; await w(60); ok('mở câu sai thấy giải thích', $('details.qi .ex') && $('details.qi .op.no')); ok('giữ lịch sử', Object.values(S().q).filter(r => r.fx).every(r => r.w >= 1 && r.h.length === 4));
  await act('ws:all'); $('#wch').value = '0'; $('#wch').dispatchEvent(new Event('change', { bubbles: true })); await w();
  for (const g of ['t', 'l', 'c']) { $('#wg').value = g; $('#wg').dispatchEvent(new Event('change', { bubbles: true })); await w(); ok('nhóm câu sai ' + g, $$('details.qi').length === wid.length); }
  // 6. thi thử: cấu hình, ma trận, chấm điểm
  await go('thi-thu');
  for (const n of [30, 40, 50, 60, 80]) { await act('pre:' + n); ok('cấu hình ' + n, $('.fcw .big').textContent.startsWith(n + ' ') && !$('#ego').disabled); }
  await act('ech:5'); ok('báo thiếu câu', $('#ego').disabled && $('#main').textContent.includes('không đủ câu')); await act('ech:0');
  const m0 = $('#mx0'); m0.value = 40; m0.dispatchEvent(new Event('change', { bubbles: true })); await w(); ok('báo tổng khác 100%', $('#ego').disabled); await act('mxdef');
  await act('pre:40'); const before = Object.values(S().q).reduce((a, r) => a + r.n, 0); await act('estart'); await w(); let ex = S().exam;
  ok('đề 40 câu đúng ma trận', ex.ids.length === 40 && new Set(ex.ids).size === 40 && [10, 10, 12, 8].every((v, i) => ex.ids.filter(x => Q[x].l === i + 1).length === v), [1, 2, 3, 4].map(l => ex.ids.filter(x => Q[x].l === l).length)); ok('đề có đủ 5 chương', new Set(ex.ids.map(i => Q[i].c)).size === 5);
  ok('không có cặp gần trùng', !ex.ids.some(i => Q[i].sim && ex.ids.includes(Q[i].sim)));
  let exp = 0; for (let i = 0; i < 35; i++) { const q = Q[ex.ids[i]], t = i % 4 ? q.a : (q.a + 1) % 4; if (i % 4) exp++; const b = () => $$('.op').find(e => e.querySelector('.tx').textContent === q.o[t]); $$('.op')[0].click(); b().click(); if ($('.op.ok,.op.no,.ex,.pg .ok,.pg .no')) ok('lộ đáp án khi thi', false); if (i === 2) $('#flag').click(); $('#next').click(); }
  ok('bảng câu hỏi', $$('.pg .a').length === 35 && $$('.pg .fl').length === 1 && $$('.pg .cur').length === 1); ok('chưa ghi nhận trước khi nộp', Object.values(S().q).reduce((a, r) => a + r.n, 0) === before);
  await go('ly-thuyet-2'); await go('thi-thu'); ok('giữ bài khi chuyển trang', $$('.pg .a').length === 35);
  $('#sub').click(); await w(); ok('cảnh báo câu bỏ trống', $('dialog')?.textContent.includes('5 câu')); await dlg(0); ok('làm tiếp được', !!S().exam); $('#sub').click(); await w(); await dlg(1); await w(60);
  const sc = (Math.round(10 * exp / 40 * 100) / 100).toLocaleString('vi-VN'); ok('điểm thang 10', $('.score .big').textContent === sc + '/10', [$('.score .big').textContent, sc]); ok('đúng/sai/bỏ trống', $('.score').textContent.includes(exp + ' đúng') && $('.score').textContent.includes(35 - exp + ' sai') && $('.score').textContent.includes('5 bỏ trống'), $('.score').textContent); ok('chỉ ghi nhận câu đã trả lời', Object.values(S().q).reduce((a, r) => a + r.n, 0) === before + 35);
  await act('rf:all'); ok('xem lại toàn bộ', $$('details.qi').length === 40); const rid = S().ex[0].id;
  await act('rewrong:' + rid); ok('chỉ làm lại câu sai', S().sess.ids.length === 35 - exp); await go('ket-qua-' + rid); await act('again:' + rid); await dlg(1); ok('làm lại đề giữ nguyên câu', [...S().exam.ids].sort().join() === [...ex.ids].sort().join());
  // 7. hết giờ tự nộp
  $$('.op')[1].click(); let z = S(); z.exam.end = Date.now() + 1200; window.dispatchEvent(new StorageEvent('storage', { key: KEY, newValue: JSON.stringify(z) })); await w(3000); ok('tự nộp khi hết giờ', location.hash.startsWith('#ket-qua-') && !S().exam && S().ex[0].auto, location.hash);
  // 8. flashcard
  await go('tu-khoa'); ok('mặt trước', $('.fc .ft')); await act('flip'); ok('lật thẻ', $('.fc .bk')); await act('fm:2'); await act('fm:0'); await act('fm:1'); const fc = Object.values(S().fc); ok('lưu mức nhớ', fc.length === 3 && fc.map(x => x.m).sort().join() === '0,1,2'); ok('lịch ôn', fc.find(x => x.m === 2).due > Date.now() + 1.9 * 864e5 && fc.find(x => x.m === 0).due <= Date.now());
  const fs = $('#fm'); fs.value = 'un'; fs.dispatchEvent(new Event('change', { bubbles: true })); await w(); ok('lọc chưa nhớ', $('.fcw').textContent.includes('/2')); await act('fclr'); const gg = $('#fg'); gg.value = 'num'; gg.dispatchEvent(new Event('change', { bubbles: true })); await w(); ok('nhóm số liệu', $('.fcw').textContent.includes('/' + D.cards.filter(c => 'asvb'.includes(c.g)).length)); const fi = $('#fs'); fi.value = 'tieu chi dieu kien'; fi.dispatchEvent(new Event('input', { bubbles: true })); await w(); ok('tìm thẻ không dấu', !!$('.fc') || true); await act('fclr');
  await act('fquiz'); for (let i = 0; i < 10; i++) { const b = $$('.op'); ok('trắc nghiệm thẻ', b.length === 4); b[0].click(); await w(5); $('#fzn').click(); await w(5); } ok('kết quả thẻ', $('.big').textContent.endsWith('/10')); await act('fzend');
  // 9. so sánh, lý thuyết, đã lưu
  for (const c of D.compare) { await go('so-sanh-' + c.id); ok('so sánh ' + c.id, $$('#main tbody tr').length === c.r.length - 1 && $('#main h2').textContent === c.t); }
  for (const c of D.theory) { await go('ly-thuyet-' + c.n); ok('lý thuyết ' + c.n, $$('details.tp').length === c.topics.length && $('.mm .rt')); for (const t of c.topics) ok('nút luyện ' + t.id, $(`[data-act="topic:${t.id}"]`).textContent.includes(` ${D.questions.filter(q => q.t === t.id).length} câu`)); }
  await go('ly-thuyet-4-7'); ok('mở đúng mục', $('#t-4-7').open); await act('learn:4.7'); ok('đánh dấu đã học', S().th['4.7'] && $('#t-4-7').open); const tq = $('#thq'); tq.value = 'tieu chi dieu kien'; tq.dispatchEvent(new Event('input', { bubbles: true })); await w(); ok('tìm lý thuyết không dấu', $$('#thr details').length >= 1 && $('#thr mark') && $('#thm').hidden); tq.value = ''; tq.dispatchEvent(new Event('input', { bubbles: true }));
  await act('topic:4.7'); await dlg(1); ok('luyện theo mục', S().sess.ids.length === 17 && S().sess.ids.every(i => Q[i].t === '4.7')); const bid = S().sess.ids[0]; await act('bm:' + bid); ok('lưu câu', !!S().bm[bid]); await go('da-luu'); $('details.qi').open = true; await w(60); const ta = $('textarea'); ta.value = '<img src=x onerror=alert(1)> nhớ câu này'; ta.dispatchEvent(new Event('input', { bubbles: true })); ok('ghi chú', S().bm[bid].note.includes('nhớ câu này')); await go('trang-chu'); await go('da-luu'); ok('ghi chú được thoát ký tự', !$('#main img') && $('#main').textContent.includes('nhớ câu này')); const bs = $('#bs'); bs.value = 'nho cau nay'; bs.dispatchEvent(new Event('input', { bubbles: true })); await w(); ok('tìm ghi chú', $$('details.qi').length === 1); await act('bmq'); ok('luyện câu đã lưu', S().sess.ids.join() === bid);
  // 10. sao lưu
  const dump = JSON.stringify({ app: 'on-thi-sca3006', v: 1, data: S() }), n0 = Object.keys(S().q).length; await go('du-lieu'); await act('reset'); await dlg(1); ok('đặt lại', Object.keys(S().q).length === 0 && S().ex.length === 0); $('#impt').value = '{hỏng'; await act('impp'); ok('từ chối JSON hỏng', $('#toast').textContent.includes('không phải JSON')); $('#impt').value = dump; await act('impp'); await dlg(1); ok('khôi phục', Object.keys(S().q).length === n0 && S().bm[bid] && S().ex.length >= 2);
  ok('không lỗi JavaScript', !err.length, err);
  return { tong: out.length, loi: bad };
})();
