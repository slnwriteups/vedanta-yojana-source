"""Build dayNN.md's draft section from base/dayNN.md and specs/dayNN.py.
Spec defines OPS: list of tuples
  ('after', P, anchor, text)   insert [[text]] after anchor sentence inside paragraph P
  ('end', P, text)             append [[text]] to end of paragraph P
  ('replace', P, old, new)     replace old with [[new]] inside P
  ('new', P, text)             new paragraph after P
and PLAN, LEDGER (markdown strings)."""
import re,sys,runpy
d=sys.argv[1]
base=open(f'base/day{d}.md').read()
title=base.split('\n')[0]
paras=dict((int(m.group(1)),m.group(2)) for m in re.finditer(r'\[P(\d+)\] (.*?)(?=\n\n\[P\d+\] |\n*\Z)',base,re.S))
S=runpy.run_path(f'specs/day{d}.py')
changed=set(); new={}
for op in S['OPS']:
    k,P=op[0],op[1]
    p=paras[P]
    if k=='after':
        a,t=op[2],op[3]; assert p.count(a)==1,(P,a); p=p.replace(a,a+' [['+t+']]')
    elif k=='end': p=p+' [['+op[2]+']]'
    elif k=='replace':
        assert p.count(op[2])==1,(P,op[2]); p=p.replace(op[2],'[['+op[3]+']]')
    elif k=='new': new.setdefault(P,[]).append(op[2]); continue
    paras[P]=p; changed.add(P)
out=[]
for P in sorted(paras):
    out.append(('▶ ' if P in changed else '')+f'[P{P}] '+paras[P])
    for t in new.get(P,[]): out.append(f'▶ [P{P}+] [['+t+']]')
draft='\n\n'.join(out)
doc=f"""{title}

Baseline: `base/day{d}.md` (claude/relaxed-allen-brczay @ ba2b48f). Markers: `[[…]]` added wording, `▶` changed or new paragraph.

## Incorporation plan

{S['PLAN'].strip()}

## Enriched English draft

{draft}

## Ledger

{S['LEDGER'].strip()}

## Notes for the owner

{S.get('NOTES','None.').strip()}
"""
open(f'day{d}.md','w').write(doc)
import subprocess
clean=subprocess.run(['python3','strip.py',f'day{d}.md'],capture_output=True,text=True).stdout
b=sum(len(x.split()) for x in re.findall(r'\[P\d+\] (.*?)(?=\n\n\[P\d+\] |\n*\Z)',base,re.S))
print(f'day{d}: words {b} -> {len(clean.split())}')
