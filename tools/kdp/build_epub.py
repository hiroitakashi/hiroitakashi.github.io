#!/usr/bin/env python3
"""廣居文庫の本文データから、Kindle（KDP）用の縦書き EPUB3 と表紙JPEGを作る。
使い方: python3 tools/kdp/build_epub.py <id> "<題名>" "<出力フォルダ>"
  入力: files/text-<id>.json（本文）, files/pdf-<id>.pdf（1ページ目＝表紙）
  販売前のファイルなので、出力はこのリポジトリの中に置かない（置くと公開される）。"""
import sys, json, re, html, zipfile, uuid, datetime, pathlib, pymupdf
id_, title, out = sys.argv[1:4]
AUTHOR, KANA = '廣居隆史', 'ヒロイ タカシ'
out = pathlib.Path(out); out.mkdir(parents=True, exist_ok=True)
blocks = json.load(open(f'files/text-{id_}.json'))['blocks']
e = html.escape

def inline(s):
    o = []
    for m in re.finditer(r'｜([^《]+)《([^》]+)》|(?<![0-9A-Za-z])([0-9]{2}|[!?！？]{2})(?![0-9A-Za-z])|(.)', s, re.S):
        if m[1]: o.append(f'<ruby>{e(m[1])}<rt>{e(m[2])}</rt></ruby>')
        elif m[3]: o.append(f'<span class="tcy">{m[3].translate(str.maketrans("！？","!?"))}</span>')
        else: o.append(e(m[4]))
    return ''.join(o)
plain = lambda s: re.sub(r'｜([^《]+)《[^》]+》', r'\1', s)

chaps = []
for b in blocks:
    if b[0] == 'h':
        chaps.append([' '.join(plain(x) for x in b[1]), ['<h1>' + '<br/>'.join(inline(x) for x in b[1]) + '</h1>']]); continue
    if not chaps: chaps.append([title, []])
    L = chaps[-1][1]
    if b[0] == 'p':
        n = b[1]; c = f'i{n}' if n < 2 else ('end' if n >= 12 else 'in')
        L.append(f'<p class="{c}">{inline(b[2])}</p>')
    elif b[0] == 's': L.append(f'<p class="sep">{e(b[1]) if len(b) > 1 else "＊"}</p>')
    else: L.append('<p class="gap"><br/></p>')

CSS = '''@charset "UTF-8";
html{writing-mode:vertical-rl;-webkit-writing-mode:vertical-rl;-epub-writing-mode:vertical-rl}
body{margin:0;padding:0;line-height:1.8}
p{margin:0;padding:0}
.i1{text-indent:1em}.i0{text-indent:0}.in{padding-top:3em}.end{text-align:right}
.sep{text-align:center;margin:0 1.5em}
h1{font-size:1.3em;font-weight:bold;margin:0 0 0 2em;padding-top:2em;line-height:1.6;page-break-before:always}
rt{font-size:.5em}
.tcy{text-combine-upright:all;-webkit-text-combine:horizontal;-epub-text-combine:horizontal}
.t{font-size:1.9em;font-weight:bold;padding-top:2em;margin-right:2em;line-height:1.5}.a{padding-top:8em;margin-right:3em;font-size:1.1em}
nav ol{list-style:none;margin:0;padding:0}nav li{margin:0 .4em}nav a{color:inherit;text-decoration:none}
'''
def page(t, body, x=''):
    return ('<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE html>\n<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="ja" lang="ja">\n'
      f'<head><meta charset="UTF-8"/><title>{e(t)}</title><link rel="stylesheet" type="text/css" href="style.css"/></head>\n<body{x}>\n{body}\n</body>\n</html>\n')
year = datetime.date.today().year
F = {'title.xhtml': page(title, f'<p class="t">{e(title)}</p>\n<p class="a">{AUTHOR}</p>')}
for i, (t, L) in enumerate(chaps, 1): F[f'c{i:03}.xhtml'] = page(t, '\n'.join(L))
F['colophon.xhtml'] = page('奥付', f'<h1>奥付</h1>\n<p>{e(title)}</p>\n<p>著者　{AUTHOR}</p>\n<p><br/></p>\n<p>本書の無断複製・転載を禁じます。</p>\n<p>© {year} {AUTHOR}</p>')
items = [(f'c{i:03}.xhtml', t) for i, (t, _) in enumerate(chaps, 1)] + [('colophon.xhtml', '奥付')]
F['nav.xhtml'] = page('目次', '<nav epub:type="toc" id="toc"><h1>目次</h1>\n<ol>\n' + '\n'.join(f'<li><a href="{f}">{e(t)}</a></li>' for f, t in items) + '\n</ol></nav>')
uid = 'urn:uuid:' + str(uuid.uuid5(uuid.NAMESPACE_URL, 'https://hiroitakashi.github.io/kdp/' + id_))
F['toc.ncx'] = ('<?xml version="1.0" encoding="UTF-8"?>\n<ncx xmlns="http://www.daisy.org/z3986/2005/ncx/" version="2005-1" xml:lang="ja"><head><meta name="dtb:uid" content="%s"/></head><docTitle><text>%s</text></docTitle><navMap>' % (uid, e(title))
  + ''.join(f'<navPoint id="n{i}" playOrder="{i}"><navLabel><text>{e(t)}</text></navLabel><content src="{f}"/></navPoint>' for i, (f, t) in enumerate(items, 1)) + '</navMap></ncx>')
F['style.css'] = CSS
order = ['title.xhtml', 'nav.xhtml'] + [f for f, _ in items]
man = ''.join(f'<item id="{f.split(".")[0]}" href="{f}" media-type="application/xhtml+xml"{" properties=%snav%s" % (chr(34), chr(34)) if f == "nav.xhtml" else ""}/>\n' for f in order)
F['content.opf'] = f'''<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="uid" xml:lang="ja">
<metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
<dc:identifier id="uid">{uid}</dc:identifier><dc:title>{e(title)}</dc:title><dc:language>ja</dc:language>
<dc:creator id="cr">{AUTHOR}</dc:creator><meta refines="#cr" property="file-as">{KANA}</meta>
<meta property="dcterms:modified">{datetime.datetime.now(datetime.timezone.utc):%Y-%m-%dT%H:%M:%SZ}</meta>
<meta name="cover" content="cover-img"/><meta name="primary-writing-mode" content="vertical-rl"/>
</metadata>
<manifest>
{man}<item id="ncx" href="toc.ncx" media-type="application/x-dtbncx+xml"/>
<item id="css" href="style.css" media-type="text/css"/>
<item id="cover-img" href="cover.jpg" media-type="image/jpeg" properties="cover-image"/>
</manifest>
<spine toc="ncx" page-progression-direction="rtl">{''.join(f'<itemref idref="{f.split(".")[0]}"/>' for f in order)}</spine>
<guide><reference type="toc" title="目次" href="nav.xhtml"/></guide>
</package>'''
pg = pymupdf.open(f'files/pdf-{id_}.pdf')[0]
z = 2560 / pg.rect.height
clip = pg.rect + (0, 0, -3, 0)   # 右端の細い白い線を落とす
jpg = pg.get_pixmap(matrix=pymupdf.Matrix(z, z), clip=clip, alpha=False).tobytes('jpeg', jpg_quality=95)
name = re.sub(r'\s+', '_', title)
(out / f'{name}_表紙.jpg').write_bytes(jpg)
with zipfile.ZipFile(out / f'{name}.epub', 'w', zipfile.ZIP_DEFLATED) as zf:
    zf.writestr('mimetype', 'application/epub+zip', zipfile.ZIP_STORED)
    zf.writestr('META-INF/container.xml', '<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>')
    for f, s in F.items(): zf.writestr('OEBPS/' + f, s)
    zf.writestr('OEBPS/cover.jpg', jpg)
# 本文が1字も欠けていないか
src = ''.join(plain(x) for b in blocks for x in (b[1] if b[0] == 'h' else [b[2]] if b[0] == 'p' else []))
got = ''.join(re.sub(r'<rt>.*?</rt>|<[^>]+>', '', l) for _, L in chaps for l in L if 'class="sep"' not in l and 'class="gap"' not in l)
norm = lambda s: re.sub(r'\s', '', html.unescape(s)).translate(str.maketrans('！？', '!?'))
assert norm(src) == norm(got), '本文が一致しない'
print(name, len(chaps), '章', len(norm(src)), '字 本文一致')
