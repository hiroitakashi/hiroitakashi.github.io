import fitz,re,os,shutil,json
from playwright.sync_api import sync_playwright
S='/home/claude/hiroitakashi.github.io/files/';Z='\u3000'
# c: 表紙 erase=[rect], text=[(文字,cx,top,size,pitch,color,weight)]
C=dict(
ganjin=([(251,85,295,300),(326,148,343,236)],[("鑑真　天平の灯",273,78,42,54,'#efe6d2',700)]),
dogen=([(327,119,357,374),(267,227,284,306)],[("道元　花は愛惜に散る",342,92,32,38,'#1a1a1a',700)]),
rennyo=([(258,97,298,337),(217,199,234,287)],[("蓮如の白骨",278,97,40,50,'#efe6d6',700)]),
honen=([(301,113,335,331),(250,198,266,304)],[("法然　月かげ",318,105,38,50,'#f1ead8',700)]),
shinran=([(247,229,281,351),(191,276,210,372)],[("白道の親鸞",264,175,36,48,'#000',700)]),
saicho=([(321,62,355,321),(285,130,298,293)],[("最澄　一隅を照らす",338,62,34,44,'#f6ead0',700),("―伝教大師―",291,130,12.5,18.7,'#e2c58a',400)]),
shotoku=([(314,85,354,313),(281,204,295,304)],[("聖徳太子　天寿国の帳",334,44,34,38,'#f3e6c4',700)]),
bunzaemon=([(309,68,349,250)],[("紀文の白帆",329,68,40,48,'#f3e9d2',700)]),
norinaga=([(299,83,343,233)],[("鈴の屋宣長",367,72,42,52,'#f6eee6',700)]),
kokudaya=([(334,40,374,298),(307,62,322,243)],[("穀田屋十三郎",352,40,42,54,'#f3dfae',700),("―仙台藩吉岡宿奇譚―",315,62,14,19,'#d9b878',400)]),
yugaku=([(320,57,364,309),(281,74,294,145)],[("大原幽学　灯ともす人",342,57,36,43,'#f6e7c1',700),("歴史小説",287.5,74,13,19.3,'#d8c08e',400)]),
hirata=([(221,108,263,377),(388,408,400,586)],[("平田靱負　見試川",242,72,38,48,'#14324a',700),("―宝暦治水始末―",394,464,12,14,'#333',400)]),
karaku=([(286,72,328,362)],[("可楽",318,76,66,80,'#efe6d4',700)]),
satow=([(212,108,254,363)],[("アーネスト・",233,80,42,47,'#1a1a1a',700),("サトウ",233,362,42,47,'#9d2f45',700)]),
manjiro=([(154,276,275,292)],[]),
tesshu=([(298,85,342,336)],[("鉄舟まかり通る",320,72,40,48,'#f3efe4',700)]),
tokitori=([(275,73,333,203),(253,170,269,286)],[("久坂玄瑞　有明の時鳥",302,52,35,39.5,'#f3ece0',700)]),
yoshimura=([(293,80,327,368),(253,199,269,331)],[("吉村虎太郎",310,80,44,57,'#f6ead8',700),("―天誅組―",261,215,15,19.5,'#e8c79a',400)]),
kumoi=([(298,73,342,273),(256,97,269,213)],[("雲井龍雄　芽吹く志",320,64,37,44,'#f7f2e6',700),("歴史小説",262.5,97,13,18,'#e8dcc0',400)]),
mutsu=([(323,62,367,282),(274,73,286,140)],[("陸奥宗光　奔馬の空",345,58,38,46,'#f4efe2',700),("歴史小説",280,73,12,18.3,'#d9c9a3',400)]),
tanaka=([(321,48,355,341),(286,65,298,222)],[("最後の志士　田中光顕",338,48,35,42,'#f6f1e3',700),("人間到る処青山あり",292,65,11.5,15.6,'#d9c48f',400)]),
shinsho=([(295,97,335,401)],[("志ん生となめくじ",315,92,38,47,'#1d1a16',700)]),
nemoto=([(340,45,380,316)],[("根本博　釣り竿担いで",360,42,36,42,'#f4ead2',700)]),
higuchi=([(334,51,378,256),(304,68,315,145)],[("樋口季一郎　霧の祈り",356,48,36,42,'#eef2f3',700),("歴史小説",309.5,68,11,16.5,'#b9c9cf',400)]),
)
N={k:"".join(t[0] for t in v[1] if t[6]==700) for k,v in C.items()};N['manjiro']="波頭ジョン万次郎"
H=[("ジョン万次郎",216,274,27,'#f3ede0',700)]
TK=(241.9,139.5,251.4,257)
# 中のページ
I={('karaku',3):([(279.3,112.5,301.8,270)],[("可楽",290.5,112,24,32,'#1d1a16',600)]),
('tanaka',2):([(231.5,101.8,255.5,316),(203.3,116.6,213.3,257.6)],[(N['tanaka'],243.5,101.8,24,30.6,'#1d2b45',700)]),
('tanaka',543):([TK],[("（「最後の志士　田中光顕」　完）",246.66,TK[1],9.6,9.6,'#1a1a1a',400)]),
('norinaga',84):([(239.1,118.5,248.7,195.3)],[("（「鈴の屋宣長」　完）",243.9,118.5,9.6,9.6,'#1d1d1d',400)]),
('tesshu',69):([(221.3,118.5,230.9,214.5)],[("（「鉄舟まかり通る」　完）",226.1,118.5,9.6,9.6,'#1d1d1d',400)]),
('tokitori',2):([(345.7,77.2,354.7,166)],[(N['tokitori'],350.2,77.2,9,10,'#7a1f2b',400)]),
('tokitori',59):([(150.3,127.5,159.9,254.8)],[("（「久坂玄瑞　有明の時鳥」　完）",155.1,127.5,9.6,9.6,'#1a1a1a',400)]),
('satow',356):([(272.9,141.8,281.7,238.4)],[("アーネスト・サトウ　　廣居隆史",277.3,141.8,8.8,8.8,'#1a1a1a',400)]),
('shotoku',89):([(341.7,437.2,355.7,524),(320.4,420,329.4,474)],[(N['shotoku'],348.7,372,14,16.5,'#1a1a1a',700)]),
('yugaku',29):([(65.7,84.7,80.7,177.7)],[(N['yugaku'],73.2,84.7,15,19.5,'#f6e7c1',600)]),
('manjiro',74):([(341.8,345.7,355.8,378.1)],[(N['manjiro'],348.8,345.7,14,17,'#1a1a1a',700)]),
('mutsu',73):([(341.8,453.7,355.8,522.3),(320.4,437.2,329.4,509.2)],[(N['mutsu'],348.8,385,14,17,'#1a1a1a',700)]),
('shinsho',85):([(129.9,392.2,142.9,483.2)],[(N['shinsho'],136.4,392.2,13,15.6,'#1d1a16',700)]),
('nemoto',2):([(263,96.7,289,278.7)],[(N['nemoto'],276,96.7,26,31.2,'#1b1a17',700)]),
('higuchi',2):([(263,96.7,289,216.3),(220.1,113.2,229.5,191.1)],[(N['higuchi'],276,96.7,26,31.2,'#1b1a17',700)]),
}
def div(t):
    s,cx,top,sz,p,col,w=t
    return f'<div style="left:{cx-sz}pt;width:{2*sz}pt;top:{top}pt;font-size:{sz}pt;line-height:{2*sz}pt;letter-spacing:{p-sz}pt;color:{col};font-weight:{w};writing-mode:vertical-rl">{s}</div>'
def hdiv(s,x,y,sz,col,w,ls=0,center=False):
    pos=f'left:0;width:{2*x}pt;text-align:center' if center else f'left:{x}pt'
    return f'<div style="{pos};top:{y}pt;font-size:{sz}pt;line-height:{sz}pt;color:{col};font-weight:{w};letter-spacing:{ls}pt">{s}</div>'
docs={k:fitz.open(S+f'pdf-{k}.pdf') for k in C}
G0='0 0 10pt rgba(255,175,80,.55)';D0='0 1.5pt 5pt rgba(0,0,0,.6)'
SH=dict(saicho=G0,yugaku=G0,shotoku=D0,kokudaya=D0,tokitori=D0,nemoto=D0,kumoi=D0,mutsu=D0,higuchi=D0,tanaka=D0)
def unshadow(d):
    import itertools
    p=d[0];n=0
    todo=[(x,p.xref) for x in p.get_contents()]+[(x[0],x[0]) for x in p.get_xobjects()]
    for x,r in todo:
        rs=d.xref_get_key(r,'Resources/ExtGState');o=rs[1]
        if rs[0]=='xref': o=d.xref_object(int(o.split()[0]),compressed=True)
        c=d.xref_stream(x).decode('latin1');c0=c
        for g,y in re.findall(r'/(\w+) (\d+) 0 R',o if rs[0]!='null' else ''):
            t=d.xref_object(int(y),compressed=True)
            if '/SMask<<' not in t: continue
            def f(m):
                X,Y,W,H=map(float,m.group(2).split());return m.group(1)+'0 0 0 0 re' if X>1150 and W<400 and Y<1100 else m.group(0)
            c=re.sub(r'(/%s gs\s+)([-\d.]+ [-\d.]+ [-\d.]+ [-\d.]+) re'%g,f,c)
        if c!=c0: d.update_stream(x,c.encode('latin1'));n+=1
    return n
jobs=[] # (id,page,erase,html)
for k,(e,t) in C.items():
    h="".join(map(div,t))
    if k in SH: h=h.replace('<div style="',f'<div style="text-shadow:{SH[k]};',1);print(k,'shadow',unshadow(docs[k]))
    if k=='manjiro': h+=hdiv("ジョン万次郎",216,276,27,'#f3ede0',700,2,True)
    jobs.append((k,1,e,h))
for (k,p),(e,t) in I.items(): jobs.append((k,p,e,"".join(map(div,t))))
for n,q in enumerate(docs['tanaka']):
    if '」' in q.get_text() and '完' in re.sub(r'\s','',q.get_text()) and '「到る処青山あり」' in re.sub(r'\s','',q.get_text()):
        r=[l["bbox"]+(s["size"],s["color"]) for b in q.get_text("dict")["blocks"] for l in b.get("lines",[]) for s in l["spans"][:1] if re.search(r'到る処|（「|完',"".join(x["text"] for x in l["spans"]))];print('tanaka 完',n+1,r)
def heads(k,old,new,col,sz):
    for n,q in enumerate(docs[k]):
        if n==0: continue
        for b in q.get_text("dict",clip=fitz.Rect(30,15,300,40))["blocks"]:
            for l in b.get("lines",[]):
                t="".join(x["text"] for x in l["spans"])
                if t.startswith(old):
                    x0,y0,x1,y1=l["bbox"]
                    nt=t.replace(old,new);jobs.append((k,n+1,[(x0,y0,x1,y1)],hdiv(nt,x0,y0-.2,sz,col,400,(x1-x0)/len(t)-sz)))
heads('satow','日出づる涯',N['satow'],'#888',6.75);heads('saicho','一隅を照らす',N['saicho'],'#8a7350',6.75)
ext=json.load(open('/tmp/rt/ext.json')) if os.path.exists('/tmp/rt/ext.json') else []
for k,p,e,t in ext: jobs.append((k,p,e,"".join(div(tuple(x)) for x in t)))
U={};
for j in jobs: U.setdefault(j[3],len(U))
html='<meta charset=utf-8><style>@page{size:432pt 600pt;margin:0}*{margin:0;padding:0}html,body{background:transparent}section{position:relative;width:432pt;height:600pt;overflow:hidden;break-after:page}section:last-child{break-after:auto}div{position:absolute;white-space:nowrap;font-family:"Noto Serif CJK JP"}</style>'+"".join(f'<section>{h}</section>' for h in U)
open('/tmp/rt/o.html','w').write(html)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome');g=b.new_page();g.goto('file:///tmp/rt/o.html');g.pdf(path='/tmp/rt/o.pdf',prefer_css_page_size=True,print_background=True);b.close()
O=fitz.open('/tmp/rt/o.pdf');print('overlay',len(O),len(U));assert len(O)==len(U)
SUB={}
os.makedirs('/tmp/rt/out',exist_ok=True)
for k in C:
    d=docs[k];n0=len(d);toc=d.get_toc();lk=sum(len(q.get_links()) for q in d)
    js=[j for j in jobs if j[0]==k]
    o=fitz.open()
    o.insert_pdf  # noqa
    for _,p,e,h in js:
        q=d[p-1]
        L0=q.get_links()
        for r in e: q.add_redact_annot(fitz.Rect(r)+(1,1,-1,-1),fill=False)
        q.apply_redactions(images=0,graphics=0,text=0)
        L1=[tuple(l['from']) for l in q.get_links()]
        for l in L0:
            if tuple(l['from']) not in L1: l.pop('xref',None);l.pop('id',None);q.insert_link(l);print('link戻し',k,p)
    idx=sorted({U[h] for *_,h in js});o.insert_pdf if 0 else None
    o=fitz.open('/tmp/rt/o.pdf');o.select(idx)
    for _,p,e,h in js: 
        q=d[p-1];q.show_pdf_page(fitz.Rect(0,0,432,600),o,idx.index(U[h]),overlay=True)
    m=d.metadata;m['title']=N[k];m['author']='廣居隆史';d.set_metadata(m)
    assert len(d)==n0 and d.get_toc()==toc and sum(len(q.get_links()) for q in d)==lk,k
    d.ez_save(f'/tmp/rt/out/pdf-{k}.pdf')
    print(k,N[k],len(js),os.path.getsize(S+f'pdf-{k}.pdf')//1024,os.path.getsize(f'/tmp/rt/out/pdf-{k}.pdf')//1024)
