# 『廣居家のルーツ』を組む（A5横書き・教科書風）。年表だけ縦書き。
# 使い方: python3 build.py  → book.html / cover.html を作る（render.py で PDF に）
import re, os, json, html
D = os.path.dirname(os.path.abspath(__file__))
body = open(os.path.join(D, 'content.html'), encoding='utf-8').read()

KD = '〇一二三四五六七八九'
def kan(n):
    n = int(n)
    if n < 10: return KD[n]
    t, o = divmod(n, 10)
    return (KD[t] if t > 1 else '') + '十' + (KD[o] if o else '')
def tate(s):
    def rep(m):
        d = m.group(0)
        if len(d) <= 2: return '<span class="tcy">' + d + '</span>'
        return ''.join(KD[int(c)] for c in d)
    return re.sub(r'[0-9]+', rep, s)

# ---- 系図 ----
TREE = [
 ('宇佐美道盛', '能登守。伊豆宇佐美の領主。1491年、堀越で討死', '孝忠（越後琵琶島の宇佐美家を継ぐ）・祐興（宇佐美城で自害）'),
 ('道正', '五郎右衛門。越後へ入り、上田長尾家に仕え廣居氏を継ぐ', '四郎右衛門（府中の長尾家に仕える）'),
 ('忠隆', '大太郎・善右衛門', '正左衛門（政景の近侍）― 利親（杢之助・治部）― … ― 又左衛門　〔五十騎組廣居家〕'),
 ('忠家', '又五郎・善右衛門尉・出雲守。景勝の近臣。1536〜1606', '忠房（兵庫・御城代）〔侍組廣居家〕― … ― 忠顕 ― 忠豊（大小姓家へ）'),
 ('忠佳', '又五郎・出雲守・任世。謙信公の御尊骸の総督、御城代。〜1651', '忠則（早世）／忠常（助之進）〔門東町廣居家〕'),
 ('忠清（養）', '治部。実は忠房の長男。御城代。幸徳院に葬る。1613〜1683', '忠宣（善左衛門）〔大小姓廣居家〕― 行忠 ― 忠豊 ― 忠能 ― 忠道 ― 忠純 ― 左近 ― 精一郎'),
 ('良忠', '大太郎・興惣。中山御役屋将。幸徳院に葬る。1638〜1705', ''),
 ('佳康', '主馬・善右衛門。1662〜1711', ''),
 ('清應', '左京。米沢藩最初の中老。江戸家老格。1700〜1773', '高敦（長男、千坂家を継ぐ。奉行。七家騒動で処罰）'),
 ('忠起', '図書。江戸家老・奉行。平分領の家格を得る', ''),
 ('忠通', '図書。江戸家老・奉行。鷹山書状の宛先', ''),
 ('忠精（養）', '出雲。実は毛利家。奉行。〜1851', '満敬（次男、須田家を継ぐ）'),
 ('忠益（養）', '満吉・図書。実は松木家。江戸家老。〜1866', ''),
 ('忠善', '宮吉。1861年家督、翌1862年に没', ''),
 ('忠享（養）', '徳丸。実は本庄昌長の次男。1862年相続、のち鮎貝へ移る。〜1900', ''),
 ('忠一', '小学校の校長。系図一巻を所蔵（1941年）', ''),
]
rows = []
for i, (n, d, b) in enumerate(TREE):
    last = i == len(TREE) - 1
    rows.append(f'<div class="trow{" last" if last else ""}"><div class="tmain"><div class="tbox"><b>{n}</b><small>{d}</small></div></div>'
                f'<div class="tbr">{("<span>" + b + "</span>") if b else ""}</div></div>')
body = body.replace('__TREE__', '\n'.join(rows))

# ---- 縦書きの年表 ----
NEN = [
 ('治承4年（1180）', '源頼朝が兵を挙げる。宇佐美祐茂が頼朝に仕える'),
 ('長享2年（1488）', '宇佐美祐孝、相模の村岡で戦死'),
 ('延徳3年（1491）', '宇佐美道盛、伊豆堀越で北条早雲と戦い討死'),
 ('明応年間（1492〜1501）', '道正、越後上田の長尾家に仕える（推定）'),
 ('天文5年（1536）ごろ', '廣居忠家が生まれる'),
 ('永禄6年（1563）', '忠家、上州臼井（碓氷）で戦功'),
 ('永禄7年（1564）', '長尾政景と宇佐美定満、野尻湖で溺死'),
 ('元亀元年（1570）', '忠家、飯守山の働きで顕景（景勝）から感状'),
 ('天正5年（1577）', '忠家の兄・正左衛門が没する'),
 ('天正6年（1578）', '謙信が没し、御館の乱。忠家、荒川館の働きで感状'),
 ('天正8年（1580）', '景勝、忠家らに人質の警固を命じる'),
 ('天正18年（1590）', '忠家ら3人が春日山の留守居を務める'),
 ('慶長3年（1598）', '上杉家、会津へ。忠佳が謙信公の御尊骸をお移しする総督'),
 ('慶長5年（1600）', '関ヶ原の戦い'),
 ('慶長6年（1601）', '上杉家、米沢30万石へ。忠家が本丸を支配'),
 ('慶長11年（1606）', '忠家、71歳で没する'),
 ('寛永3年（1626）', '藩主定勝が屋敷にお成り。忠佳1000石に'),
 ('寛永13年（1636）', '忠清が忠佳の名跡を継ぐよう命じられる'),
 ('正保3年（1646）', '忠佳隠居し任世と号す。忠清が家督'),
 ('慶安4年（1651）', '忠佳、89歳で没する'),
 ('明暦元年（1655）', '忠清、御城代となる'),
 ('寛文4年（1664）', '綱勝急死、米沢藩15万石に半減。廣居家500石に'),
 ('天和3年（1683）', '忠清没し、幸徳院に葬る。忠宣が分家して大小姓に'),
 ('宝永2年（1705）', '良忠没し、幸徳院に葬る'),
 ('宝暦元年（1751）', '清應、米沢藩最初の中老となる'),
 ('宝暦8年（1758）', '清應、江戸家老格となる'),
 ('明和4年（1767）', '上杉鷹山（治憲）、藩主となる'),
 ('安永2年（1773）', '七家騒動。兄・千坂高敦が処罰され、忠起が江戸家老に'),
 ('安永7年（1778）', '忠起、平分領の家格を許される'),
 ('天明2年（1782）', '忠起、奉行となる'),
 ('寛政4年（1792）', '忠通が家督を継ぎ、江戸家老となる'),
 ('寛政6年（1794）', '鷹山、忠通に莅戸善政の抜擢について書状を送る'),
 ('享和3年（1803）', '忠通、奉行となる'),
 ('天保14年（1843）', '忠精、奉行となる'),
 ('嘉永4年（1851）', '忠精没する。次男が須田家を継ぐ'),
 ('嘉永5年（1852）', '忠益、遺跡を継ぐ'),
 ('文久2年（1862）', '忠善が没し、本庄家から徳丸（忠享）が相続'),
 ('慶応4年（1868）', '戊辰戦争。分家の廣居新左衛門（大八忠澄）、一之大隊二番隊の隊頭'),
 ('明治4年（1871）', '廃藩置県、米沢藩なくなる'),
 ('明治14年（1881）', '本家の忠享（徳丸）、鮎貝へ移る'),
 ('明治37年（1904）', '下花沢の忠太郎の家の家督相続'),
 ('昭和8年（1933）', '北寺町でみつ没する。龍言寺の「本家廣居氏」の墓'),
 ('昭和16年（1941）', '廣居精一郎、『廣居家譜考』を著す'),
 ('令和8年（2026）', '『令和版 廣居家譜考』と本書をまとめる'),
]
COLS = 15  # 1ページに入る行の目安（年号の列＋出来事の列）
def cost(y, e):
    return 1 + (1 if len(y) + len(e) > 34 else 0)
pages, cur, used = [], [], 0
for y, e in NEN:
    c = cost(y, e)
    if used + c > COLS and cur:
        pages.append(cur); cur, used = [], 0
    cur.append((y, e)); used += c
if cur: pages.append(cur)
nen_html = []
for pi, pg in enumerate(pages):
    items = ''.join(f'<p><b>{tate(y)}</b>　{tate(e)}</p>' for y, e in pg)
    head = '<h1 class="vh">資料4　廣居家年表</h1>' if pi == 0 else ''
    nen_html.append(f'<section class="tatepage"{" id=\"nenpyo\"" if pi == 0 else ""}><div class="vbody">{head}{items}</div></section>')
body = body.replace('__NENPYO__', '\n'.join(nen_html))

# ---- 目次（ページ番号は render.py が入れる） ----
heads = re.findall(r'<section class="(?:chap|front)" id="(\w+)">\s*(?:<div class="chap-head"><span class="no">([^<]+)</span><h1>([^<]+)</h1>|<h1 class="fh">([^<]+)</h1>)', body)
toc = []
for sid, no, t1, t2 in heads:
    title = t1 or t2
    toc.append((sid, no, title))
toc.insert([i for i, x in enumerate(toc) if x[0] == 'kadai'][0], ('nenpyo', '資料4', '廣居家年表（縦書き）'))
json.dump(toc, open(os.path.join(D, 'toc.json'), 'w'), ensure_ascii=False)
pn = {}
if os.path.exists(os.path.join(D, 'pages.json')):
    pn = json.load(open(os.path.join(D, 'pages.json')))
toc_html = '<section class="front toc" id="mokuji"><h1 class="fh">目次</h1>' + ''.join(
    f'<a class="ti{" sub" if not no.startswith("第") else ""}" href="#{sid}"><span class="tn">{no}</span><span class="tt">{title}</span><span class="tp">{pn.get(sid, "00")}</span></a>'
    for sid, no, title in toc) + '</section>'

CSS = open(os.path.join(D, 'book.css'), encoding='utf-8').read()
for sid, no, title in toc:
    body = body.replace(f'id="{sid}">', f'id="{sid}"><span class="mk">@@{sid}@@</span>', 1)
doc = f'''<!doctype html><html lang="ja"><head><meta charset="utf-8"><title>廣居家のルーツ</title><style>{CSS}</style></head><body>
{toc_html}
{body}
<section class="colophon"><div>
<p class="ct">廣居家のルーツ<br><small>― 伊豆から米沢へ ―</small></p>
<p>編著　廣居隆史<br>令和8年（2026）12月　初版</p>
<p>表紙写真：笹野・幸徳院の杉林に並ぶ万年塔型の墓石4基（廣居隆史撮影）</p>
<p>廣居文庫　https://hiroitakashi.github.io/novels.html</p>
</div></section>
</body></html>'''
open(os.path.join(D, 'book.html'), 'w', encoding='utf-8').write(doc)

cover = f'''<!doctype html><html lang="ja"><head><meta charset="utf-8"><style>
@page {{ size: 148mm 210mm; margin: 0 }}
* {{ margin:0; padding:0; box-sizing:border-box }}
body {{ width:148mm; height:210mm; position:relative; overflow:hidden; background:#1d2a24; font-family:"Noto Serif CJK JP",serif; }}
.ph {{ position:absolute; left:0; top:0; width:148mm; height:132mm; background:url(img/cover.jpg) 46% 50%/cover; }}
.ph::after {{ content:""; position:absolute; inset:0; background:linear-gradient(180deg, rgba(0,0,0,.0) 55%, rgba(29,42,36,1) 100%); }}
.tt {{ position:absolute; left:0; right:0; top:120mm; text-align:center; color:#f2ead6; }}
.tt .s {{ font-size:10pt; letter-spacing:.5em; color:#c8b27a; }}
.tt h1 {{ font-size:30pt; letter-spacing:.18em; font-weight:700; margin:3mm 0 2mm; }}
.tt .sub {{ font-size:12pt; letter-spacing:.3em; color:#e3d6b4; }}
.line {{ width:60mm; height:0; border-top:.5pt solid #b49a5e; margin:6mm auto; }}
.au {{ position:absolute; left:0; right:0; bottom:16mm; text-align:center; color:#e9dfc6; font-size:12pt; letter-spacing:.35em; }}
.au small {{ display:block; font-size:8pt; letter-spacing:.2em; color:#a99a77; margin-top:3mm; }}
.seal {{ position:absolute; right:12mm; top:9mm; width:13mm; height:13mm; border:1.2pt solid #c0462f; color:#d0533a; background:rgba(255,250,240,.75);
  font-size:9pt; font-weight:700; display:flex; align-items:center; justify-content:center; writing-mode:vertical-rl; line-height:1.05; border-radius:1.5mm; }}
</style></head><body>
<div class="ph"></div>
<div class="seal">廣居<br>文庫</div>
<div class="tt"><div class="s">伊豆から米沢へ</div><h1>廣居家のルーツ</h1><div class="sub">宇佐美・上田衆・米沢藩の五百年</div><div class="line"></div></div>
<div class="au">廣居隆史　編著<small>笹野・幸徳院の杉林に並ぶ四基の墓石</small></div>
</body></html>'''
open(os.path.join(D, 'cover.html'), 'w', encoding='utf-8').write(cover)
print('ok', len(toc), 'toc entries', len(pages), 'nenpyo pages')
