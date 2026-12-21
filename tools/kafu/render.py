import asyncio, json, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        pg = await b.new_page()
        await pg.goto('file://'+__import__('os').path.abspath('tools/kafu/book.html'))
        await pg.evaluate('document.fonts.ready')
        info = await pg.evaluate('window.__build()')
        json.dump(info, open('tools/kafu/info.json','w'), ensure_ascii=False)
        await pg.pdf(path='tools/kafu/raw.pdf', width='105mm', height='148mm', print_background=True, prefer_css_page_size=True)
        await b.close()
        print(info['n'], info['total'])
asyncio.run(main())
