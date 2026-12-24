# 独立サイト「廣居家のルーツ」を組む： python3 tools/roots-site/build.py → hiroi-roots/index.html
# 本文・系図・年表は tools/roots/（本の原稿）から取る。画像は hiroi-roots/img/
import re, os
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
R=ROOT+'/tools/roots/'; OUT=ROOT+'/hiroi-roots/'
src=open(R+'content.html',encoding='utf-8').read()
bp=open(R+'build.py',encoding='utf-8').read()
ns={}
exec(bp[bp.index("KD ="):bp.index("# ---- 系図 ----")],{'re':re},ns) if False else exec("import re\n"+bp[bp.index("KD ="):bp.index("# ---- 系図 ----")],ns)
exec(bp[bp.index("TREE = ["):bp.index("rows = []")],ns); exec(bp[bp.index("NEN = ["):bp.index("COLS =")],ns)
TREE,NEN,tate=ns['TREE'],ns['NEN'],ns['tate']
# 本 → サイト の言いかえ
for a,b in [('この本の表紙の写真である','このサイトの入り口の写真である'),('1冊の本にまとめたものである','ひとつにまとめたものである'),
 ('この本の多くは','このサイトの多くは'),('彼の書いた本について','彼の書いた家譜考について'),('この本','このサイト')]: src=src.replace(a,b)
src=src.replace('（資料2）','（<a href="#zenkei">一族の系図</a>）')
src=re.sub(r'（第(\d+)章）',r'（<a href="#c\1">第\1章</a>）',src)
src=src.replace('（第7章の図を参照）','（<a href="#c7">第7章</a>の図を参照）')
TAGN={'s':'shiryo','k':'keizu','d':'kaden','h':'kasetsu','g':'genchi'}
secs=dict((m[1],m[2]) for m in re.finditer(r'<section class="(?:chap|front)" id="(\w+)">(.*?)</section>',src,re.S))
def size(p):
    from PIL import Image
    return Image.open(OUT+p).size
FIGS=[]
def body(sid,s):
    s=re.sub(r'<div class="chap-head">.*?</div>','',s,count=1,flags=re.S); s=re.sub(r'<h1 class="fh">.*?</h1>','',s)
    n=[0];toc=[]
    def h2(m):
        n[0]+=1; i=f'{sid}-{n[0]}'; t=re.sub('<[^>]+>','',m[1]).strip(); t=re.sub(r'(史料|系図|家伝|仮説|推定|現地|調査|記録)+$','',t.replace(' ',' ').strip()) if '<span' in m[1] else t
        t=re.sub('<span.*','',m[1]).strip(); t=re.sub(r'^\d+　','',t); toc.append((i,t))
        tags=''.join(re.findall(r'<span class="tag.*?</span>',m[1]))
        return f'<h2 id="{i}">{t}{" <span class=tags>"+tags+"</span>" if tags else ""}</h2>'
    s=re.sub(r'<h2>(.*?)</h2>',h2,s)
    s=s.replace('<h4>','<h3 class="mini">').replace('</h4>','</h3>')
    def img(m):
        w,h=size(m[1]); return f'<img src="{m[1]}" width="{w}" height="{h}" loading="lazy" alt=""{m[2]}>'
    s=re.sub(r'<img src="([^"]+)"([^>]*)>',img,s)
    for m in re.finditer(r'<img src="([^"]+)"[^>]*alt=""[^>]*><figcaption><b>([^<]*)</b>　(.*?)</figcaption>',s): FIGS.append((sid,m[1],m[3]))
    def alt(m):
        t=re.sub('<[^>]+>','',m[3]).split('。')[0]; return m[1].replace('alt=""',f'alt="{t}"')+m[2]+m[3]+'</figcaption>'
    s=re.sub(r'(<img [^>]+>)(<figcaption><b>[^<]*</b>　)(.*?)</figcaption>',alt,s)
    s=s.replace('<table class="tbl small kei">','<table class="tbl kei">').replace('<table class="tbl small">','<table class="tbl stack">')
    s=re.sub(r'<colgroup>.*?</colgroup>|<colgroup>(<col[^>]*>)+</colgroup>','',s)
    s=re.sub(r'(<table[^>]*>)\s*(<tr><th>.*?</tr>)',r'\1<thead>\2</thead>',s,flags=re.S)
    return s,toc
def head(sid):
    m=re.search(r'<span class="no">([^<]+)</span><h1>([^<]+)</h1>(?:<p class="lead">(.*?)</p>)?',secs[sid],re.S)
    return m[1],m[2],m[3] or ''
CH=[f'c{i}' for i in range(1,11)]
PIC=dict(c1=None,c2='hiroi_jouetsu',c3=None,c4='joudai',c5='ninshoku_cover',c6='ninshoku_churo',c7='yozan',c8='kankoan',c9='keizu399',c10='kafu_page-1')
ERA=dict(c1='〜1491年',c2='1490年代〜',c3='1536〜1606年',c4='1598〜1651年',c5='1651〜1711年',c6='1711〜1792年',c7='1792〜1866年',c8='1868年〜',c9='分家の歩み',c10='1941年')
def view(sid,title,lead,inner,no='',cls=''):
    return f'''<section class="view {cls}" id="{sid}" data-t="{title}"><header class="vh"><div class="w">{f"<p class=no>{no}</p>" if no else ""}<h1>{title}</h1>{f"<p class=lead>{lead}</p>" if lead else ""}</div></header>
{inner}</section>'''
def two(s,toc,nav=''):
    t=''.join(f'<a href="#{i}">{x}</a>' for i,x in toc)
    return f'<div class="w cols"><nav class="side" aria-label="この章の見出し">{t}</nav><article class="txt">{s}{nav}</article></div>'
chs=[]
for i,c in enumerate(CH):
    no,t,l=head(c); b,toc=body(c,secs[c])
    pv=f'<a href="#{CH[i-1]}"><small>前の章</small>{head(CH[i-1])[1]}</a>' if i else '<a href="#ayumi"><small>もどる</small>10の章の目次</a>'
    nx=f'<a href="#{CH[i+1]}" class="nx"><small>次の章</small>{head(CH[i+1])[1]}</a>' if i<9 else '<a href="#keizu" class="nx"><small>次に見る</small>廣居家の系図</a>'
    chs.append(view(c,t,l,two(b,toc,f'<nav class="pn" aria-label="前後の章">{pv}{nx}</nav>'),f'{no}　{ERA[c]}'))
# はじめに
hb,_=body('hajime',secs['hajime'])
KAFU='https://hiroitakashi.github.io/novels.html#w-hiroikafu'  # 廣居文庫の『令和版 廣居家譜考』
assert '書き残した『廣居家譜考』' in hb
hb=hb.replace('書き残した『廣居家譜考』',f'書き残した『<a href="{KAFU}">廣居家譜考</a>』',1)
hajime=view('hajime','このサイトの読み方','',f'<div class="w"><article class="txt">{hb}</article></div>')
# 歩み
gb=secs['gaikan']; feats=re.search(r'<ul>.*?</ul>',gb,re.S)[0]
def chlist():
    return '<ol class="chs">'+''.join(f'<li><a href="#{c}"><span class="yr">{ERA[c]}</span><b>{head(c)[1]}</b><span class="ld">{head(c)[2]}</span></a></li>' for c in CH)+'</ol>'
ayumi=view('ayumi','500年の歩み','伊豆から越後、会津、米沢、そして明治以降まで。10の章でたどる。',f'<div class="w">{chlist()}<div class="feat"><h2>500年変わらなかったこと</h2>{feats}</div></div>')
# 系図
tr=''.join(f'<li{" class=dash" if "養" in n else ""}><div class="p"><b>{n}</b><span>{d}</span></div>{f"<div class=br>{b}</div>" if b else ""}</li>' for n,d,b in TREE)
zb,ztoc=body('zenkei',secs['zenkei'])
keizu=view('keizu','廣居家の系図','本家の流れを縦に並べ、主な分家を添えた。（養）は養子。',f'<div class="w"><ol class="tree">{tr}</ol><p class="go"><a class="btn" href="#zenkei">5つの家の全系図を見る</a><a class="btn" href="#hito">本家の人々の一覧</a></p></div>')
zno,zt,zl=head('zenkei')
FIL='<div class="find"><label for="{0}">人物をさがす</label><input id="{0}" type="search" placeholder="{1}" autocomplete="off"><span class="cnt" role="status"></span></div>'
zenkei=view('zenkei','一族の全系図',zl,two(FIL.format('q-zenkei','例：忠房、使番、福島')+zb,ztoc),cls='srch')
ib,_=body('ichiran',secs['ichiran'])
hito=view('hito','本家の人々','宇佐美道盛から忠一まで、本家17人の通称・時期・役職。',f'<div class="w">{FIL.format("q-hito","例：忠起、江戸家老、毛利")}{ib}</div>',cls='srch')
# 年表
def era(y):
    y=int(re.search(r'（(\d+)',y)[1]); return 0 if y<1492 else 1 if y<1598 else 2 if y<1601 else 3 if y<1871 else 4
EN=['伊豆','越後','会津','米沢','明治から今']
nh='';last=-1
for y,e in NEN:
    k=era(y)
    if k!=last: nh+=f'<h2>{EN[k]}</h2>'; last=k
    nh+=f'<p><b>{tate(y)}</b><span>{tate(e.replace("本書","『廣居家のルーツ』"))}</span></p>'
nen=view('nenpyo','廣居家年表','治承4年（1180）から令和8年（2026）まで。右から左へ、巻物のように横へ動かして読む。',f'<div class="maki" id="maki" tabindex="0" role="region" aria-label="縦書きの年表">{nh}</div><div class="w mk"><button type="button" id="mk-new">◀ 新しい時代へ</button><button type="button" id="mk-old">古い時代へ ▶</button></div>')
# 絵図・史料
MAPS=[('map-yonezawa-matagoro.jpg','大手門前の「廣居又五郎」屋敷','赤い丸の中に「廣居又五郎」。右手が二之丸の堀。','c4-4'),('map-yonezawa-all.jpg','米沢城下の全図','中央が米沢城。屋敷の名前までは読めない。','c4-4'),('map-shimohanazawa.jpg','下花澤町の「廣居図書　下屋舗」','町並みの外れ、太い道に面した広い区画。裏手はすぐ田畑と川筋。','c8-4'),('map-yonezawa-shimoyashiki.jpg','北寺町の「廣居図書　下屋舗」と関興庵','もとは「須田大学下屋敷」だった区画が4つに分けられ、西から大石・廣居・千坂・森の下屋舗になった。廣居家の区画は菩提寺の関興庵のすぐ南。のちの御菜園町。','c8-4')]
mp=''
for f,t,d,l in MAPS:
    w,h=size('img/'+f)
    mp+=f'<figure class="map"><button type="button" data-big="img/{f}" aria-label="{t}を大きく見る"><img src="img/{f}" width="{w}" height="{h}" loading="lazy" alt="{t}"></button><figcaption><b>{t}</b>{d}<br><a href="img/{f}">画像を開いて保存する</a>　<a href="#{l}">くわしい説明</a></figcaption></figure>'
FIRST=['img/kankoan.jpg','img/eidai.jpg','img/kotokuin2.jpg']
pics=''.join(f'<figure><button type="button" data-big="{p}"><img src="{p}" width="{size(p)[0]}" height="{size(p)[1]}" loading="lazy" alt="{re.sub("<[^>]+>","",c).split("。")[0]}"></button><figcaption>{c}<br><a href="#{s}">{"一族の全系図" if s=="zenkei" else head(s)[0]}で読む</a></figcaption></figure>' for s,p,c in sorted(FIGS,key=lambda f:FIRST.index(f[1]) if f[1] in FIRST else 9) if 'map_' not in p)
rw,rh=size('img/ryugonji.jpg')
pics+=f'<figure><button type="button" data-big="img/ryugonji.jpg"><img src="img/ryugonji.jpg" width="{rw}" height="{rh}" loading="lazy" alt="龍言寺の墓石"></button><figcaption>龍言寺の墓石。側面に「本家廣居氏」と彫られている（廣居隆史撮影）。<br><a href="#c8-5">第8章で読む</a></figcaption></figure>'
shiryo=view('shiryo','絵図と史料','米沢城下絵図、藩の記録、書状、墓所の写真。画像を押すと大きくなる。',f'<div class="w"><h2>米沢城下絵図</h2><div class="maps">{mp}</div><h2>史料と写真</h2><div class="gal">{pics}</div></div>')
kb,_=body('kadai',secs['kadai']); sb,_=body('shutten',secs['shutten'])
sb=sb[:sb.index('<h3>関連する本')]
kadai=view('kadai','これから確かめること',head('kadai')[2],f'<div class="w"><article class="txt">{kb}</article></div>')
shutten=view('shutten','出典と資料','',f'''<div class="w"><article class="txt">{sb}<h3>本で読む</h3><ul><li><a href="https://hiroitakashi.github.io/files/pdf-hiroiroots.pdf">『廣居家のルーツ』（PDF、83ページ）</a></li><li><a href="https://hiroitakashi.github.io/files/pdf-hiroikafu.pdf">『令和版 廣居家譜考』（PDF、縦書き）</a></li></ul></article></div>''')
home=f'''<section class="view home" id="top" data-t="">
<style>
.hero{{position:relative;background:#101a15;color:#f3f5ef;overflow:hidden}}
.hero img{{display:block;width:100%;height:min(74vh,46vw);min-height:330px;object-fit:cover;object-position:50% 40%}}
.hero .ttl{{background:var(--deep);padding:30px 0 38px}}
.hero h1{{font-size:clamp(38px,6.4vw,76px);line-height:1.1;margin:0;letter-spacing:.06em}}
.hero .ttl .w{{display:grid;grid-template-columns:auto minmax(0,30em);gap:20px 56px;align-items:center;justify-content:space-between}}
.hero p{{margin:0;font-size:18px;line-height:1.9}}.hero small{{display:block;margin-top:10px;font-size:14px;color:#bccabf}}
.eras{{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));padding:0;margin:0;list-style:none}}
.eras a{{display:block;height:100%;padding:26px 20px 28px;color:var(--ink);text-decoration:none;background:var(--bg2);border-right:1px solid var(--bg)}}
.eras a:hover{{background:var(--moss)}}.eras b{{display:block;font:700 30px/1.2 var(--mi)}}.eras i{{font-style:normal;color:var(--shu);font-weight:700;font-size:15px}}.eras span{{display:block;margin-top:8px;font-size:15px;line-height:1.7}}
.sc{{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:18px 52px;align-items:center;padding-block:46px}}
.sc:nth-of-type(even) .im{{order:2}}.sc img{{display:block;width:100%;height:auto;max-height:430px;object-fit:cover}}
.sc figure{{margin:0}}.sc figure+figure{{margin-top:20px}}
.sc h2{{font-size:clamp(25px,3vw,34px);margin:0 0 12px;line-height:1.45}}.sc p{{margin:0 0 16px}}
.doors{{background:var(--deep);color:#f3f5ef;margin-top:30px}}.doors .w{{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:0 30px;padding-block:34px}}
.doors a{{color:inherit;text-decoration:none;padding:14px 0;border-top:1px solid #64806f}}.doors b{{display:block;font:700 23px/1.4 var(--mi)}}.doors a:hover b{{text-decoration:underline}}.doors span{{font-size:15px;color:#cdd8cf}}
@media(max-width:800px){{.hero .ttl .w,.sc{{grid-template-columns:minmax(0,1fr)}}.sc:nth-of-type(even) .im{{order:0}}.sc{{padding-block:30px}}.hero .ttl{{padding:22px 0 28px}}
.hero img{{height:44vh;min-height:250px;object-position:38% 40%}}.eras{{grid-template-columns:minmax(0,1fr)}}.eras a{{display:grid;grid-template-columns:6.2em minmax(0,1fr);gap:0 12px;border:0;border-bottom:1px solid var(--bg);padding:16px}}.eras b{{font-size:20px;white-space:nowrap}}.eras i{{grid-column:1;font-size:13px}}.eras span{{grid-column:2;grid-row:1/3;margin:0}}.doors .w{{grid-template-columns:repeat(2,minmax(0,1fr))}}}}
</style>
<div class="hero"><img src="img/cover.jpg" width="2200" height="1238" alt="杉林の中に並ぶ4基の石の墓"><div class="ttl"><div class="w"><h1>廣居家の<br>ルーツ</h1><div><p>伊豆の宇佐美氏から越後の上田衆へ、そして米沢藩上杉家の重臣へ。廣居家500年の歩みを、史料と現地の写真でたどる。</p><small>写真：米沢市笹野、幸徳院の杉林に並ぶ墓石</small></div></div></div></div>
<ol class="eras"><li><a href="#c1"><b>伊豆</b><i>〜1491年</i><span>宇佐美荘の領主。北条早雲に敗れる</span></a></li><li><a href="#c2"><b>越後</b><i>1490年代〜1598年</i><span>上田長尾家に仕え「廣居」を名乗る</span></a></li><li><a href="#c4"><b>会津</b><i>1598〜1601年</i><span>謙信公の御尊骸をお移しする総督を務める</span></a></li><li><a href="#c5"><b>米沢</b><i>1601〜1871年</i><span>御城代から江戸家老・奉行へ</span></a></li><li><a href="#c8"><b>明治から今</b><i>1871年〜</i><span>下屋敷の跡に住み、龍言寺に眠る</span></a></li></ol>
<div class="w">
<section class="sc"><div class="im"><img src="img/joudai.jpg" width="1297" height="1038" alt="「御城代」の項の写本" loading="lazy"></div><div><h2>謙信公の御尊骸をお移しした又五郎忠佳</h2><p>慶長3年（1598）、上杉家は越後から会津へ移された。春日山に祀られていた謙信公の御尊骸をお移しする総督に選ばれたのが、廣居又五郎忠佳である。藩の記録は、御城代が御堂を預かるわけをここから説き起こしている。</p><a class="btn" href="#c4">第4章を読む</a></div></section>
<section class="sc"><div class="im"><img src="img/yozan.jpg" width="1800" height="595" alt="上杉鷹山の書状" loading="lazy"></div><div><h2>上杉鷹山が廣居図書に宛てた手紙</h2><p>寛政6年（1794）、鷹山は江戸家老の廣居図書忠通に書状を送った。莅戸善政を奉行に、という図書の推挙をよしとする内容である。原本は米沢市上杉博物館に残る。</p><a class="btn" href="#c7">第7章を読む</a></div></section>
<section class="sc"><div class="im"><figure><img src="img/map-shimohanazawa.jpg" width="1990" height="1572" alt="米沢城下絵図、下花澤町の「廣居図書　下屋舗」" loading="lazy"><figcaption>下花澤町。右下の広い区画に「廣居図書　下屋舗」（米沢城下絵図、部分）</figcaption></figure><figure><img src="img/shimoyashiki.jpg" width="1369" height="986" alt="米沢城下絵図、北寺町の「廣居図書　下屋舗」と関興庵" loading="lazy"><figcaption>北寺町。下の段、左から2番目に「廣居図書　下屋舗」、その上に菩提寺の「関興庵」が見える（米沢城下絵図、部分）</figcaption></figure></div><div><h2>下花澤町の下屋敷に移り住んだ忠太郎と忠次郎</h2><p>江戸時代、廣居図書家は城下の下花澤町と北寺町の2か所に下屋敷を持っていた。明治になって藩がなくなると、忠太郎がこの下屋敷の跡に移り住み、忠次郎もここで暮らした。</p><p>戸籍の記録では、忠太郎の家は下花沢片町にあり、大正7年（1918）に菩提寺の関興庵に近い北寺町へ移っている。</p><a class="btn" href="#c8-4">下屋敷の跡を読む</a></div></section>
<section class="sc"><div class="im"><figure><img src="img/kankoan.jpg" width="1500" height="844" alt="正面から見た関興庵の廣居家旧墓地" loading="lazy"><figcaption>正面から。「上杉藩侍組　廣居家旧墓地」とある</figcaption></figure><figure><img src="img/eidai.jpg" width="1500" height="844" alt="後ろから見た標柱。永代家老職の文字が見える" loading="lazy"><figcaption>裏面。標柱に「永代家老職」の文字が見える</figcaption></figure></div><div><h2>「永代家老職」の標柱が立つ墓所</h2><p>米沢の関興庵にある廣居家の旧墓地。「永代家老職」の文字は標柱の裏側にあり、後ろへ回ると読める。</p><p>関興庵、幸徳院、龍言寺。米沢に残る3か所の墓所を訪ね、系図や戸籍の記録と照らし合わせた。</p><a class="btn" href="#c8-5">墓所の調査を読む</a></div></section>
</div>
<nav class="doors" aria-label="資料"><div class="w"><a href="#keizu"><b>系図</b><span>本家と4つの分家</span></a><a href="#hito"><b>人物</b><span>名前や役職でさがす</span></a><a href="#nenpyo"><b>年表</b><span>縦書きの巻物で</span></a><a href="#shiryo"><b>絵図と史料</b><span>城下絵図を拡大して見る</span></a></div></nav>
</section>'''
CSS='''
:root{color-scheme:light dark;--bg:light-dark(#fbfcfa,#121915);--bg2:light-dark(#e4ebe3,#1d2822);--ink:light-dark(#18211c,#e8ede8);--sub:light-dark(#4d5b52,#a9b8ae);--line:light-dark(#c3cfc4,#3a4a40);--deep:#1b382b;--moss:light-dark(#cbd9c8,#2b3c32);--shu:light-dark(#b8301a,#ff8a70);--mi:"Shippori Mincho B1","Hiragino Mincho ProN","Yu Mincho","Noto Serif CJK JP",serif}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}html{scroll-padding-top:70px;-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--ink);font:18px/1.95 "BIZ UDPMincho","Hiragino Mincho ProN","Yu Mincho","Noto Serif CJK JP",serif;overflow-x:clip}
h1,h2,h3{font-family:var(--mi);font-weight:700;text-wrap:balance;word-break:auto-phrase}a{color:light-dark(#1d5a41,#9fd3b4);text-underline-offset:.2em}
.w{max-width:1160px;margin:auto;padding-inline:20px}:focus-visible{outline:3px solid var(--shu);outline-offset:2px}[hidden]{display:none!important}
.btn,button{font:inherit;font-size:16px}.btn{display:inline-block;padding:8px 20px;background:var(--deep);color:#fff;text-decoration:none;margin:0 10px 10px 0}.btn:hover{background:#2c5943}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
'''
CSS2='''
.bar{position:sticky;top:0;z-index:5;background:var(--deep);color:#fff}.bar .w{display:flex;align-items:center;gap:26px;min-height:58px}
.bar a{color:#fff;text-decoration:none}.bar .nm{font:700 21px var(--mi);white-space:nowrap;padding:9px 0}.bar nav{display:flex;gap:4px;overflow-x:auto;margin-left:auto;scrollbar-width:none}.bar nav a{flex:none;font-size:16px;padding:8px 12px;border-bottom:3px solid transparent}.bar nav a:hover,.bar nav a.on{border-color:#e9674e}
@media(max-width:800px){.bar .w{display:block;padding-inline:12px}.bar .nm{display:block;padding:7px 4px 0;font-size:19px}.bar nav a{padding:7px 9px}html{scroll-padding-top:104px}}
'''
CSS3='''
.vh{background:var(--deep);color:#f3f5ef;padding:44px 0 40px}.vh h1{font-size:clamp(28px,4.4vw,48px);line-height:1.35;margin:0}.vh .no{margin:0 0 6px;font-size:17px;color:#b9cdbd}.vh .lead{max-width:42em;margin:16px 0 0;color:#dde6de}
.view>.w{padding-block:36px 60px}.cols{display:grid;grid-template-columns:230px minmax(0,1fr);gap:52px}.side{position:sticky;top:84px;align-self:start;font-size:15px;line-height:1.6}.side a{display:block;padding:8px 0;border-bottom:1px solid var(--line);color:var(--ink);text-decoration:none}.side a:hover{color:var(--shu)}
.txt{max-width:44em}.txt p{margin:0 0 1.1em}.txt h2,.view>.w>h2,.feat h2{font-size:26px;line-height:1.5;margin:2.2em 0 .7em}.view>.w>h2:first-child{margin-top:0}.txt h3{font-size:21px;margin:1.8em 0 .5em}
.tags{display:inline-flex;gap:4px;vertical-align:.25em}.tag{display:inline-block;font:700 13px/1 "BIZ UDPGothic","Hiragino Sans","Noto Sans CJK JP",sans-serif;padding:5px 7px;color:#fff;background:#2f6b4f}.tag.k{background:#66488f}.tag.d{background:#8a5a10}.tag.h{background:#a5321f}.tag.g{background:#2f6090}.legend p{padding-left:4em;text-indent:-4em}.legend .tag{text-indent:0;margin-right:12px}
.point{background:var(--bg2);padding:20px 24px 12px;margin-bottom:34px}.txt h3.mini{margin:0 0 .4em;font-size:19px}.point ul{margin:0;padding-left:1.3em}.column{background:var(--bg2);padding:22px 26px 10px;margin:40px 0}
.note{font-size:16px;line-height:1.8;color:var(--sub);border-top:1px solid var(--line);padding-top:10px}.quote{font-family:var(--mi);background:var(--bg2);padding:18px 24px}.cap,figcaption{font-size:15px;line-height:1.7;color:var(--sub)}.chain{font-weight:700}.sign{text-align:right}.dl{background:var(--bg2);padding:18px 22px;font-size:16px;overflow-wrap:anywhere}
figure{margin:28px 0}figure img,.figside img{display:block;max-width:100%;height:auto;cursor:zoom-in}.fig img.narrow{max-width:min(100%,430px)}figcaption{margin-top:8px}figcaption b{color:var(--ink)}.figrow{display:grid;grid-template-columns:1fr 1fr;gap:18px}.figside{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,3fr);gap:24px;align-items:start}
table{width:100%;border-collapse:collapse;font-size:16px;line-height:1.75;margin:18px 0 28px}th{text-align:left;border-bottom:2px solid var(--ink);padding:8px 10px 6px 0}td{border-bottom:1px solid var(--line);padding:10px 14px 10px 0;vertical-align:top}.kei td:first-child{width:2.4em;color:var(--shu);font-weight:700}.kei td:nth-child(2){width:11em;font-weight:700}.stack td:first-child{font-weight:700}
.pn{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:56px;border-top:2px solid var(--ink)}.pn a{padding:16px 0;text-decoration:none;color:var(--ink);line-height:1.6;font-family:var(--mi);font-weight:700}.pn small{display:block;color:var(--shu);font-size:15px}.pn .nx{text-align:right}.pn a:hover{text-decoration:underline}
.chs{list-style:none;padding:0;margin:0}.chs a{display:grid;grid-template-columns:9em minmax(0,17em) minmax(0,1fr);gap:4px 28px;padding:22px 0;border-bottom:1px solid var(--line);color:var(--ink);text-decoration:none}.chs a:hover{background:var(--bg2)}.chs .yr{color:var(--shu);font-weight:700;font-size:16px}.chs b{font:700 21px/1.55 var(--mi);word-break:auto-phrase}.chs .ld{font-size:16px;line-height:1.8;color:var(--sub)}.feat{max-width:44em}
.tree{list-style:none;margin:0;padding:0}.tree li{display:grid;grid-template-columns:minmax(0,25em) minmax(0,1fr);gap:0 0;align-items:center;padding-bottom:26px;position:relative}.tree li:not(:last-child)::after{content:"";position:absolute;left:40px;bottom:0;height:26px;border-left:3px solid var(--shu)}.tree .p{background:var(--bg2);padding:13px 18px;line-height:1.65}.tree .p b{display:block;font:700 23px/1.4 var(--mi)}.tree .p span{font-size:16px}.br{font-size:16px;line-height:1.7;padding-left:54px;position:relative}.br::before{content:"";position:absolute;left:0;top:50%;width:42px;border-top:2px solid var(--line)}
.tree .dash::before{content:"";position:absolute;left:39px;top:-26px;height:26px;border-left:5px dotted var(--bg);z-index:1}
.find{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;background:var(--bg2);padding:14px 18px;margin-bottom:22px}.find input{font:inherit;font-size:18px;flex:1 1 14em;min-height:46px;padding:4px 12px;background:var(--bg);color:var(--ink);border:1px solid var(--sub);border-radius:0}.find label{font-weight:700}
.maki{width:100%;max-width:100vw;writing-mode:vertical-rl;height:min(72vh,620px);overflow-x:auto;overflow-y:hidden;padding:26px 24px;line-height:1.9;font-size:19px}.maki h2{font-size:34px;margin:0 0 0 18px;padding:14px 10px;background:var(--deep);color:#fff;height:100%;letter-spacing:.3em}.maki p{margin:0;padding:0 7px;border-left:1px solid var(--line);height:100%}.maki b{color:var(--shu);display:inline-block;min-height:11.5em;margin-block-end:0;padding-inline-end:.6em}.tcy{text-combine-upright:all}.view>.mk{padding-block:14px 50px;display:flex;justify-content:space-between}.mk button,.big button{min-height:46px;padding:6px 18px;background:var(--deep);color:#fff;border:0;cursor:pointer}
.maps{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:26px}.maps figure,.gal figure{margin:0}.maps button,.gal button{display:block;width:100%;padding:0;border:0;background:none;cursor:zoom-in}.maps img{width:100%;aspect-ratio:1;object-fit:cover}.maps figcaption b{display:block;font:700 19px/1.6 var(--mi)}.gal{columns:3;column-gap:26px}.gal figure{break-inside:avoid;margin-bottom:30px}.gal img{width:100%}
img.zm{cursor:zoom-in}.big{border:0;padding:0;width:100vw;height:100dvh;max-width:none;max-height:none;background:#0d1411}.big[open]{display:flex;flex-direction:column}.big .sv{flex:1;overflow:auto;display:flex}.big img{margin:auto;flex:none;max-width:100%;max-height:100%;cursor:zoom-in}.big img.z{max-width:none;max-height:none;cursor:zoom-out}.big .ct{display:flex;gap:10px;padding:10px;justify-content:flex-end}
footer{background:var(--bg2);padding:34px 0 44px;font-size:16px}footer .w{display:flex;flex-wrap:wrap;gap:14px 40px;justify-content:space-between}footer p{margin:0}footer nav{display:flex;flex-wrap:wrap;gap:4px 22px}
@media(max-width:800px){body{line-height:1.9}.cols{grid-template-columns:minmax(0,1fr);gap:26px}.side{position:static}.side a{padding:9px 0}.chs a{grid-template-columns:minmax(0,1fr)}.tree li{grid-template-columns:minmax(0,1fr)}.br{padding:8px 0 0 62px}.br::before{display:none}.maps{grid-template-columns:minmax(0,1fr)}.gal{columns:1}.kei td:nth-child(2){width:7.5em}.vh{padding:28px 0}.figside,.figrow{grid-template-columns:minmax(0,1fr)}table{font-size:15px}.txt h2{font-size:23px}
.stack thead{display:none}.stack tr{display:block;padding:14px 0;border-bottom:1px solid var(--line)}.stack td{display:block;border:0;padding:0}.stack td:first-child{font:700 20px/1.6 var(--mi)}}
'''
JS='''{
const views=[...document.querySelectorAll('.view')],nav=[...document.querySelectorAll('.bar nav a')];
const group={c:'ayumi',ayumi:'ayumi',keizu:'keizu',zenkei:'keizu',hito:'hito',nenpyo:'nenpyo',shiryo:'shiryo',kadai:'shutten',shutten:'shutten',hajime:'hajime'};
const base='廣居家のルーツ';
function show(first){
  const id=location.hash.slice(1),el=id&&document.getElementById(id),v=(el&&el.closest('.view'))||views[0];
  views.forEach(x=>x.hidden=x!==v);
  const g=group[/^c\\d/.test(v.id)?'c':v.id];
  nav.forEach(a=>{const on=a.hash==='#'+g;a.classList.toggle('on',on);on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
  document.title=v.dataset.t?v.dataset.t+' | '+base:base;
  if(el&&el!==v)el.scrollIntoView();else if(!first||id)scrollTo(0,0);
}
addEventListener('hashchange',()=>show());show(true);
document.querySelectorAll('.srch').forEach(v=>{
  const q=v.querySelector('input'),n=v.querySelector('.cnt'),rows=[...v.querySelectorAll('tbody tr')].filter(r=>!r.closest('thead'));
  q.addEventListener('input',()=>{const k=q.value.trim().replace(/応/g,'應');let c=0;
    rows.forEach(r=>{const hit=!k||r.textContent.replace(/応/g,'應').includes(k);r.hidden=!hit;c+=hit});
    n.textContent=k?(c?c+'人':'見つかりません'):''});
});
const maki=document.getElementById('maki');
const mv=d=>maki.scrollBy({left:d*maki.clientWidth*.8,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
document.getElementById('mk-new').onclick=()=>mv(-1);document.getElementById('mk-old').onclick=()=>mv(1);
const big=document.querySelector('.big'),bi=big.querySelector('img'),zb=document.getElementById('big-zoom');
const zoom=z=>{bi.classList.toggle('z',z);zb.textContent=z?'全体を見る':'大きくする';if(z){const s=big.querySelector('.sv');s.scrollLeft=(s.scrollWidth-s.clientWidth)/2;s.scrollTop=(s.scrollHeight-s.clientHeight)/2}};
const open=(src,alt)=>{bi.src=src;bi.alt=alt||'';zoom(false);big.showModal()};
document.querySelectorAll('[data-big]').forEach(b=>b.addEventListener('click',()=>open(b.dataset.big,b.querySelector('img').alt)));
document.querySelectorAll('.txt img,.sc .im img,.hero img').forEach(i=>{if(i.closest('[data-big]'))return;i.classList.add('zm');i.addEventListener('click',()=>open(i.getAttribute('src'),i.alt))});
bi.onclick=zb.onclick=()=>zoom(!bi.classList.contains('z'));
document.getElementById('big-close').onclick=()=>big.close();
}'''
NAV=[('hajime','読み方'),('ayumi','歩み'),('keizu','系図'),('hito','人物'),('nenpyo','年表'),('shiryo','絵図と史料'),('shutten','出典')]
doc=f'''<!DOCTYPE html>
<html lang="ja"><head><meta charset="utf-8"><title>廣居家のルーツ</title>
<meta name="claude:search" content="廣居家のルーツをたどる家史の独立サイト。伊豆の宇佐美氏から越後上田、会津、米沢藩上杉家までの500年を、10の章、系図、人物さがし、縦書きの年表、拡大できる城下絵図と史料写真で読む。杉林の墓石の写真と深い緑の画面。家系図、家史、genealogy、family history site。">
<meta name="description" content="伊豆の宇佐美氏から越後の上田衆、米沢藩上杉家の重臣へ。廣居家500年の歩みを史料と写真でたどる。">
<link rel="canonical" href="https://hiroitakashi.github.io/hiroi-roots/">
<link rel="icon" type="image/png" sizes="32x32" href="icon-32.png"><link rel="icon" type="image/png" sizes="192x192" href="icon-192.png"><link rel="apple-touch-icon" href="icon-180.png"><link rel="manifest" href="manifest.webmanifest"><meta name="apple-mobile-web-app-title" content="廣居家のルーツ">
<meta property="og:type" content="website"><meta property="og:title" content="廣居家のルーツ"><meta property="og:description" content="伊豆から越後、会津、米沢へ。廣居家500年の歩みを史料と写真でたどる。"><meta property="og:url" content="https://hiroitakashi.github.io/hiroi-roots/"><meta property="og:image" content="https://hiroitakashi.github.io/hiroi-roots/img/cover.jpg">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=BIZ+UDPGothic:wght@700&family=BIZ+UDPMincho&family=Shippori+Mincho+B1:wght@700&display=swap">
<style>{CSS}</style></head><body>
<style>{CSS2}</style>
<header class="bar"><div class="w"><a class="nm" href="#top">廣居家のルーツ</a><nav aria-label="メニュー">{"".join(f'<a href="#{i}">{t}</a>' for i,t in NAV)}</nav></div></header>
<main>
{home}
<style>{CSS3}</style>
{hajime}
{ayumi}
{chr(10).join(chs)}
{keizu}
{zenkei}
{hito}
{nen}
{shiryo}
{kadai}
{shutten}
</main>
<footer><div class="w"><p>編著　廣居隆史<br>令和8年（2026）12月</p><nav aria-label="そのほか"><a href="#hajime">このサイトの読み方</a><a href="#kadai">これから確かめること</a><a href="#shutten">出典と資料</a><a href="https://hiroitakashi.github.io/novels.html">廣居文庫</a></nav></div></footer>
<dialog class="big" aria-label="画像の拡大"><div class="sv"><img alt=""></div><div class="ct"><button type="button" id="big-zoom">大きくする</button><button type="button" id="big-close">閉じる</button></div></dialog>
<script>{JS}</script>
</body></html>'''
open(OUT+'index.html','w',encoding='utf-8').write(doc)
ids=set(re.findall(r'id="([^"]+)"',doc)); print(len(doc),'broken:',[h for h in re.findall(r'href="#([^"]+)"',doc) if h not in ids])
print('missing',[p for p in re.findall(r'(?:src|data-big)="(img/[^"]+)"',doc) if not os.path.exists(OUT+p)], len(FIGS))
used=set(re.findall(r'img/[\w\-]+\.jpg',doc)); print('unused',[f for f in os.listdir(OUT+'img') if 'img/'+f not in used])
