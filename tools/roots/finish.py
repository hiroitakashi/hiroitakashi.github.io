import json, os
from pypdf import PdfReader, PdfWriter
from pypdf.generic import NameObject
D=os.path.dirname(os.path.abspath(__file__))
toc=json.load(open(D+'/toc.json')); pn=json.load(open(D+'/pages.json'))
w=PdfWriter(); w.append(PdfReader(D+'/cover.pdf')); w.append(PdfReader(D+'/body.pdf'))
w.add_metadata({'/Title':'廣居家のルーツ ― 伊豆から米沢へ','/Author':'廣居隆史'})
w.add_outline_item('表紙',0); w.add_outline_item('目次',1)
for sid,no,t in toc:
    if sid in pn: w.add_outline_item((no+'　' if no else '')+t, pn[sid])  # body page n -> pdf index n (cover is 0)
w._root_object[NameObject('/PageLayout')]=NameObject('/SinglePage')
w.write(D+'/../../files/pdf-hiroiroots.pdf')
print('ok')
