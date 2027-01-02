import json,glob,sys
R='/home/user/vedanta-yojana-source/'
n,p=int(sys.argv[1]),int(sys.argv[2]); Ls=sys.argv[3].split(',') if len(sys.argv)>3 else ['en','ta','kn','hi','te']
J=json.load(open(glob.glob(R+f'content/library/margazhi-thingalil-tiruppavai/chapters/day-{n}-*.json')[0]))
for L in Ls:
    b=J['body'] if L=='en' else J['translations'][L]['body']
    print(f'[{L}] '+b.split('\n\n')[p]+'\n')
