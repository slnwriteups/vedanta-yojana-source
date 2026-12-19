"""Apply a day's approved enrichment to its chapter JSON on the working branch.
Usage: python3 apply.py NN
English OPS from specs/dayNN.py; ta/kn/hi/te ADDS from translations/dayNN_adds.py.
Refuses to run if any anchor is missing or not unique, or if the English paragraph count
before the change differs from the base draft. Writes the JSON with 2-space indent, real UTF-8."""
import json,glob,runpy,sys,re
d=sys.argv[1]; n=int(d)
f=glob.glob(f'../../../../content/library/margazhi-thingalil-tiruppavai/chapters/day-{n}-*.json')
assert len(f)==1,f; f=f[0]
J=json.load(open(f))
def apply(body,ops,tag):
    ps=body.split('\n\n'); new={}
    for op in ops:
        k,P=op[0],op[1]
        if k=='end': ps[P]=ps[P]+' '+op[-1]
        elif k=='after':
            a,t=op[2],op[3]; assert ps[P].count(a)==1,(tag,P,a); ps[P]=ps[P].replace(a,a+' '+t,1)
        elif k=='replace':
            assert ps[P].count(op[2])==1,(tag,P,op[2]); ps[P]=ps[P].replace(op[2],op[3],1)
        elif k=='new': new.setdefault(P,[]).append(op[-1])
        else: raise ValueError(k)
    out=[]
    for i,p in enumerate(ps):
        out.append(p); out+=new.get(i,[])
    return '\n\n'.join(out)
base=open(f'base/day{d}.md').read()
nbase=len(re.findall(r'^\[P\d+\] ',base,re.M))
assert len(J['body'].split('\n\n'))==nbase,('english paragraph count differs from base',len(J['body'].split('\n\n')),nbase)
S=runpy.run_path(f'specs/day{d}.py'); A=runpy.run_path(f'translations/day{d}_adds.py')['ADDS']
J['body']=apply(J['body'],S['OPS'],'en')
for L in ['ta','kn','hi','te']:
    ops=[(k,P,anc,t) if k in('after','replace') else (k,P,t) for k,P,anc,t in A[L]]
    J['translations'][L]['body']=apply(J['translations'][L]['body'],ops,L)
counts={L:len(J['translations'][L]['body'].split('\n\n')) for L in ['ta','kn','hi','te']}
counts['en']=len(J['body'].split('\n\n'))
assert len(set(counts.values()))==1,counts
open(f,'w').write(json.dumps(J,ensure_ascii=False,indent=2)+'\n')
print(f,counts)
