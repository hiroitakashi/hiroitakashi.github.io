# raw.pdf にしおり・右綴じ・1ページ表示を付けて files/pdf-hiroikafu.pdf に。表紙jpgも作り直す。
import json, subprocess, os
from pypdf import PdfReader, PdfWriter
from pypdf.generic import NameObject, DictionaryObject
info = json.load(open('tools/kafu/info.json'))
w = PdfWriter(); w.append(PdfReader('tools/kafu/raw.pdf'))
w.add_metadata({'/Title': '令和版 廣居家譜考', '/Author': '廣居精一郎 原著／廣居隆史 編纂'})
w.add_outline_item('表紙', 0); w.add_outline_item('目次', 1)
par = None
for h in info['heads']:
    if h['lvl'] == 1: par = w.add_outline_item(h['text'], h['page'])
    else: w.add_outline_item(h['text'], h['page'], parent=par)
w._root_object[NameObject('/PageLayout')] = NameObject('/SinglePage')
vp = DictionaryObject(); vp[NameObject('/Direction')] = NameObject('/R2L')
w._root_object[NameObject('/ViewerPreferences')] = vp
w.write('files/pdf-hiroikafu.pdf')
subprocess.run('pdftoppm -f 1 -l 1 -jpeg -scale-to 600 -singlefile files/pdf-hiroikafu.pdf files/covers-hiroikafu', shell=True, check=True)
subprocess.run('pdftoppm -f 1 -l 1 -jpeg -jpegopt quality=84 -scale-to-y 1500 -scale-to-x -1 -singlefile files/pdf-hiroikafu.pdf files/cover-hd-hiroikafu', shell=True, check=True)
print('ok')
