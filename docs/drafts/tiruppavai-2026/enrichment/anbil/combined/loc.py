import json,glob,re,sys,importlib.util
R='/home/user/vedanta-yojana-source/'
spec=importlib.util.spec_from_file_location('s',R+'docs/drafts/tiruppavai-2026/enrichment/anbil/combined/spec_days01_18.py'); S=importlib.util.module_from_spec(spec); spec.loader.exec_module(S)
SP=re.compile(r'(?<=[.!?।])"?\s+(?=\S)')
def sents(p):
    out=[];last=0
    for m in re.finditer(r'[.!?।]"?(?=\s+\S)|[.!?।]"?$',p):
        out.append(p[last:m.end()].strip()); last=m.end()
    if p[last:].strip(): out.append(p[last:].strip())
    return out
W=int(sys.argv[2]) if len(sys.argv)>2 else 70
for n in map(int,sys.argv[1].split(',')):
    f=glob.glob(R+f'content/library/margazhi-thingalil-tiruppavai/chapters/day-{n}-*.json')[0]; J=json.load(open(f))
    B={'en':J['body'].split('\n\n')}; B.update({L:J['translations'][L]['body'].split('\n\n') for L in 'ta kn hi te'.split()})
    items=[(b,p,m,a) for b,p,m,a,t in S.KEEP.get(n,[]) if m!='end']+[('EDIT',p,'edit',o) for p,o,nw in getattr(S,'EDITS',{}).get(n,[]) if p is not None]
    for b,p,m,a in items:
        es=sents(B['en'][p]); k=[i for i,s in enumerate(es) if a.rstrip(';') in s or s in a]
        k=k[0] if k else None
        print(f'--- D{n} {b} P{p} {m} en sent {k}/{len(es)}: …{a[-50:]}')
        for L in 'ta kn hi te'.split():
            ts=sents(B[L][p]); s=ts[k] if k is not None and k<len(ts) else '?'
            print(f'  {L} {len(ts)}: …{s[-W:]}')
