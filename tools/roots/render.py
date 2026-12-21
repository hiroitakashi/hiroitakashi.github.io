import asyncio, json, subprocess, os, re, sys
from playwright.async_api import async_playwright
D=os.path.dirname(os.path.abspath(__file__))
HEAD='<div style="width:100%;font-size:6.5pt;color:#8a8a8a;font-family:\'Noto Sans CJK JP\';padding:0 15mm;display:flex;justify-content:space-between"><span>廣居家のルーツ ― 伊豆から米沢へ</span><span></span></div>'
FOOT='<div style="width:100%;text-align:center;font-size:8pt;color:#555;font-family:\'Noto Sans CJK JP\'"><span class="pageNumber"></span></div>'
async def render():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        cp=await b.new_page(viewport={'width':559,'height':794},device_scale_factor=2.4)
        await cp.goto('file://'+D+'/cover.html'); await cp.evaluate('document.fonts.ready'); await cp.wait_for_timeout(400)
        await cp.screenshot(path=D+'/cover.png',type='jpeg',quality=90,full_page=False) if False else await cp.screenshot(path=D+'/cover.jpg',type='jpeg',quality=90)
        open(D+'/cover2.html','w').write('<!doctype html><html><head><style>@page{size:148mm 210mm;margin:0}*{margin:0;padding:0}img{width:148mm;height:210mm;display:block}</style></head><body><img src="cover.jpg"></body></html>')
        await cp.goto('file://'+D+'/cover2.html'); await cp.wait_for_timeout(300)
        await cp.pdf(path=D+'/cover.pdf',width='148mm',height='210mm',print_background=True,prefer_css_page_size=True)
        pg=await b.new_page()
        await pg.goto('file://'+D+'/book.html'); await pg.evaluate('document.fonts.ready')
        await pg.wait_for_timeout(500)
        await pg.pdf(path=D+'/body.pdf',width='148mm',height='210mm',print_background=True,display_header_footer=True,
            header_template=HEAD,footer_template=FOOT,margin={'top':'17mm','bottom':'16mm','left':'15mm','right':'15mm'})
        await b.close()
def find_pages():
    toc=json.load(open(D+'/toc.json'))
    n=int(re.search(r'Pages:\s+(\d+)',subprocess.run(['pdfinfo',D+'/body.pdf'],capture_output=True,text=True).stdout).group(1))
    pn={}
    for i in range(1,n+1):
        t=subprocess.run(['pdftotext','-f',str(i),'-l',str(i),D+'/body.pdf','-'],capture_output=True,text=True).stdout
        for m in re.findall(r'@@(\w+)@@',t):
            pn.setdefault(m,i)
    json.dump(pn,open(D+'/pages.json','w'))
    return n,pn
for k in range(2):
    subprocess.run([sys.executable,D+'/build.py'],check=True)
    asyncio.run(render())
    n,pn=find_pages()
    print(n,pn)
