import json,glob,re,subprocess,sys,importlib.util,difflib
R='/home/user/vedanta-yojana-source/'
spec=importlib.util.spec_from_file_location('s',sys.argv[1]); S=importlib.util.module_from_spec(spec); spec.loader.exec_module(S)
out=sys.argv[2]; days=[int(x) for x in sys.argv[3].split(',')]
for n in days:
    f=glob.glob(R+f'content/library/margazhi-thingalil-tiruppavai/chapters/day-{n}-*.json')[0]
    P=json.loads(subprocess.check_output(['git','-C',R,'show','HEAD:'+f[len(R):]]))['body'].split('\n\n')
    rel=f[len(R):]
    main=json.loads(subprocess.check_output(['git','-C',R,'show','origin/main:'+rel]))['body'].split('\n\n')
    dip=set()
    for op,i1,i2,j1,j2 in difflib.SequenceMatcher(None,main,P).get_opcodes():
        if op!='equal': dip.update(range(j1,j2))
    Q=list(P); touched=set(); edited=set()
    for ep,old,new in getattr(S,'EDITS',{}).get(n,[]):
        idx=[i for i,x in enumerate(Q) if old in x] if ep is None else [ep]
        assert len(idx)==1 and Q[idx[0]].count(old)==1,(n,old); Q[idx[0]]=Q[idx[0]].replace(old,new); edited.add(idx[0])
    for b,p,mode,anc,t in S.KEEP.get(n,[]):
        s=Q[p]
        if mode=='end': s=s+' **'+t+'**'
        elif mode=='replace':
            assert s.count(anc)==1,(n,b,anc); s=s.replace(anc,t)
        else:
            assert s.count(anc)==1,(n,b,anc)
            s=s.replace(anc, anc+' **'+t+'**') if mode=='after' else s.replace(anc,'**'+t+'** '+anc)
        Q[p]=s; touched.add(p)
    L=[f'# Day {n}: combined English for review\n',
       'Bold: additions from the Anbil book (internal note; the post names no source). '
       + ('Paragraphs marked [Dīpikai, not yet live] carry the held Dīpikai enrichment. ' if dip else '')
       + 'Unmarked paragraphs are as published.\n']
    for i,s in enumerate(Q):
        tag=(' [Dīpikai, not yet live]' if i in dip else '')+(' [wording corrected]' if i in edited else '')
        L.append(f'**P{i}**{tag}\n\n{s}\n')
    cuts=S.CUT.get(n,[])
    if cuts:
        L.append('---\n\nLeft out (restore any on request):\n')
        for b,r in cuts: L.append(f'- {b}: {r}')
    open(f'{out}/day{n:02d}-combined.md','w').write('\n'.join(L)+'\n')
    print(n,'paras',len(Q),'anbil',len(S.KEEP.get(n,[])),'dipikai paras',len(dip),'cuts',len(cuts))
