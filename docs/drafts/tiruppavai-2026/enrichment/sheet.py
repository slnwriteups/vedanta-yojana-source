"""Write reviews/dayNN.md: the daily review sheet for the owner.
Reads specs/dayNN.py (English OPS, LEDGER), translations/dayNN_adds.py (ADDS) and
translations/dayNN_notes.py (DECISIONS, REVIEW, MATTERS, GLOSSARY)."""
import runpy,sys,os,re
d=sys.argv[1]; n=int(d)
S=runpy.run_path(f'specs/day{d}.py'); A=runpy.run_path(f'translations/day{d}_adds.py')['ADDS']
N=runpy.run_path(f'translations/day{d}_notes.py')
title=open(f'base/day{d}.md').read().split('\n')[0].lstrip('# ')
def where(op):
    k,P=op[0],op[1]
    return {'end':f'End of P{P}','after':f'P{P}, after "{op[2][:60]}"','new':f'New paragraph after P{P}','replace':f'P{P}, replacing text'}[k]
L=[f"# Review sheet: {title}","",
"Status: incorporated in the chapter file on the working branch `claude/happy-edison-hcr0zg`. Not merged, deployed or published.","",
"## Matters for your approval",""]+[f"{i}. {m}" for i,m in enumerate(N['MATTERS'],1)]+["",
"## Source references","",S['LEDGER'].strip(),"",
"## Additions in all five languages",""]
names=[('ta','Tamil'),('kn','Kannada'),('hi','Hindi'),('te','Telugu')]
for i,op in enumerate(S['OPS']):
    L+=[f"### {i+1}. {where(op)}","",f"**English:** {op[-1]}",""]
    for c,nm in names: L+=[f"**{nm}:** {A[c][i][-1]}",""]
L+=["## Translation decisions",""]+[f"- {x}" for x in N['DECISIONS']]+["",
"## Glossary",""]+[f"- {x}" for x in N['GLOSSARY']]+["",
"## Reviews","",
"- **Structural (automated):** paragraph parity with English, every addition present verbatim, no gloss echo, no Kannada/Telugu script leak, typography (comma/semicolon spacing, brackets, straight quotes, Hindi ।), no stray Latin; then the repository's `npm run test:content`, `npm run test:translations` and `npm run typecheck`.",
"- **Independent linguistic review:** a separate reviewer read each addition against the Dīpikai scan, the English, the glossary and the surrounding live paragraphs.",""]+[f"- {x}" for x in N['REVIEW']]+[""]
os.makedirs('reviews',exist_ok=True); open(f'reviews/day{d}.md','w').write('\n'.join(L)); print('reviews/day%s.md'%d)
