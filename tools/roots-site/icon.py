from playwright.sync_api import sync_playwright
from PIL import Image
def page(n,kind):
    # kind: full=四角い地, mac=角丸＋余白, small=1文字
    pad=.098 if kind.startswith('mac') else 0; s=n*(1-2*pad); r=s*.225 if pad else 0
    one=kind.endswith('small')
    bars=''.join(f'<i style="left:{x}%;width:{w}%"></i>' for x,w in [(4,7),(19,4),(31,8),(50,5),(64,9),(82,5),(93,6)])
    t=(f'<b style="font-size:{s*.8}px">廣</b>' if one else f'<b style="font-size:{s*.375}px;writing-mode:vertical-rl;letter-spacing:.02em">廣居</b><u style="width:{s*.05}px;height:{s*.05}px;right:{s*.13}px;bottom:{s*.13}px"></u>')
    return f'''<style>*{{margin:0}}body{{width:{n}px;height:{n}px;background:transparent}}div{{position:absolute;left:{n*pad}px;top:{n*pad}px;width:{s}px;height:{s}px;border-radius:{r}px;overflow:hidden;background:linear-gradient(#17301f,#24503b);display:grid;place-items:center}}
i{{position:absolute;top:0;bottom:0;background:#0d2016;opacity:{0 if one else .42}}}b{{position:relative;font-family:"Noto Serif CJK JP";font-weight:900;line-height:1;color:#f6f4ea}}
u{{position:absolute;background:#d4452b;width:0}}em{{position:absolute;inset:{s*.055}px;border:{s*.012}px solid #c9b985;border-radius:{max(r-s*.055,0)}px;opacity:{0 if one else .9}}}</style><div>{bars}{t}<em></em></div>'''
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    def shot(n,k,f):
        g=b.new_page(viewport={'width':n,'height':n}); g.set_content(page(n,k)); g.wait_for_timeout(200); g.screenshot(path=f,omit_background=True); g.close()
    shot(1024,'full','full.png'); shot(1024,'mac','mac.png'); shot(512,'full-small','small.png'); shot(1024,'mac-small','macs.png')
f=Image.open('full.png').convert('RGB'); s=Image.open('small.png').convert('RGB')
L=Image.LANCZOS
for n in (512,192,180): f.resize((n,n),L).save(f'icon-{n}.png')
s.resize((32,32),L).save('icon-32.png')
m=Image.open('mac.png'); ms=Image.open('macs.png')
import io,struct
def png(im,n):
    o=io.BytesIO(); im.resize((n,n),L).save(o,'PNG'); return o.getvalue()
ent=[(b'icp4',ms,16),(b'ic11',ms,32),(b'icp5',ms,32),(b'ic12',m,64),(b'ic07',m,128),(b'ic13',m,256),(b'ic08',m,256),(b'ic14',m,512),(b'ic09',m,512)]
body=b''.join(t+struct.pack('>I',len(d)+8)+d for t,i,n in ent for d in [png(i,n)])
icns=b'icns'+struct.pack('>I',len(body)+8)+body; open('roots.icns','wb').write(icns)
# カスタムアイコン（リソースフォーク 'icns' ID -16455）
data=struct.pack('>I',len(icns))+icns
mp=28+2+8+12
rmap=b'\0'*16+b'\0'*8+struct.pack('>HH',28,mp-0)+struct.pack('>H',0)+b'icns'+struct.pack('>HH',0,10)+struct.pack('>hH',-16455,0xFFFF)+b'\0'*8
hdr=struct.pack('>IIII',256,256+len(data),len(data),len(rmap))
rmap=hdr+rmap[16:]
rf=hdr+b'\0'*240+data+rmap
finder=b'\0'*8+struct.pack('>H',0x0400)+b'\0'*22
o1=26+24
ad=struct.pack('>II',0x00051607,0x00020000)+b'Mac OS X        '+struct.pack('>H',2)+struct.pack('>III',9,o1,32)+struct.pack('>III',2,o1+32,len(rf))+finder+rf
url='https://hiroitakashi.github.io/hiroi-roots/'
wl=f'<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">\n<plist version="1.0">\n<dict>\n\t<key>URL</key>\n\t<string>{url}</string>\n</dict>\n</plist>\n'.encode()
import zipfile
with zipfile.ZipFile('廣居家のルーツ.zip','w',zipfile.ZIP_DEFLATED) as z:
    for n,d in (('廣居家のルーツ.webloc',wl),('__MACOSX/._廣居家のルーツ.webloc',ad)):
        i=zipfile.ZipInfo(n,(2026,12,23,16,40,0)); i.create_system=3; i.external_attr=0o100644<<16; i.compress_type=zipfile.ZIP_DEFLATED; z.writestr(i,d)
open('ad.bin','wb').write(ad); open('rf.bin','wb').write(rf); open('t.webloc','wb').write(wl)
S=Image.new('RGB',(1100,420),'#8aa0b5')
S.paste(m.resize((380,380),L),(10,20),m.resize((380,380),L)); S.paste(f.resize((180,180),L),(410,30))
x=m.resize((128,128),L); S.paste(x,(620,30),x)
S.paste(Image.open('icon-32.png'),(780,40)); S.paste(Image.open('icon-32.png').resize((160,160),0),(840,30)); S.save('prev.png')
