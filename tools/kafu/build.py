# 令和版 廣居家譜考（files/pdf-hiroikafu.pdf, 文庫判縦書き）を組む。リポジトリの最上位で: python3 tools/kafu/build.py && python3 tools/kafu/render.py の後、しおり・右綴じは README の手順（CLAUDE.md）。原稿は tools/kafu/src.md（Claude Docs からの markdown 書き出し）。
import re, json, html, sys
src = open('tools/kafu/src.md', encoding='utf-8').read()
src = src.replace('隐', '隠').replace('継いて', '継いで')
SUFFIX = {'摂津守祐辻':'祐辻','平次祐光':'祐光','左衛門尉祐孝':'祐孝','宇佐美興栄':'興栄','宇佐美左衛門尉藤原祐茂':'祐茂'}
YOMI_FIX = {'道正':'みちまさ'}
RUBY_LOG = []
def _ruby(m):
    run, yomi = m.group(1), m.group(2)
    base = SUFFIX.get(run, run)
    pre = run[:len(run)-len(base)]
    yomi = YOMI_FIX.get(base, yomi)
    RUBY_LOG.append(base+'《'+yomi+'》')
    return pre + '\x03' + base + '\x04' + yomi + '\x05'
src = re.sub(r'([一-龥々〆ヶ]+)（([ぁ-ゖー・]+)）', _ruby, src)
lines = src.split('\n')

KD = '〇一二三四五六七八九'

def numfix(s):
    # digits: <=2 -> tate-chu-yoko, >=3 -> kanji digit by digit
    def rep(m):
        d = m.group(0)
        if len(d) <= 2:
            return '\x01' + d + '\x02'
        return ''.join(KD[int(c)] for c in d)
    return re.sub(r'[0-9]+', rep, s)

def tokens(text):
    """inline markdown -> list of html tokens (one per glyph)"""
    out = []
    parts = re.split(r'(\*\*.+?\*\*)', text)
    for p in parts:
        bold = p.startswith('**') and p.endswith('**') and len(p) > 4
        if bold:
            p = p[2:-2]
        p = numfix(p)
        i = 0
        while i < len(p):
            c = p[i]
            if c == '\x03':
                j = p.index('\x05', i)
                b_, y_ = p[i+1:j].split('\x04')
                t = '<ruby>' + html.escape(b_) + '<rt>' + y_ + '</rt></ruby>'
                i = j + 1
            elif c == '\x01':
                j = p.index('\x02', i)
                t = '<span class="tcy">' + p[i+1:j] + '</span>'
                i = j + 1
            else:
                t = html.escape(c)
                i += 1
            out.append('<b>' + t + '</b>' if bold else t)
    return out

blocks = []  # dicts: type, toks, cls, level
title = lines[0].lstrip('# ').strip()
i = 1
while i < len(lines):
    l = lines[i]
    s = l.strip()
    if not s:
        i += 1; continue
    if s.startswith('原著'):
        i += 1; continue
    if l.startswith('## '):
        blocks.append({'t': 'h2', 'text': s[3:].strip()}); i += 1; continue
    if l.startswith('### '):
        blocks.append({'t': 'h3', 'text': s[4:].strip()}); i += 1; continue
    if s.startswith('|'):
        rows = []
        while i < len(lines) and lines[i].strip().startswith('|'):
            cells = [c.strip() for c in lines[i].strip().strip('|').split('|')]
            if not re.match(r'^-+$', cells[0].replace(' ', '')) and cells[0] != '西暦':
                rows.append(cells)
            i += 1
        for r in rows:
            y, era, ev = r
            blocks.append({'t': 'p', 'cls': 'nen', 'toks': tokens(f'**{y}**　{era}　') + tokens(ev)})
        continue
    m = re.match(r'^(\s*)[-*] (.*)', l)
    if m:
        lvl = len(m.group(1)) // 2
        blocks.append({'t': 'p', 'cls': f'li l{lvl}', 'toks': ['・'] + tokens(m.group(2))})
        i += 1; continue
    if s.startswith('>'):
        txt = s.lstrip('>').strip()
        blocks.append({'t': 'p', 'cls': 'bq', 'toks': tokens(txt)})
        i += 1; continue
    cls = 'note' if s.startswith('〔編注〕') else ''
    blocks.append({'t': 'p', 'cls': cls, 'toks': tokens(s)})
    i += 1

def hv(t):  # heading html
    return ''.join(tokens(t))

for b in blocks:
    if b['t'] in ('h2', 'h3'):
        b['html'] = hv(b['text'])

data = json.dumps(blocks, ensure_ascii=False)

CSS = r'''
@page { size: 105mm 148mm; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { background: #fff; }
body { font-family: "Noto Serif CJK JP", serif; color: #1d1a16; }
.page { width: 105mm; height: 148mm; position: relative; overflow: hidden; page-break-after: always; background: #fdfbf6; }
.body { position: absolute; top: 13mm; bottom: 13mm; left: 9mm; right: 9mm;
        writing-mode: vertical-rl; font-size: 9.6pt; line-height: 1.78; text-align: justify;
        overflow: hidden; font-feature-settings: "vert" 1; }
.body p { text-indent: 1em; }
.body p.cont { text-indent: 0; }
.tcy { text-combine-upright: all; }
rt { font-size: 0.5em; }
b { font-weight: 700; }
.body h2 { font-size: 13pt; font-weight: 700; margin-left: 1.6em; padding-top: 2em; letter-spacing: .08em; color: #3b2a14; }
.body h3 { font-size: 10.6pt; font-weight: 700; margin-left: .5em; margin-right: 1.0em; padding-top: 1em; color: #5a3d1a; }
.body h3:first-child { margin-right: 0; }
.body p.bq { padding-top: 2em; text-indent: 0; font-size: 9pt; color: #3a3328; }
.body p.note { text-indent: 0; padding-top: 1em; font-size: 8.6pt; color: #6b5a40; }
.body p.li { text-indent: -1em; padding-top: 1em; }
.body p.li.l1 { padding-top: 2em; } .body p.li.l2 { padding-top: 3em; }
.body p.li.l3 { padding-top: 4em; } .body p.li.l4 { padding-top: 5em; } .body p.li.l5 { padding-top: 6em; }
.body p.nen { text-indent: -3.5em; padding-top: 3.5em; font-size: 9pt; }
.body p.li.cont, .body p.nen.cont { text-indent: 0; }
.folio { position: absolute; bottom: 6mm; font-family: 'Noto Serif CJK JP', serif; left: 0; right: 0; text-align: center; font-size: 7pt; color: #8a7350; letter-spacing: .1em; }
.hashira { position: absolute; top: 6mm; left: 9mm; writing-mode: horizontal-tb; font-size: 6.5pt; color: #9a8460; }
/* cover */
.cover { background: #2a2118; color: #efe4cc; }
.cover .frame { position: absolute; inset: 7mm; border: 0.6pt solid #b8975a; }
.cover .frame2 { position: absolute; inset: 8.4mm; border: 0.3pt solid #8c7040; }
.cover .vt { position: absolute; writing-mode: vertical-rl; }
.cover .t1 { right: 22mm; top: 20mm; font-size: 12pt; letter-spacing: .4em; color: #c9ab70; }
.cover .t2 { right: 38mm; top: 26mm; font-size: 30pt; font-weight: 700; letter-spacing: .25em; color: #f3e8cf; }
.cover .t3 { left: 24mm; bottom: 20mm; height: 50mm; text-align: justify; text-align-last: justify; font-size: 9pt; letter-spacing: .2em; line-height: 2.0; color: #d8c49a; }
.cover .seal { position: absolute; left: 14mm; top: 20mm; width: 13mm; height: 13mm; border: 1.2pt solid #b83a2a; color: #c9442f;
   font-size: 9pt; font-weight: 700; display: flex; align-items: center; justify-content: center; writing-mode: vertical-rl; line-height: 1.05; border-radius: 1.5mm; }
.toc .body h2 { padding-top: 1em; }
.toc .item { display: flex; align-items: center; font-size: 9.6pt; }
.toc .item .d { flex: 1; margin: .5em 0; position: relative; min-height: 1em; }
.toc .item .d::after { content: ""; position: absolute; top: 0; bottom: 0; left: 50%; border-left: 1pt dotted #a08658; }
.toc .item.sub { font-size: 8.6pt; padding-top: 1em; color: #4a3d2c; }
.toc .n { color: #7a5a2e; text-combine-upright: all; }
.tobira .body { display: flex; }
'''

HTML = '''<!doctype html><html lang="ja"><head><meta charset="utf-8"><style>''' + CSS + '''</style></head><body>
<div id="book"></div>
<script>
const BLOCKS = __DATA__;
const KD='〇一二三四五六七八九';
function kan(n){ // kanji number for folio
  const u=['','十','百'];
  if(n<10) return KD[n];
  let s=''; const h=Math.floor(n/100), t=Math.floor(n%100/10), o=n%10;
  if(h) s+=(h>1?KD[h]:'')+'百';
  if(t) s+=(t>1?KD[t]:'')+'十';
  if(o) s+=KD[o];
  return s;
}
const book=document.getElementById('book');
let pages=[]; let cur=null; let curChap='';
function newPage(cls){
  const pg=document.createElement('div'); pg.className='page'+(cls?' '+cls:'');
  const b=document.createElement('div'); b.className='body'; pg.appendChild(b);
  book.appendChild(pg); pages.push({el:pg, body:b, chap:curChap, folio:true});
  cur=pages[pages.length-1]; return cur;
}
function fits(){ const b=cur.body; return b.scrollWidth <= b.clientWidth+1; }
function placeP(bl){
  let toks=bl.toks, cont=false;
  while(toks.length){
    const p=document.createElement('p'); p.className=(bl.cls||'')+(cont?' cont':'');
    cur.body.appendChild(p);
    p.innerHTML=toks.join('');
    if(fits()){ return; }
    // binary search
    let lo=0, hi=toks.length;
    while(lo<hi){ const mid=Math.ceil((lo+hi)/2); p.innerHTML=toks.slice(0,mid).join(''); if(fits()) lo=mid; else hi=mid-1; }
    // avoid leaving a heading alone / avoid tiny head: prefer line break at good spot
    if(lo===0){ p.remove(); newPage(); continue; }
    // avoid kinsoku: don't start next page with punctuation
    while(lo>1 && /^(<b>)?[、。」）』，．・]/.test(toks[lo])) lo--;
    p.innerHTML=toks.slice(0,lo).join('');
    toks=toks.slice(lo); cont=true; newPage();
  }
}
// cover
(function(){
  const pg=document.createElement('div'); pg.className='page cover';
  pg.innerHTML='<div class="frame"></div><div class="frame2"></div>'+
   '<div class="vt t1">令和版</div><div class="vt t2">廣居家譜考</div>'+
   '<div class="seal">廣居<br>文庫</div>'+
   '<div class="vt t3">原著　廣居精一郎<br>編纂　廣居　隆史</div>';
  book.appendChild(pg); pages.push({el:pg, folio:false, cover:true});
})();
// toc placeholder page(s)
const tocPage=newPage('toc'); tocPage.folio=false;
// body
let heads=[];
let firstChap=true;
for(let k=0;k<BLOCKS.length;k++){
  const bl=BLOCKS[k];
  if(bl.t==='h2'){
    curChap=bl.text; newPage();
    const h=document.createElement('h2'); h.innerHTML=bl.html; cur.body.appendChild(h);
    heads.push({lvl:1, text:bl.text, html:bl.html, page:pages.length-1});
  } else if(bl.t==='h3'){
    const h=document.createElement('h3'); h.innerHTML=bl.html; cur.body.appendChild(h);
    // require heading + ~3 lines of next block
    const nx=BLOCKS[k+1]; let ok=fits();
    if(ok && nx && nx.toks){ const p=document.createElement('p'); p.className=nx.cls||''; p.innerHTML=nx.toks.slice(0,60).join(''); cur.body.appendChild(p); ok=fits(); p.remove(); }
    if(!ok){ h.remove(); newPage(); cur.body.appendChild(h); }
    heads.push({lvl:2, text:bl.text, html:bl.html, page:pages.length-1});
  } else placeP(bl);
}
// TOC (only chapters + sections), may overflow into extra pages -> build into toc pages inserted after
const tocBody=tocPage.body;
const h=document.createElement('h2'); h.textContent='目次'; tocBody.appendChild(h);
let tocPages=[tocPage];
function addToc(html){
  const d=document.createElement('div'); d.innerHTML=html; const it=d.firstChild;
  let tp=tocPages[tocPages.length-1]; tp.body.appendChild(it);
  if(tp.body.scrollWidth>tp.body.clientWidth+1){
    it.remove();
    const pg=document.createElement('div'); pg.className='page toc';
    const b=document.createElement('div'); b.className='body'; pg.appendChild(b);
    tp.el.after(pg); const np={el:pg, body:b, folio:false}; tocPages.push(np); b.appendChild(it);
  }
}
window.__heads=heads;
function doFolio(off){
  pages.forEach((p,idx)=>{
  if(p.folio){ const f=document.createElement('div'); f.className='folio'; f.textContent=String(idx+off); p.el.appendChild(f);
    if(p.chap && p.body.firstChild && p.body.firstChild.tagName!=='H2'){ const r=document.createElement('div'); r.className='hashira'; r.textContent=p.chap; p.el.appendChild(r);} }
  });
}
window.__tocdone=function(offset){
  heads.forEach(hd=>{
    const cls=hd.lvl===1?'item':'item sub';
    addToc('<div class="'+cls+'"><span>'+hd.html+'</span><span class="d"></span><span class="n">'+String(hd.page+offset)+'</span></div>');
  });
  return tocPages.length;
};
window.__build=function(){
  let n=window.__tocdone(0);
  if(n>1){ tocPages.slice(1).forEach(t=>t.el.remove()); tocPages=[tocPage]; while(tocBody.childNodes.length>1) tocBody.lastChild.remove(); n=window.__tocdone(n-1); }
  doFolio(n-1);
  return {n:n, heads:heads.map(h=>({lvl:h.lvl,text:h.text,page:h.page+n-1})), total:document.querySelectorAll('.page').length};
};
</script></body></html>'''.replace('__DATA__', data)
open('tools/kafu/book.html', 'w', encoding='utf-8').write(HTML)
print(len(blocks), 'blocks')

# ---- reader text JSON for the site ----
def kn(n):
    n = int(n)
    if n < 10: return KD[n]
    t, o = divmod(n, 10)
    return (KD[t] if t > 1 else '') + '十' + (KD[o] if o else '')
def jtext(s):
    s = s.replace('**', '')
    s = re.sub(r'\x03([^\x04]+)\x04([^\x05]+)\x05', lambda m: '｜' + m.group(1) + '《' + m.group(2) + '》', s)
    return re.sub(r'(?<![A-Za-z0-9])[0-9]+', lambda m: kn(m.group(0)) if len(m.group(0)) <= 2 else ''.join(KD[int(c)] for c in m.group(0)), s)
jb = []
i = 1
while i < len(lines):
    l = lines[i]; s = l.strip(); i += 1
    if not s or s.startswith('原著'): continue
    if l.startswith('## '):
        t = jtext(s[3:].strip())
        if '、' in t[:3]: a, b = t.split('、', 1); jb.append(['h', [a, b]])
        elif '　' in t: a, b = t.split('　', 1); jb.append(['h', [a, b]])
        else: jb.append(['h', [t]])
        continue
    if l.startswith('### '):
        jb.append(['g']); jb.append(['p', 1, '◇' + jtext(s[4:].strip())]); continue
    if s.startswith('|'):
        c = [x.strip() for x in s.strip('|').split('|')]
        if c[0] == '西暦' or set(c[0]) <= set('- '): continue
        jb.append(['p', 0, jtext(f'{c[0]}　{c[1]}　{c[2]}')]); continue
    m = re.match(r'^(\s*)[-*] (.*)', l)
    if m:
        jb.append(['p', len(m.group(1)) // 2, '・' + jtext(m.group(2))]); continue
    if s.startswith('>'):
        jb.append(['p', 2, jtext(s.lstrip('>').strip())]); continue
    jb.append(['p', 0 if s.startswith('〔編注〕') else 1, jtext(s)])
json.dump({'v': 1, 'title': '令和版 廣居家譜考', 'size': 9.6, 'blocks': jb}, open('files/text-hiroikafu.json', 'w'), ensure_ascii=False)
print(len(jb), 'json blocks')
