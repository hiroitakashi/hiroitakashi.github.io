#!/usr/bin/env python3
"""連載「長い坂道」（勝海舟）を1冊の縦書きPDF（files/pdf-kaishu.pdf）に組む。tools/tsurumi/build.py と同じ作り。

  python3 tools/nagai/build.py

- 原稿は tools/nagai/epNN.txt（1話1ファイル）。1行目＝「第○話」、2行目＝題、3行目から本文。
  全角空白で始まる行は字下げの段落、「で始まる行は会話、＊だけの行は場面の区切り、
  最後の「（第○話　了）」は下寄せ。本文の算用数字は組むときに漢数字になる。
- 第一話の前に tools/nagai/prologue.txt（あれば）（序と人物紹介）を置く。「序」「人物」だけの行が章の始まり（「主な登場人物」は題の行なしの1行見出し）、
  次の行が題。「■名前」の行は人物紹介の名前（太字）。話数（奥付の「第一話〜」）には数えない。
- ルビは ｜漢字《よみ》 と書く（例 ｜競馬式《こまくらべ》）。
- 新しい話を足すときは epNN.txt を置いてこのスクリプトを流し直すだけ。表紙・目次・しおり・奥付も作り直す。
- 組版は tools/yoko_to_tate.py と同じ（Chromium＋Noto Serif CJK JP、A5・右綴じ、算用数字のノンブル）。
"""
import os, re, sys, glob, html, subprocess, tempfile, datetime
import pymupdf as fitz

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(ROOT, 'tools'))
import yoko_to_tate as Y  # noqa: E402

TITLE = '長い坂道'
OUT = os.path.join(ROOT, 'files', 'pdf-kaishu.pdf')


FRONT = os.path.join(HERE, 'prologue.txt')
FRONT_LABELS = ('序', '人物', '主な登場人物')
NO_TITLE = ('主な登場人物',)   # 題の行を持たない見出し（1行で出す）


def load_front():
    items, nch = [], 0
    if not os.path.exists(FRONT):
        return items, 0
    lines = [l.rstrip('\n') for l in open(FRONT, encoding='utf-8') if l.strip()]
    i = 0
    while i < len(lines):
        s = lines[i].strip()
        if s in FRONT_LABELS:
            if s in NO_TITLE:
                items += [{'k': 'label', 't': s}, {'k': 'title', 't': ''}]
                nch += 1; i += 1; continue
            items += [{'k': 'label', 't': s}, {'k': 'title', 't': lines[i + 1].strip()}]
            nch += 1; i += 2; continue
        if s == '＊':
            items.append({'k': 'sep'})
        elif s.startswith('■'):
            items.append({'k': 'p', 't': '@@NM@@' + s[1:], 'indent': False})
        else:
            items.append({'k': 'p', 't': s, 'indent': lines[i].startswith('　')})
        i += 1
    return items, nch


def load():
    items, nfront = load_front()
    files = sorted(glob.glob(os.path.join(HERE, 'ep*.txt')))
    for f in files:
        lines = [l.rstrip('\n') for l in open(f, encoding='utf-8')]
        lines = [l for l in lines if l.strip()]
        items.append({'k': 'label', 't': lines[0].strip()})
        items.append({'k': 'title', 't': lines[1].strip()})
        for l in lines[2:]:
            s = l.strip()
            if s == '＊':
                items.append({'k': 'sep'})
            elif re.fullmatch(r'（第.+?話　了）', s):
                items.append({'k': 'end', 't': s})
            else:
                items.append({'k': 'p', 't': s, 'indent': l.startswith('　')})
    return items, len(files), nfront


def body_html(items, pages, nep):
    # yoko_to_tate の組み方をそのまま使い、話の終わりの「了」を下寄せにする
    tmp = [dict(i, k='p', indent=False, t='@@END@@' + i['t']) if i['k'] == 'end' else i for i in items]
    today = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=9))).date()  # 日本時間
    tmp += [{'k': 'colo', 't': TITLE, 'size': 14},
            {'k': 'colo', 't': '著者　廣居隆史', 'size': 9},
            {'k': 'colo', 't': ('連載　第一話' if nep == 1 else f'連載　第一話〜第{Y.num_kanji(str(nep))}話'), 'size': 9},
            {'k': 'colo', 't': f'{today.year}年{today.month}月{today.day}日', 'size': 9},
            {'k': 'colo', 't': "Yellowman's Room", 'size': 9}]
    h = Y.build_html(tmp, pages)
    h = re.sub(r'<p>@@END@@(.*?)</p>', lambda m: f'<p class="end">{m.group(1)}</p>', h)
    h = re.sub(r'<p>@@NM@@(.*?)</p>', lambda m: f'<p class="nm">{m.group(1)}</p>', h)
    h = re.sub(r'｜([^《｜<]+)《([^》<]+)》', r'<ruby>\1<rt>\2</rt></ruby>', h)   # ｜漢字《よみ》でルビ
    h = h.replace('</style>', '.nm{font-weight:700;margin-right:1.85em;letter-spacing:.1em}h1+.nm,.tt+.nm,.nm:first-of-type{margin-right:0}ruby rt{font-size:.5em}</style>', 1)
    return h


PRINT_JS = Y.PRINT_JS


def render_html(h, out, footer=True):
    with tempfile.TemporaryDirectory() as td:
        p = os.path.join(td, 'x.html')
        open(p, 'w', encoding='utf-8').write(h)
        js = PRINT_JS if footer else PRINT_JS.replace('displayHeaderFooter:true', 'displayHeaderFooter:false')
        subprocess.run(['node', '-e', js, p, out], check=True, cwd=ROOT)


COVER = r'''<!doctype html><html lang="ja"><meta charset="utf-8"><style>
@page{size:148mm 210mm;margin:0}
html,body{margin:0;width:148mm;height:210mm;overflow:hidden}
body{position:relative;background:linear-gradient(180deg,#1b1f3a 0%,#3b3452 34%,#8a5a4a 62%,#d9965a 80%,#e9c07c 100%);
  font-family:"Noto Serif CJK JP",serif}
svg{position:absolute;left:0;top:0;width:148mm;height:210mm}
.title{position:absolute;right:19mm;top:20mm;writing-mode:vertical-rl;color:#f4ecd8;font-weight:700;
  font-size:42pt;letter-spacing:.36em;text-shadow:0 0 7px rgba(0,0,0,.45)}
.sub{position:absolute;right:42mm;top:24mm;writing-mode:vertical-rl;color:#e6d8bc;font-size:11pt;letter-spacing:.42em}
.author{position:absolute;left:14mm;bottom:12mm;writing-mode:vertical-rl;color:#eadfc6;font-size:16pt;letter-spacing:.5em;text-shadow:0 0 5px rgba(0,0,0,.7),0 0 2px rgba(0,0,0,.6)}
</style><body>
<svg viewBox="0 0 148 210" preserveAspectRatio="none">
 <defs><radialGradient id="sun" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff1cf"/><stop offset=".55" stop-color="#f6cf8a" stop-opacity=".9"/><stop offset="1" stop-color="#f6cf8a" stop-opacity="0"/></radialGradient></defs>
 <circle cx="40" cy="150" r="22" fill="url(#sun)"/>
 <!-- 遠くの屋根並み -->
 <path d="M0 158 L10 152 L20 158 L28 153 L38 158 L50 151 L62 158 L148 158 V170 H0Z" fill="#4a3442" opacity=".55"/>
 <!-- 坂（右下から左上へのぼる） -->
 <path d="M0 210 L0 196 Q60 186 96 160 Q118 144 148 128 L148 210 Z" fill="#20171f"/>
 <path d="M0 196 Q60 186 96 160 Q118 144 148 128" stroke="#c98d5a" stroke-width=".5" fill="none" opacity=".7"/>
 <!-- 板塀 -->
 <g fill="#140f15">
  <path d="M96 160 L96 146 Q118 132 148 118 L148 128 Q118 144 96 160 Z"/>
 </g>
 <g stroke="#2c2128" stroke-width=".35">
  <line x1="102" y1="142" x2="102" y2="155.5"/><line x1="110" y1="137.5" x2="110" y2="150.5"/><line x1="118" y1="133" x2="118" y2="146"/>
  <line x1="126" y1="129" x2="126" y2="141.5"/><line x1="134" y1="125" x2="134" y2="137.5"/><line x1="142" y1="121" x2="142" y2="133"/>
 </g>
 <!-- 塀の上の松 -->
 <g fill="#100b10">
  <path d="M121 134 C120 122 124 112 119 100 C121 99 123 101 124 104 C126 96 125 88 128 80 L130 80.5 C128 90 129 104 127 134 Z"/>
  <path d="M124 104 L108 98 L109 96.8 L125 101.5 Z"/><path d="M127 92 L141 86 L141.6 87.2 L127.6 94 Z"/><path d="M128 84 L120 76 L121 75.2 L129 82 Z"/>
  <path d="M95.0 98.0 L95.0 94.9 L96.6 94.6 L98.1 94.3 L99.7 93.8 L101.3 93.3 L102.9 93.5 L104.4 93.6 L106.0 93.0 L107.6 92.9 L109.1 93.6 L110.7 93.8 L112.3 93.3 L113.9 93.8 L115.4 94.4 L117.0 95.2 L117.0 98.0 Q106.0 99.8 95.0 98.0 Z"/>
  <path d="M132.0 87.0 L132.0 84.4 L133.4 83.8 L134.9 83.6 L136.3 82.7 L137.7 82.5 L139.1 83.1 L140.6 82.3 L142.0 82.9 L143.4 82.1 L144.9 83.0 L146.3 82.3 L147.7 83.8 L149.1 83.7 L150.6 84.3 L152.0 84.1 L152.0 87.0 Q142.0 88.6 132.0 87.0 Z"/>
  <path d="M112.5 76.0 L112.5 74.0 L113.7 72.7 L114.9 72.6 L116.1 72.6 L117.4 72.5 L118.6 72.2 L119.8 72.2 L121.0 71.8 L122.2 71.1 L123.4 72.1 L124.6 72.4 L125.9 72.7 L127.1 73.2 L128.3 73.6 L129.5 73.5 L129.5 76.0 Q121.0 77.5 112.5 76.0 Z"/>
  <path d="M124.5 68.0 L124.5 66.6 L125.3 65.2 L126.1 64.8 L126.9 65.4 L127.6 64.8 L128.4 64.5 L129.2 64.8 L130.0 64.8 L130.8 64.6 L131.6 64.5 L132.4 64.2 L133.1 65.4 L133.9 64.9 L134.7 66.1 L135.5 65.7 L135.5 68.0 Q130.0 69.3 124.5 68.0 Z"/>
  <path d="M141.0 108.0 L141.0 105.8 L141.9 105.2 L142.7 105.4 L143.6 104.5 L144.4 105.1 L145.3 104.9 L146.1 103.7 L147.0 104.3 L147.9 104.6 L148.7 104.0 L149.6 104.8 L150.4 105.0 L151.3 105.0 L152.1 106.0 L153.0 105.5 L153.0 108.0 Q147.0 109.3 141.0 108.0 Z"/>
 </g>
 <!-- 坂をのぼる人影 -->
 <g fill="#0c080c">
  <ellipse cx="64" cy="176.2" rx="1.35" ry="1.5"/>
  <path d="M62.3 177.6 Q64 176.9 65.8 177.6 L66.6 184.6 L61.6 185.2 Z"/>
  <path d="M62.4 185 L61.4 189.6 L62.6 189.6 L63.6 185.2 Z"/><path d="M65 184.8 L66.2 189 L67.4 188.7 L66.2 184.6 Z"/>
 </g>
 <path d="M58 189.8 L72 187.6" stroke="#0c080c" stroke-width=".4" opacity=".6"/>
 <!-- 一番星 -->
 <circle cx="70" cy="34" r=".7" fill="#fff6dc"/>
</svg>
<div class="title">長い坂道</div>
<div class="sub">勝海舟</div>
<div class="author">廣居隆史</div>
</body></html>'''


def main():
    items, nep, nfront = load()
    with tempfile.TemporaryDirectory() as td:
        cov = os.path.join(td, 'cover.pdf')
        render_html(COVER, cov, footer=False)
        tmp = os.path.join(td, 'body.pdf')
        render_html(body_html(items, None, nep), tmp)
        pages = Y.chapter_pages(tmp)
        assert len(pages) == nep + nfront, (pages, nep, nfront)
        render_html(body_html(items, pages, nep), tmp)
        assert Y.chapter_pages(tmp) == pages
        d, c = fitz.open(tmp), fitz.open(cov)
        p0 = d[0]
        p0.add_redact_annot(p0.rect); p0.apply_redactions()
        p0.show_pdf_page(p0.rect, c, 0, keep_proportion=False)
        labs = [i['t'] for i in items if i['k'] == 'label']
        tts = [items[k + 1]['t'] for k, i in enumerate(items) if i['k'] == 'label']
        d.set_toc([[1, TITLE, 1], [2, '目次', 2]] + [[2, f'{a}　{b}'.rstrip('　'), p] for a, b, p in zip(labs, tts, pages)])
        d.set_metadata({'title': TITLE, 'author': '廣居隆史', 'producer': 'tools/nagai/build.py'})
        d.save(OUT, garbage=4, deflate=True)
        print(OUT, len(d), 'pages; episodes at', pages)


if __name__ == '__main__':
    main()
