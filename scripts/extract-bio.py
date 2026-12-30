import zipfile, re, html as H
z = zipfile.ZipFile('Biography_Dr_Isaiah_J_Uduji.docx')
xml = z.read('word/document.xml').decode('utf-8')
# paragraph boundaries -> newline; tabs/breaks -> space
xml = xml.replace('</w:p>', '\n')
xml = re.sub(r'<w:tab[^>]*/>', ' ', xml)
xml = re.sub(r'<w:br[^>]*/>', ' ', xml)
xml = re.sub(r'<w:cr[^>]*/>', '\n', xml)
text = re.sub(r'<[^>]+>', '', xml)
text = H.unescape(text)
paras = [re.sub(r'\s+', ' ', p).strip() for p in text.split('\n')]
paras = [p for p in paras if p]
for i, p in enumerate(paras):
    print(f'P{i}: {p!r}')
with open('bio-paragraphs.json', 'w', encoding='utf-8') as f:
    import json; json.dump(paras, f, ensure_ascii=False, indent=2)
# check for weird chars
bad = sorted(set(c for p in paras for c in p if ord(c) > 127))
print('non-ascii chars:', [(c, hex(ord(c))) for c in bad])
