"""Copy tools/header.html and tools/footer.html into every page.
Edit the menu or footer in those two files, then run:  python3 tools/stamp.py
The links live in the pages themselves so search and AI crawlers see them without running scripts."""
import glob, os, re
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
parts = {name: open(f'tools/{name}.html').read().strip() for name in ('header', 'footer')}
for page in sorted(glob.glob('*.html')):
    html = open(page).read()
    for name, part in parts.items():
        block = f'<!-- {name} -->\n{part}\n<!-- /{name} -->'
        html, found = re.subn(rf'<!-- {name} -->.*?<!-- /{name} -->', lambda m: block, html, flags=re.S)
        if not found:
            tag = r'(<body[^>]*>\n)' if name == 'header' else r'(</main>\n)'
            html, found = re.subn(tag, lambda m: m.group(1) + block + '\n', html, count=1)
        if not found:
            raise SystemExit(f'{page}: nowhere to put the {name}')
    open(page, 'w').write(html)
print('stamped', len(glob.glob('*.html')), 'pages')
