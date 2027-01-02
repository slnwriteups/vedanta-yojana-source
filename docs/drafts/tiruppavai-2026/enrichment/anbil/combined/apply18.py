"""Apply the combined Days 1-18 additions (English from spec_days01_18.py, ta/kn/hi/te from tr/dayNN.py)
to a chapter JSON. Usage: python3 -I apply18.py OUTDIR N[,N...]   (OUTDIR=content writes in place)
Every anchor must occur exactly once in its paragraph; paragraph counts must stay equal."""
import json,glob,sys,importlib.util,os
R='/home/user/vedanta-yojana-source/'; H=R+'docs/drafts/tiruppavai-2026/enrichment/anbil/combined/'
def load(p):
    s=importlib.util.spec_from_file_location('m',p); m=importlib.util.module_from_spec(s); s.loader.exec_module(m); return m
S=load(H+'spec_days01_18.py')
def op(ps,mode,P,anc,t,tag):
    s=ps[P]
    if mode=='end': s=s+' '+t
    else:
        assert s.count(anc)==1,(tag,P,mode,anc,s.count(anc))
        s={'after':lambda:s.replace(anc,anc+' '+t),'before':lambda:s.replace(anc,t+' '+anc),'replace':lambda:s.replace(anc,t)}[mode]()
    ps[P]=s
out=sys.argv[1]
for n in map(int,sys.argv[2].split(',')):
    f=glob.glob(R+f'content/library/margazhi-thingalil-tiruppavai/chapters/day-{n}-*.json')[0]; J=json.load(open(f))
    ps=J['body'].split('\n\n')
    for P,old,new in getattr(S,'EDITS',{}).get(n,[]):
        i=[k for k,x in enumerate(ps) if old in x][0] if P is None else P
        op(ps,'replace',i,old,new,('en-edit',n))
    for b,P,mode,anc,t in S.KEEP.get(n,[]):
        t=t.replace('**','')
        if mode=='replace': anc,t=anc,t
        op(ps,mode,P,anc,t,('en',n,b))
    J['body']='\n\n'.join(ps)
    M=load(H+f'tr/day{n:02d}.py'); A=M.ADDS; TE=getattr(M,'EDITS',{})
    for L in ['ta','kn','hi','te']:
        q=J['translations'][L]['body'].split('\n\n')
        for P,old,new in TE.get(L,[]): op(q,'replace',P,old,new,(L,'edit',n))
        for mode,P,anc,t in A[L]: op(q,mode,P,anc,t,(L,n))
        J['translations'][L]['body']='\n\n'.join(q)
    c={L:len(J['translations'][L]['body'].split('\n\n')) for L in ['ta','kn','hi','te']}; c['en']=len(ps)
    assert len(set(c.values()))==1,(n,c)
    dst=f if out=='content' else os.path.join(out,os.path.basename(f))
    open(dst,'w').write(json.dumps(J,ensure_ascii=False,indent=2)+'\n')
    print(n,'ok',c['en'],'paragraphs', {L:len(A[L]) for L in A})
