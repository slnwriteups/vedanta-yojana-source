import json,glob,runpy,sys,re
n=int(sys.argv[1]); d=f'{n:02d}'
S=runpy.run_path(f'specs/day{d}.py')
print(S['LEDGER'])
for op in S['OPS']: print('EN',op[0],op[1],'|',op[2] if op[0] in('after','replace') else '','|',op[-1]); print()
J=json.load(open(glob.glob(f'../../../../content/library/margazhi-thingalil-tiruppavai/chapters/day-{n}-*.json')[0]))
Ps=sorted(set(op[1] for op in S['OPS']))
print('status',J['status'],J['publishAt'],'images',len(J.get('images') or []))
for L in ['ta','kn','hi','te']:
    ps=J['translations'][L]['body'].split('\n\n')
    print('=====',L)
    for i in Ps: print(f'[P{i}]',ps[i]);print()
