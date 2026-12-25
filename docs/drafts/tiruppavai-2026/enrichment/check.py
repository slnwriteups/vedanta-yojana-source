"""Structural checks on a day's chapter after apply.py: parity, gloss echo, script leaks,
typography, stray Latin, and that every added passage is present verbatim."""
import json,glob,re,sys,runpy
n=int(sys.argv[1]); d=f'{n:02d}'
J=json.load(open(glob.glob(f'../../../../content/library/margazhi-thingalil-tiruppavai/chapters/day-{n}-*.json')[0]))
A=runpy.run_path(f'translations/day{d}_adds.py')['ADDS']
S=runpy.run_path(f'specs/day{d}.py')['OPS']
ok=True
def bad(*m):
    global ok; ok=False; print('  FAIL',*m)
en=J['body']; N=len(en.split('\n\n'))
for op in S:
    if op[-1] not in en: bad('en missing',op[-1][:40])
for L in ['ta','kn','hi','te']:
    t=J['translations'][L]['body']
    if len(t.split('\n\n'))!=N: bad(L,'paragraphs',len(t.split('\n\n')),N)
    for x in A[L]:
        if x[-1] not in t: bad(L,'missing',x[-1][:40])
    added=' '.join(x[-1] for x in A[L])
    if re.search(r'(\S+)\s*\(\s*\1\s*\)',added): bad(L,'gloss echo')
    if L=='kn' and re.search('[\u0C00-\u0C7F]',t): bad(L,'telugu letters')
    if L=='te' and re.search('[\u0C80-\u0CFF]',t): bad(L,'kannada letters')
    for m in re.finditer(r'[,;](?=[^\s"\'])',added): bad(L,'no space after',added[m.start()-8:m.end()+5])
    if re.search(r'\s[,.;:।]',added): bad(L,'space before punctuation')
    if re.search(r'\(\s|\s\)',added): bad(L,'space inside bracket')
    if re.search(r'[A-Za-z]',added): bad(L,'latin',re.findall(r'[A-Za-z]+',added)[:5])
    if L=='hi' and added.strip() and not re.search(r'[।?!]"?$',added.strip()): bad(L,'hindi sentence end')
    if any(q in added for q in '“”‘’'): bad(L,'curly quotes')
print(f'day {n}:','all checks passed' if ok else 'FAILURES', f'({N} paragraphs)')
