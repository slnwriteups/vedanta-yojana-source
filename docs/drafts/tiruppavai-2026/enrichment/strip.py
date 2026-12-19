import re,sys
t=open(sys.argv[1]).read()
m=re.search(r'## Enriched English draft\n(.*?)\n## ',t,re.S)
body=m.group(1).strip()
out=[]
for p in body.split('\n\n'):
    p=re.sub(r'^▶ ?','',p); p=re.sub(r'^\[P\d+\+?\] ','',p)
    p=p.replace('[[','').replace(']]','')
    out.append(p)
print('\n\n'.join(out))
