"""Gộp dữ liệu + CSS + JS + phông chữ thành một tệp HTML duy nhất (không cần Internet)."""
import json, re, base64, sys
from collections import Counter
from pathlib import Path
sys.stdout.reconfigure(encoding='utf8')
R = Path(__file__).parent; rd = lambda p: (R / p).read_text(encoding='utf8')
js = lambda p: json.loads(rd(p))
qs, rem, raw = js('data/questions.json'), js('data/removed.json'), js('data/raw.json')

TITLES = ['Các phương pháp kiểm soát chất lượng và mô hình đảm bảo chất lượng giáo dục', 'Hệ thống đảm bảo chất lượng giáo dục', 'Các mô hình đảm bảo chất lượng trong giáo dục đại học', 'Hệ thống đảm bảo và kiểm định chất lượng giáo dục đại học Việt Nam', 'Tự đánh giá và cải tiến chất lượng']
KIND = {'-': 'ul', '+': 'ol', '*': 'dl', '|': 'tb', '~': 'tl', '^': 'ly', '?': 'q', '!': 'w', '$': 'm', 'n': 'n'}
def theory(n):
    ch = dict(n=n, title=TITLES[n - 1], o='', k=[], topics=[], map=dict(t='', c=[])); t = None
    for l in rd(f'data/t{n}.txt').splitlines():
        if not l.strip() or l[0] == '%': continue
        c = l[0]; x = l[1:].strip()
        if l.startswith('M1 '): ch['map']['c'].append(dict(t=l[3:], c=[])); continue
        if l.startswith('M2 '): ch['map']['c'][-1]['c'].append(l[3:]); continue
        if l.startswith('M '): ch['map']['t'] = x; continue
        if c == 'o': ch['o'] = x; continue
        if c == 'k': ch['k'].append(x); continue
        if c == '#':
            i, title, s = [p.strip() for p in x.split('|')]; t = dict(id=i, t=title, s=s, b=[]); ch['topics'].append(t); continue
        B = t['b']
        if c == 'h':
            m = re.match(r'(.*?)(?:\s*\{(.*)\})?$', x); B.append(dict(k='h', t=m[1], s=('Slide ' + m[2].replace('S', '')) if m[2] else '')); continue
        if c == 'p': B.append(dict(k='p', t=x)); continue
        k = KIND[c]
        if c in '*~^': a, b = x.split(' :: '); x = [a, b]
        elif c == '|': x = [p.strip() for p in x.split('|')]
        # ghi chú nguồn luôn tách riêng; các loại khác gộp dòng liền nhau
        if B and B[-1]['k'] == k and k != 'n': B[-1]['i'].append(x)
        else: B.append(dict(k=k, i=[x]))
    for t in ch['topics']:
        assert {'q', 'w', 'm'} <= {b['k'] for b in t['b']}, t['id']
        for b in t['b']:
            if b['k'] == 'tb':
                w = len(b['i'][0])
                for r in b['i']: assert w - 1 <= len(r) <= w, (t['id'], r)
        # đưa lưu ý về nguồn xuống cuối
        t['b'] = [b for b in t['b'] if b['k'] != 'n'] + [b for b in t['b'] if b['k'] == 'n']
    return ch
TH = [theory(n) for n in range(1, 6)]; ids = {t['id'] for c in TH for t in c['topics']}

cards = []
for i, l in enumerate(x for x in rd('data/cards.txt').splitlines() if x.strip()):
    p = l.split('|'); assert len(p) == 6 and p[0] in ids and p[1] in 'cpasvb', l
    cards.append(dict(id=f'f{i + 1:03d}', t=p[0], g=p[1], f=p[2], b=p[3], n=p[4], s=p[5]))
cmps = []
for l in rd('data/compare.txt').splitlines():
    if not l.strip(): continue
    c, x = l[0], l[1:].strip()
    if c == '@': a = [p.strip() for p in x.split('|')]; cmps.append(dict(id=a[0], c=int(a[1]), t=a[2], tp=a[3].split(', '), s=a[4], r=[])); assert set(cmps[-1]['tp']) <= ids
    elif c == '|': r = [p.strip() for p in x.split('|')]; assert not cmps[-1]['r'] or len(r) == len(cmps[-1]['r'][0]), r; cmps[-1]['r'].append(r)
    else: cmps[-1][dict(d='d', s='same', t='trap', v='ex', n='note')[c]] = x
for c in cmps: assert c['r'] and c.get('trap') and c.get('ex'), c['id']

# ---- kiểm tra câu hỏi so với bản gốc ----
R0 = {(x['b'], x['n']): x for x in raw}; gone = {r['gone'] for r in rem}
assert len(qs) == len(raw) - len(rem) == 402 and len({q['id'] for q in qs}) == 402
for q in qs:
    o = R0[(q['b'], q['n'])]
    assert q['q'] == o['q'] and q['o'] == o['o'] and q['a'] == o['a'] and q['l'] == o['lv'] and q['s'] == o['sl'], q['id']
    assert q['t'] in ids and q['c'] == int(q['t'][0]) and len(set(q['o'])) == 4 and q['e'] and q['k'] and all(bool(w) != (i == q['a']) for i, w in enumerate(q['w'])), q['id']
    if any(re.search(r'(đáp án|phương án) (trên|[ABCD]\b)|cả [ABCD]\b|tất cả (các )?(ý|đáp án|phương án)|[ABCD] và [ABCD]\b', x, re.I) for x in q['o']): q['fx'] = 1; print('phụ thuộc vị trí', q['id'])
BK = dict(C12=('Bo_cau_hoi_on_thi_SCA3006_Chuong_1_2.docx', 1), C2=('Bo_cau_hoi_Chuong_2_64_cau.docx', 2), C3=('Bo_cau_hoi_Chuong_3_64_cau.docx', 3), C4=('Bo_cau_hoi_Chuong_4_84_cau.docx', 4), C5=('Bo_cau_hoi_Chuong_5_60_cau.docx', 5))
lv = Counter((x['b'], x['lv']) for x in raw)
files = [dict(f=f, n=sum(x['b'] == b for x in raw), rm=sum(g.startswith(b + '-') for g in gone), lv=[lv[b, i] for i in (1, 2, 3, 4)]) for b, (f, _) in BK.items()]
c12 = Counter(q['c'] for q in qs if q['b'] == 'C12')
NOTES = [x[2:] for x in rd('data/ghi-chu.txt').splitlines() if x.startswith('- ')]
data = dict(questions=qs, theory=TH, cards=cards, compare=cmps, removed=rem, banks={b: dict(f=f, lec=l) for b, (f, l) in BK.items()},
            report=dict(total=len(raw), files=files, re=f'{c12[1]} câu thuộc Chương 1, {c12[2] + len(rem)} câu thuộc Chương 2 (trong đó {len(rem)} câu trùng đã loại), {c12[3]} câu thuộc Chương 3', notes=NOTES))
blob = json.dumps(data, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c')
font = ''.join(f"@font-face{{font-family:'Be Vietnam Pro';font-weight:{f.stem.split('-')[0]};font-display:swap;src:url(data:font/woff2;base64,{base64.b64encode(f.read_bytes()).decode()}) format('woff2');unicode-range:{rd('font/' + f.stem.split('-')[1] + '.range')}}}" for f in sorted((R / 'font').glob('*.woff2')))
code = '\n'.join(p.read_text(encoding='utf8') for p in sorted((R / 'js').glob('*.js'))); assert '</script' not in code
html = rd('shell.html')
for k, v in {'/*FONT*/': font, '/*CSS*/': rd('css/app.css'), '/*DATA*/': blob, '/*JS*/': code}.items(): assert html.count(k) == 1, k; html = html.replace(k, v)
out = R.parent / 'On-thi-SCA3006.html'; out.write_text(html, encoding='utf8', newline='\n')
print('câu', len(qs), dict(sorted(Counter(q['c'] for q in qs).items())), dict(sorted(Counter(q['l'] for q in qs).items())), '| thẻ', len(cards), dict(Counter(c['g'] for c in cards)), '| so sánh', len(cmps), '| mục', len(ids), '|', round(out.stat().st_size / 1024), 'KB')
