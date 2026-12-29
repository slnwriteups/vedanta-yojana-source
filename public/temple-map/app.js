{
const LG=window.DD_LANG,LK={en:'English',ta:'தமிழ்',kn:'ಕನ್ನಡ',hi:'हिन्दी',te:'తెలుగు'};
let lang='en';if(LG)try{const p=new URLSearchParams(location.search).get('lang'),v=localStorage.getItem('vy.preferences.language')||'null',w=JSON.parse(v),[m,z]=(localStorage.getItem('dd-lang')||'').split('|'),s=z==v?m:'';lang=[p,s,w].find(x=>typeof x=='string'&&Object.hasOwn(LK,x))||'en'}catch{}
const LT=lang!='en'?LG[lang]:null,tr=(s,v)=>{let o=LT&&Object.hasOwn(LT.s,s)?LT.s[s]:s;if(v)for(const k in v)o=o.replace('{'+k+'}',()=>v[k]);return o};
const pt=s=>LT&&!Object.hasOwn(LT.s,s)&&s.includes(' and ')?s.split(' and ').map(x=>tr(x)).join(' - '):tr(s),at=a=>{const m=LT&&a.match(/^(.*) (belt|side|route)$/);return m?tr('{x} '+m[2],{x:pt(m[1])}):pt(a)};
if(LT){document.documentElement.lang=lang;document.title=tr('108 Divya Desams')+' | Vedanta Yojana';const w=document.createTreeWalker(document.getElementById('app'),4);while(w.nextNode()){const n=w.currentNode,s=n.data.trim().replace(/^★ /,'');if(s)n.data=n.data.replace(s,()=>tr(s))}
for(const e of document.querySelectorAll('#app [aria-label],#app [placeholder]'))for(const k of['aria-label','placeholder'])if(e.hasAttribute(k))e.setAttribute(k,tr(e.getAttribute(k)))}
if(LG){const s=document.getElementById('lang');for(const [k,v] of Object.entries(LK)){const o=new Option(v,k);o.lang=k;s.add(o)}s.value=lang;s.hidden=false;s.onchange=()=>{const v=Object.keys(LK).find(k=>k==s.value)||'en';try{localStorage.setItem('dd-lang',v+'|'+(localStorage.getItem('vy.preferences.language')||'null'))}catch{}keep();location.search?location.search='':location.reload()}}
const GEO=window.DD_GEO;
const RAW=window.DD_TEMPLES;
const R={C:['Chola Nadu','2 and 3'],T:['Tondai Nadu','4'],N:['Nadu Nadu','1'],P:['Pandya Nadu','5'],M:['Malai Nadu','6'],V:['Vada Nadu','7'],B:['Beyond this world','7']};
const TR={c:['Chola Nadu, 7 days',{1:'Trichy',2:'Trichy to Kumbakonam',3:'Kumbakonam, west and north',4:'Kumbakonam, south and east',5:'Towards Mayiladuthurai',6:'Around Mayiladuthurai',7:'Thirunangur and Chidambaram'}],t:['Tondai Nadu and Nadu Nadu, 5 days',{1:'Chennai and the coast',2:'Kanchipuram, first day',3:'Kanchipuram, second day',4:'West of Chennai',5:'Nadu Nadu'}],p:['Pandya Nadu, 6 days',{1:'Trichy to Madurai',2:'Madurai',3:'Ramanathapuram side',4:'Madurai to Tirunelveli',5:'Nava Tirupati',6:'South of Tirunelveli'}],m:['Malai Nadu, 4 days',{1:'Thiruvananthapuram and south',2:'Around Chengannur',3:'Chengannur to Kochi',4:'Kochi and north'}]};
const TOWNS=[['Delhi',28.61,77.21,0],['Mumbai',19.08,72.88,0],['Kolkata',22.57,88.36,0],['Hyderabad',17.39,78.49,0],['Bengaluru',12.97,77.59,0],['Chennai',13.08,80.27,6],['Kathmandu',27.72,85.32,2],['Varanasi',25.32,82.97,2],['Lucknow',26.85,80.95,3],['Ahmedabad',23.02,72.57,2],['Haridwar',29.95,78.16,4],['Mysuru',12.30,76.64,4],['Coimbatore',11.02,76.96,4],['Madurai',9.925,78.12,8],['Trichy',10.79,78.70,8],['Kochi',9.97,76.28,6],['Tirunelveli',8.71,77.76,8],['Rameswaram',9.288,79.313,6],['Thanjavur',10.787,79.138,14],['Kumbakonam',10.960,79.384,26],['Mayiladuthurai',11.103,79.652,26],['Nagapattinam',10.765,79.843,20],['Chidambaram',11.399,79.691,18],['Cuddalore',11.748,79.771,14],['Kanchipuram',12.834,79.703,16],['Puducherry',11.934,79.83,8],['Kollam',8.893,76.614,10],['Thrissur',10.527,76.214,8],['Nagercoil',8.178,77.428,12],['Kottayam',9.592,76.522,12],['Sirkazhi',11.239,79.736,60],['Srivaikuntam',8.629,77.913,60]];
const X=l=>(l-60)*10,Y=l=>(46-180/Math.PI*Math.log(Math.tan(Math.PI/4+l*Math.PI/360)))*10;
const D=RAW.trim().split('\n').map(l=>{const [id,n,pl,r,la,lo,lord,th,day,ap,no,slug,alt,pic,gm,more,area,dist,tel]=l.split('|');return{tel:(tel||'').split(';').filter(Boolean).map(s=>{const i=s.lastIndexOf(':');return[s.slice(0,i),s.slice(i+1).split(', ')]}),area:area||'',dist:(dist||'').split(', ')[0],st:(dist||'').split(', ').slice(1).join(', '),more:(more||'').split(';').filter(Boolean).map(s=>{const[n,k,a,o]=s.split('>');return{n:tr(n),k,la:+a,lo:+o,x:X(+o),y:Y(+a)}}),la:+la,lo:+lo,alt,gm,pic:pic&&pic!='-'?pic:'',nopic:pic=='-',id,n,pl,r,lord,th,no:+no,page:'/divya-desams/'+slug+'/',trip:day?day[0]:'',day:day?+day[1]:0,ap:!!ap,x:la?X(+lo):null,y:la?Y(+la):null}});
for(const d of D)for(const s of d.more)s.d=d;
if(LT)for(const d of D){d.en=d.n+' '+d.lord+' '+d.th;const v=LT.n[d.id];if(v){d.n=v[0]||d.n;d.lord=v[1]||d.lord;d.th=v[2]||d.th}d.pl=d.dist?tr('{d} district, {s}',{d:pt(d.dist),s:tr(d.st)}):''}
const E=D.filter(d=>d.x!=null),ids=new Map(D.map(d=>[d.id,d])),by=Object.fromEntries(ids),$=s=>document.getElementById(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let seen=new Set;try{seen=new Set(JSON.parse(localStorage.getItem('dd-seen')||'[]'))}catch{}
let reg='',trip='',area='',st='',q='',sel=null,t=d3.zoomIdentity,W=0,H=0;
$('pn').setAttribute('d',GEO.near);$('pi').setAttribute('d',GEO.india);$('ps').setAttribute('d',GEO.states);$('pd').setAttribute('d',GEO.dist);
for(const p of document.querySelectorAll('#base path'))p.setAttribute('vector-effect','non-scaling-stroke');
const km=(a,b)=>{const f=Math.PI/180,s=Math.sin((b.la-a.la)*f/2)**2+Math.cos(a.la*f)*Math.cos(b.la*f)*Math.sin((b.lo-a.lo)*f/2)**2;return 12742*Math.asin(Math.sqrt(s))};
const kmt=k=>k<1?tr('under 1 km'):tr('{n} km',{n:k<10?+k.toFixed(1):Math.round(k)});
const near=(d,n)=>E.filter(o=>o!=d&&(o.x!=d.x||o.y!=d.y)).map(o=>({o,k:km(d,o)})).sort((a,b)=>a.k-b.k).slice(0,n);
const canon=d=>E.find(o=>o.x==d.x&&o.y==d.y),RD={};
for(const l of window.DD_ROADS.trim().split('\n')){const [a,b,k,m]=l.split('|');(RD[a]??=[]).push({o:by[b],k:+k,m:+m});(RD[b]??=[]).push({o:by[a],k:+k,m:+m})}
const roads=d=>(RD[canon(d).id]||[]).slice().sort((a,b)=>a.k-b.k);
const road=(a,b)=>a.x==b.x&&a.y==b.y?{k:0,m:0}:roads(a).find(n=>n.o==canon(b));
const DW={JuaUS7WBkewKKExr6:{k:2.4,m:3},Qu23vvLsasBssKqW8:{k:33.5,m:26},ADUR33CRCkgbnSa68:{k:492.2,m:405},eo26y6CsQXw2PN4o9:{k:745.4,m:572}};
const hm=m=>m<60?tr('{n} min',{n:Math.max(5,Math.round(m/5)*5)}):(m=Math.round(m/10)*10,tr('{n} h',{n:Math.floor(m/60)})+(m%60?' '+tr('{n} min',{n:m%60}):''));
const rt2=n=>kmt(n.k)+', '+hm(n.m)+'+';
const dir=(a,b)=>`https://www.google.com/maps/dir/?api=1&travelmode=driving&origin=${a.la},${a.lo}&destination=${b.la},${b.lo}`;
let join=true,links=[],lkey=null;
function tree(){const a=[...new Set(E.filter(match).map(canon))],key=a.map(d=>d.id).join();if(key==lkey)return links;lkey=key;links=[];
 const up=new Map(a.map(d=>[d,d])),root=d=>{while(up.get(d)!=d)d=up.get(d);return d},add=(l)=>{const x=root(l.a),y=root(l.b);if(x!=y){up.set(x,y);links.push(l)}},rs=[],st=[];
 for(const d of a)for(const n of RD[d.id]||[])if(up.has(n.o)&&d.id<n.o.id)rs.push({a:d,b:n.o,k:n.k,m:n.m});
 rs.sort((p,q)=>p.k-q.k).forEach(add);
 for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++)if(root(a[i])!=root(a[j]))st.push({a:a[i],b:a[j],k:km(a[i],a[j]),air:1});
 st.sort((p,q)=>p.k-q.k).forEach(add);return links}
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g,'').replace(/^sri|^shri/,'').replace(/thiru|tiru/g,'').replace(/zh/g,'l').replace(/([a-z])\1/g,'$1').replace(/h/g,'');
const match=d=>(!reg||d.r==reg)&&(!trip||d.trip==trip)&&(!area||d.area==area)&&(!st||d.st==st)&&(!q||(!norm(q)?q.normalize('NFC').split(/\s+/).every(w=>(d.n+' '+d.lord+' '+d.th+' '+at(d.area)+' '+d.pl+' '+d.more.map(s=>s.n).join(' ')).normalize('NFC').includes(w)):norm((d.en||d.n)+' '+d.page.split('/')[2]+' '+d.pl+' '+d.lord+' '+d.alt+' '+d.th+' '+d.area+' '+d.dist+' '+d.st+(d.area.startsWith('Mayavaram')?' Mayiladuthurai':'')+(d.id=='dwaraka'?' Bet Beyt Dakor Nathdwara Shrinathji Ranchodrai':'')).includes(norm(q))));
const AREA=Object.fromEntries(['C','T','N','P','M'].map(k=>{const a=E.filter(d=>d.r==k).map(d=>[d.x,d.y]),h=d3.polygonHull(a)||a;return[k,{h,x:d3.mean(a,p=>p[0]),y:d3.mean(a,p=>p[1])}]}));
const MIN=.8,svg=d3.select('#svg'),zoom=d3.zoom().scaleExtent([MIN,4000]).on('start',()=>{k0=t.k}).on('zoom',e=>{t=e.transform;draw()}).on('end',e=>{if(e.sourceEvent)settle(k0)});let k0=1;
svg.call(zoom).on('dblclick.zoom',null);
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
// Full screen lays the page out over the map: the sheet holds the filters ('browse') or the chosen temple ('detail').
let full=false,view='',home=null,goal=null;
function cover(){if(!full||!view)return[0,0];const m=$('map').getBoundingClientRect(),s=$('sheet').getBoundingClientRect();return s.width<m.width*.7?[s.right-m.left,0]:[0,m.bottom-s.top]}
function frame(a,max=1500,top=0,[L,B]=cover()){if(full)top=Math.max(top,56);const xs=a.map(d=>d.x),ys=a.map(d=>d.y),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
 const w=W-L,h=H-B,pad=Math.min(60,w*.12),py=Math.min(pad,h*.15),k=Math.max(MIN,Math.min(max,(w-2*pad)/(x1-x0||1e-6),(h-2*py-top)/(y1-y0||1e-6)));
 return d3.zoomIdentity.translate(L+w/2-k*(x0+x1)/2,(h+top)/2-k*(y0+y1)/2).scale(k)}
function move(z,anim=true){if(anim&&!calm){goal=z;svg.transition().duration(650).call(zoom.transform,z).on('end.goal interrupt.goal',()=>{if(goal==z)goal=null})}else{svg.interrupt();goal=null;svg.call(zoom.transform,z)}}
function fit(a,anim=true,max,top){if(!a.length||!W)return;const z=frame(a,max,top);home=a==E?z:null;move(z,anim)}
// The two abodes beyond this world float over the map, so they show only while it shows every temple.
const plain=()=>!(reg||st||area||trip||q);
const overview=()=>plain()&&W>0&&t.k<=frame(E,1500,0,[0,0]).k*1.02&&E.every(d=>{const x=t.applyX(d.x),y=t.applyY(d.y);return x>=0&&y>=0&&x<=W&&y<=H});
const atHome=z=>home&&plain()&&Math.abs(z.k/home.k-1)<.01&&Math.hypot(z.x-home.x,z.y-home.y)<2;
// Zooming all the way out by hand lands on the overview, wherever the map had been dragged.
function settle(k){if(plain()&&(t.k<k||t.k<=MIN)&&t.k<=frame(E).k*1.02&&!overview())fit(E)}
// A new size keeps the same place in the middle; the overview stays the overview.
function resize(w,h){const z=goal||t,stay=atHome(z),dx=(w-W)/2,dy=(h-H)/2;W=w;H=h;stay?fit(E,false):move(new d3.ZoomTransform(z.k,z.x+dx,z.y+dy),false)}
function draw(){
 $('sky').hidden=!overview();
 $('base').setAttribute('transform',`translate(${t.x},${t.y}) scale(${t.k})`);$('pd').style.display=t.k>4?'':'none';
 $('areas').innerHTML=Object.entries(AREA).filter(([k])=>!reg||reg==k).map(([k,a])=>{const w=Math.min(60,Math.max(10,t.k*1.6));return`<path d="M${a.h.map(p=>t.applyX(p[0]).toFixed(1)+' '+t.applyY(p[1]).toFixed(1)).join('L')}Z" style="fill:var(--${k});stroke:var(--${k});stroke-width:${w};stroke-linejoin:round;stroke-linecap:round;opacity:.17"/>`}).join('');
 const used=[],hit=b=>used.some(u=>b[0]<u[2]&&b[2]>u[0]&&b[1]<u[3]&&b[3]>u[1]);
 const pts=E.filter(d=>sel||match(d)).map(d=>({d,x:t.applyX(d.x),y:t.applyY(d.y)})).filter(p=>p.x>-40&&p.y>-40&&p.x<W+40&&p.y<H+40);
 const cl=[];for(const p of pts){const c=cl.find(c=>c.m[0].r==p.d.r&&Math.hypot(c.x-p.x,c.y-p.y)<25);if(c){c.m.push(p.d);const n=c.m.length;c.x+=(p.x-c.x)/n;c.y+=(p.y-c.y)/n}else cl.push({x:p.x,y:p.y,m:[p.d]})}
 for(const c of cl){c.r=c.m.length>1?Math.min(24,13+Math.sqrt(c.m.length)*1.8):8;c.ox=c.x;c.oy=c.y}
 if(cl.some(c=>c.m.length>1))for(let i=0;i<40;i++)for(let a=0;a<cl.length;a++)for(let b=a+1;b<cl.length;b++){const p=cl[a],s=cl[b],need=p.r+s.r+1;if(p.m[0].r==s.m[0].r)continue;let dx=s.x-p.x,dy=s.y-p.y,l=Math.hypot(dx,dy);if(l>=need)continue;if(l<.01){dx=1;dy=0;l=1}const k=(need-l)/2/l;p.x-=dx*k;p.y-=dy*k;s.x+=dx*k;s.y+=dy*k}
 for(const c of cl){used.push([c.x-c.r,c.y-c.r,c.x+c.r,c.y+c.r])}
 let lab='',o='';
 for(const c of cl){const one=c.m.length==1,rs=new Set(c.m.map(d=>d.r)),col=rs.size==1?`var(--${c.m[0].r})`:'var(--ink)',on=c.m.includes(sel);
  const name=one?c.m[0].n:c.m.length+' temples: '+c.m.slice(0,4).map(d=>d.n).join(', ')+(c.m.length>4?'…':'');
  o+=`<g class="pin" data-ids="${c.m.map(d=>d.id)}" transform="translate(${c.x.toFixed(1)},${c.y.toFixed(1)})"><title>${esc(name)}</title><circle r="${Math.max(18,c.r)}" fill="transparent"/>${on?`<circle r="${c.r+6}" style="fill:none;stroke:${col};stroke-width:3"/>`:''}<circle r="${c.r}" style="fill:${col};stroke:var(--halo);stroke-width:2"/>${one?(seen.has(c.m[0].id)?'<path d="M-4 0l3 3 5-6" style="fill:none;stroke:var(--halo);stroke-width:2.2"/>':''):`<text text-anchor="middle" dy=".35em" style="fill:var(--bg);font-weight:600;font-size:14px">${(n=>n>1?n:c.m.length)(new Set(c.m.map(d=>d.no)).size)}</text>`}</g>`;
  if(one&&(t.k>20||on)||(one&&trip)){const s=c.m[0].n.replace(/ \(.*/,''),w=s.length*7.6;for(const b of [[c.x+c.r+4,c.y-9,c.x+c.r+4+w,c.y+9,'start',c.x+c.r+4],[c.x-c.r-4-w,c.y-9,c.x-c.r-4,c.y+9,'end',c.x-c.r-4]])if(b[0]>2&&b[2]<W-2&&!hit(b)){used.push(b);lab+=`<text x="${b[5]}" y="${c.y+5}" text-anchor="${b[4]}" style="fill:var(--${c.m[0].r});stroke:var(--halo);stroke-width:4;paint-order:stroke;font-size:14px;font-weight:600">${esc(s)}</text>`;break}}}
 for(const s of E.flatMap(d=>d.more)){if(!(sel?s.d==sel:match(s.d)))continue;const x=t.applyX(s.x),y=t.applyY(s.y),b=[x-7,y-7,x+7,y+7];if(x<0||y<0||x>W||y>H||hit(b))continue;used.push(b);const n=s.n.replace(/ \(.*/,''),w=n.length*7.6;o+=`<g class="pin" data-ids="${s.d.id}"><title>${esc(s.n)}</title><circle cx="${x}" cy="${y}" r="18" fill="transparent"/><circle cx="${x}" cy="${y}" r="6" style="fill:var(--halo);stroke:var(--${s.d.r});stroke-width:3"/></g>`;if(sel||t.k>20)for(const c of [[x+11,y-9,x+11+w,y+9,'start',x+11],[x-11-w,y-9,x-11,y+9,'end',x-11],[x-w/2,y+10,x+w/2,y+28,'middle',x]])if(c[0]>2&&c[2]<W-2&&!hit(c)){used.push(c);lab+=`<text x="${c[5]}" y="${c[1]+14}" text-anchor="${c[4]}" style="fill:var(--${s.d.r});stroke:var(--halo);stroke-width:4;paint-order:stroke;font-size:14px;font-weight:600">${esc(n)}</text>`;break}}
 let ph='';if(sel?.pic&&sel.x!=null){const x=t.applyX(sel.x),y=t.applyY(sel.y),R0=Math.min(56,H*.13),cy=y-R0-20;
  ph=`<g class="pin" data-ids="${sel.id}"><path d="M${x-9} ${cy+R0-3}L${x} ${y-10}L${x+9} ${cy+R0-3}Z" style="fill:var(--bg)"/><circle cx="${x}" cy="${cy}" r="${R0+4}" style="fill:var(--bg);stroke:var(--${sel.r});stroke-width:3"/><clipPath id="pc"><circle cx="${x}" cy="${cy}" r="${R0}"/></clipPath><image href="${esc(sel.pic)}" x="${x-R0}" y="${cy-R0}" width="${2*R0}" height="${2*R0}" preserveAspectRatio="xMidYMid slice" clip-path="url(#pc)"/></g>`}
 $('pins').innerHTML=o+lab+ph;
 let names='';if(t.k>=5&&t.k<=26&&!sel)for(const [k,a] of Object.entries(AREA)){const M=E.filter(d=>d.r==k&&match(d));if(!M.length)continue;const s=tr(R[k][0]),w=s.length*10,[l,h]=d3.extent(M,d=>t.applyX(d.x)),x0=(l+h)/2,y0=t.applyY(d3.mean(M,d=>d.y));for(const [x,dy] of [[x0,0],[x0,34],[x0,-34],[l-26-w/2,0],[h+26+w/2,0],[l-26-w/2,-24],[l-26-w/2,24],[h+26+w/2,24],[x0,56],[x0,-56]]){const y=y0+dy,b=[x-w/2,y-12,x+w/2,y+12];if(b[0]>4&&b[2]<W-4&&b[1]>4&&b[3]<H-4&&!hit(b)){used.push(b);names+=`<text x="${x}" y="${y+6}" text-anchor="middle" style="fill:var(--${k});stroke:var(--halo);stroke-width:5;paint-order:stroke;font:700 18px 'Baloo Thambi 2',Mukta,sans-serif">${s}</text>`;break}}}
 if(t.k>26&&t.k<=160&&!sel){const G=d3.group(E.filter(match),d=>d.area);for(const [s0,a] of G){const s=at(s0),w=s.length*7.6,x=t.applyX(d3.mean(a,d=>d.x)),y0=t.applyY(d3.mean(a,d=>d.y));for(const dy of [-30,30,-48,48,-66,66,-84,84]){const y=y0+dy,b=[x-w/2,y-10,x+w/2,y+10];if(b[0]>4&&b[2]<W-60&&b[1]>4&&b[3]<H-4&&!hit(b)){used.push(b);names+=`<text x="${x}" y="${y+5}" text-anchor="middle" style="fill:var(--${a[0].r});stroke:var(--halo);stroke-width:5;paint-order:stroke;font:700 15px 'Baloo Thambi 2',Mukta,sans-serif">${esc(s)}</text>`;break}}}}
 $('pins').innerHTML+=names;
 $('towns').innerHTML=TOWNS.filter(a=>t.k>=a[3]).map(a=>{const x=t.applyX(X(a[2])),y=t.applyY(Y(a[1])),n=tr(a[0]),w=n.length*7,b=[x-w/2,y+2,x+w/2,y+19];if(x<0||y<0||x>W||y>H||hit(b))return'';used.push(b);return`<circle cx="${x}" cy="${y}" r="2" style="fill:var(--maplab)"/><text x="${x}" y="${y+15}" text-anchor="middle" style="fill:var(--maplab);stroke:var(--halo);stroke-width:3;paint-order:stroke;font-size:13px">${n}</text>`}).join('');
 let rt=trip?`<path d="M${E.filter(d=>d.trip==trip).sort((a,b)=>a.day-b.day).map(d=>t.applyX(d.x).toFixed(1)+' '+t.applyY(d.y).toFixed(1)).join('L')}" style="fill:none;stroke:var(--${{c:'C',t:'T',p:'P',m:'M'}[trip]||'C'});stroke-width:3;stroke-dasharray:3 6"/>`:'';
 const seg=(l,st,force)=>{const x1=t.applyX(l.a.x),y1=t.applyY(l.a.y),x2=t.applyX(l.b.x),y2=t.applyY(l.b.y);if(Math.max(x1,x2)<0||Math.max(y1,y2)<0||Math.min(x1,x2)>W||Math.min(y1,y2)>H)return;rt+=`<path d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}" style="fill:none;${st}"/>`;
  const x=(x1+x2)/2,y=(y1+y2)/2,s=kmt(l.k),w=s.length*7+8,b=[x-w/2,y-10,x+w/2,y+10];if(!l.air&&l.k>.05&&(force||Math.hypot(x2-x1,y2-y1)>w+44)&&b[0]>0&&b[2]<W&&b[1]>0&&b[3]<H&&!hit(b)){used.push(b);tags+=`<rect x="${b[0]}" y="${b[1]}" width="${w}" height="20" rx="10" style="fill:var(--bg)"/><text x="${x}" y="${y+5}" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:600">${s}</text>`}};
 let tags='';if(join&&!trip)for(const l of tree())seg(l,l.air?'stroke:var(--ink);stroke-width:1.2;stroke-dasharray:2 6;opacity:.55':l.a.r==l.b.r?`stroke:var(--${l.a.r});stroke-width:2.4;opacity:.75`:'stroke:var(--ink);stroke-width:1.6;opacity:.4');
 if(join&&sel?.x!=null)for(const n of roads(sel).slice(0,5))if(n.k<=80)seg({a:sel,b:n.o,k:n.k},`stroke:var(--${sel.r});stroke-width:3.5`);
 $('route').innerHTML=rt+tags;
}
function menus(){
 const cnt=(L,f)=>new Set(L.filter(f).map(d=>d.no)).size,S=E.filter(d=>d.r!='B'&&(!st||d.st==st)),G=S.filter(d=>!reg||d.r==reg);
 $('regs').hidden=!st;$('regt').textContent=tr('Where to go in {x}',{x:tr(st.replace(/^.*, /,''))});
 $('chips').innerHTML=st?Object.keys(R).filter(k=>S.some(d=>d.r==k)).map(k=>`<button data-r="${k}" aria-pressed="${reg==k}" style="--c:var(--${k})"><i class="d" style="background:var(--${k})"></i>${tr(R[k][0])} (${cnt(S,d=>d.r==k)})</button>`).join(''):'';
 const done=new Set();$('areat').textContent=reg||st?tr('Area in {x}',{x:tr(reg?R[reg][0]:st.replace(/^.*, /,''))}):tr('Area');
 $('area').innerHTML=`<option value="">${tr('All areas')}</option>`+Object.keys(R).map(k=>{const o=[...new Set(G.filter(d=>d.r==k).map(d=>d.area))].filter(a=>!done.has(a)&&done.add(a)).map(a=>`<option value="${esc(a)}">${esc(at(a))} (${cnt(G,d=>d.area==a)})</option>`).join('');return o&&`<optgroup label="${tr(R[k][0])}">${o}</optgroup>`}).join('');
 $('area').value=area}
function list(){
 const a=D.filter(match),groups=trip?Object.entries(TR[trip][1]).map(([k,v])=>[tr('Day {n}: {x}',{n:k,x:tr(v)}),a.filter(d=>d.day==k),'']):Object.keys(R).map(k=>[tr(R[k][0]),a.filter(d=>d.r==k),k]);
 const item=d=>`<button class="r" style="--c:var(--${d.r})" data-id="${d.id}"><b>${esc(d.n)}<span>${esc(d.dist?tr('{d} district, {s}',{d:pt(d.dist),s:tr(d.st)}):d.pl)}</span></b>${seen.has(d.id)?`<em>${tr('Visited')}</em>`:''}</button>`;
 let last=null;$('list').innerHTML=groups.filter(g=>g[1].length).map(g=>{let s='',k=0,m=0;
  if(trip&&!q){if(last){const n=road(last,g[1][0]);if(n&&n.k){s+=`<p class="leg">${tr('Drive to the first temple: {x}',{x:rt2(n)})}</p>`}}g[1].forEach((d,i)=>{if(i){const n=road(g[1][i-1],d);if(n){k+=n.k;m+=n.m;s+=`<p class="leg">${n.k?rt2(n):tr('In the same temple')}</p>`}}s+=item(d)});last=g[1].at(-1)}else{const as=[...new Set(g[1].map(d=>d.area))];s=as.map(a=>(a?`<h4 class="ar">${esc(at(a))}</h4>`:'')+g[1].filter(d=>d.area==a).map(item).join('')).join('')}
  return`<h3 class="g"${g[2]?` style="--c:var(--${g[2]})"`:''}>${g[2]?`<i class="d" style="background:var(--${g[2]})"></i>`:''}${g[0]} <small>${tr(g[1].length>1?'{n} temples':'{n} temple',{n:trip?g[1].length:new Set(g[1].map(d=>d.no)).size})}${k?', '+tr('{x} between them',{x:rt2({k,m})}):''}</small></h3>`+s}).join('')||`<p>${tr('No temple matches. Try a shorter spelling, or choose All states.')}</p>`;
 $('tnote').hidden=!trip;$('tnote').textContent=tr('Temples are in the shortest driving order for each day. Times are minimums on a clear road. Allow extra for traffic, stops and darshan, and check temple hours.');
 menus();
 for(const b of $('state').children)b.setAttribute('aria-pressed',b.dataset.s==st);
 $('vc').textContent=seen.size?tr(', {n} visited',{n:new Set([...seen].map(i=>ids.get(i)?.no).filter(Boolean)).size}):'';
}
async function picture(d){
 if(d.nopic||d.asked||d.page[0]!='/')return;d.asked=true;
 if(!d.pic)try{const x=await fetch(d.page);if(!x.ok)throw 0;const m=new DOMParser().parseFromString(await x.text(),'text/html').querySelector('meta[property="og:image"]')?.content;
  if(m){const u=new URL(m,location.href).pathname;if(u.startsWith('/images/'))d.pic=u}}catch{d.asked=false}
 if(d.pic&&sel==d){photo(d);draw()}}
function photo(d){const f=$('photo');if(!f||!d.pic)return;const im=new Image;im.alt=d.lord+', '+d.n;im.onerror=()=>{f.hidden=true;d.pic='';d.nopic=true;draw()};im.src=d.pic;f.replaceChildren(im);f.hidden=false}
function show(d,go=true){sel=d;view='detail';const e=$('detail');
 const same=d.x==null?[]:E.filter(o=>o!=d&&o.x==d.x&&o.y==d.y);
 e.innerHTML=`<button id="back">${tr('← All temples')}</button><h2>${esc(d.n)}</h2><p style="margin:2px 0;color:var(--mute)">${tr('Divya Desam {n}',{n:d.no})}${d.pl?', '+esc(d.pl):''}</p><figure id="photo" hidden></figure><div class="act"><a class="b go" id="page" href="${d.page}">${tr("Read this kshetram's page")}</a>${d.x!=null?`<a class="b" target="_blank" rel="noopener" href="${esc(d.gm)}">${tr('Open in Google Maps')}</a>`:''}<button id="mark" aria-pressed="${seen.has(d.id)}">${seen.has(d.id)?tr('Visited ✓'):tr('Mark as visited')}</button></div><dl><dt>${tr('Perumal')}</dt><dd>${esc(d.lord)}</dd><dt>${tr('Thayar')}</dt><dd>${esc(d.th)}</dd>${d.area?`<dt>${tr('Area')}</dt><dd>${esc(at(d.area))}</dd><dt>${tr('District')}</dt><dd>${esc(pt(d.dist))}</dd><dt>${tr('State')}</dt><dd>${esc(tr(d.st))}</dd>`:''}<dt>${tr('Region')}</dt><dd><i class="d" style="background:var(--${d.r})"></i> ${tr(R[d.r][0])}</dd><dt>${tr('Talk')}</dt><dd>${tr('Session {n}',{n:d.r=='C'?(d.day<4||['uppili','nachiyar','cherai','nathan'].includes(d.id)?2:3):R[d.r][1]})}</dd>${d.trip?`<dt>${tr('Yatra')}</dt><dd>${tr('{x}, day {n}',{x:tr(TR[d.trip][0]).split(',')[0],n:d.day})}</dd>`:''}${d.ap?'<dt>Position</dt><dd>Approximate, within about 1 km</dd>':''}</dl>${d.x==null?`<p>${tr('No road leads here. Elders say: visit what you can of the 106, and He Himself will take you to the last.')}</p>`:''}${d.x!=null?`<h3 class="g">${tr('Contact information')}</h3>`+(d.tel.length?`<p class="note dis"><b>${tr('Please note:')}</b> ${tr('These numbers come from public sources and we have not called them. Please check and confirm before travelling.')}</p>`+d.tel.map(([n,p])=>`<div class="ph"><b>${esc(tr(n))}</b>${p.map(q=>`<a href="tel:${q.replace(/\D/g,'').replace(/^0?(\d{10})$/,'+91$1')}">${esc(q)}</a>`).join('')}</div>`).join(''):`<p class="note">${tr('No number found yet for this kshetram.')}</p>`):''}${same.length?`<h3 class="g">${tr('In the same temple')}</h3>`+same.map(o=>`<button class="r" data-id="${o.id}"><b>${esc(o.n)}</b></button>`).join(''):''}${d.more.length?`<h3 class="g">${tr(d.id=='dwaraka'?'The five Dwarakas':'Other shrines of this kshetram')}</h3>`+(d.id=='dwaraka'?[{n:d.n,self:1},...d.more]:d.more).map(s=>`<div class="rr"><button class="r" data-shrine="${s.self?-1:d.more.indexOf(s)}"><b>${esc(s.n)}${s.k&&DW[s.k]?`<span>${tr('{x} from Dwaraka',{x:rt2(DW[s.k])})}</span>`:''}</b></button><a target="_blank" rel="noopener" href="${s.self?esc(d.gm):'https://maps.app.goo.gl/'+esc(s.k)}">Google Maps</a></div>`).join(''):''}${d.x!=null?`<h3 class="g">${tr('Nearest by road')}</h3>`+(roads(d).filter(n=>n.k<=150).length?`<p class="note" style="margin:0 0 6px">${tr('Times are minimums on a clear road, so allow extra. Tap a distance for live directions.')}</p>`+roads(d).filter(n=>n.k<=150).slice(0,8).map(n=>`<div class="rr"><button class="r" data-id="${n.o.id}"><b><i class="d" style="background:var(--${n.o.r})"></i> ${esc(n.o.n)}<span>${esc(at(n.o.area))}</span></b></button><a target="_blank" rel="noopener" href="${dir(d,n.o)}"><span>${d.ap||n.o.ap?tr('about '):''}${kmt(n.k)}<br>${hm(n.m)}+</span></a></div>`).join(''):`<p>${tr('No other Divya Desam is within easy driving distance.')}</p>`):''}`;
 if(d.x==null)$('mark').remove();photo(d);picture(d);sync();$('panel').scrollTop=0;setHash(d.id);
 if(go&&d.x!=null){const a=[...near(d,4).filter(n=>n.k<=40).map(n=>n.o),...d.more];a.length?fit([d,...a],true,700,Math.min(110,H*.28)):fit([d],true,25)}else{draw();reveal(d)}}
function setHash(h){try{history.replaceState(null,'',h?'#'+h:location.pathname+location.search)}catch{}}
function close(){sel=null;view='browse';setHash('');sync();list();draw()}
// What is on screen for this mode, sheet and temple.
function sync(){const on=full?view:sel?'detail':'browse';
 $('app').classList.toggle('full',full);$('app').classList.toggle('open',full&&!!view);
 $('panel').hidden=!on;$('browse').hidden=on!='browse';$('detail').hidden=on!='detail';$('bar').hidden=!full;
 $('tsel').hidden=!sel;$('tsel').firstChild.textContent=sel?sel.n:'';$('tsel').setAttribute('aria-expanded',on=='detail');$('tbro').setAttribute('aria-expanded',on=='browse');
 $('fst').hidden=!full;$('fs').setAttribute('aria-label',tr(full?'Exit full screen':'Full screen'));$('fsi').setAttribute('d',full?'M6 6l12 12M18 6L6 18':'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5')}
// A temple tapped on the map must not end up under its own details.
function reveal(d){if(!full||!view||d.x==null)return;const [L,B]=cover(),x=t.applyX(d.x),y=t.applyY(d.y),top=Math.min(150,(H-B)*.6),dx=x<L+40?L+40-x:x>W-40?W-40-x:0,dy=y<top?top-y:y>H-B-30?H-B-30-y:0;if(dx||dy)move(new d3.ZoomTransform(t.k,t.x+dx,t.y+dy))}
function sheet(v){const stay=atHome(goal||t);view=v;sync();if(stay)fit(E);else if(v=='detail')reveal(sel)}
let kept=0;
function screen(on){if(on==full)return;const p=$('panel');if(on)kept=p.scrollTop;full=on;view='';
 const l=$('lang');on?$('langf').append(l):document.querySelector('header').append(l);$('langf').hidden=!on||l.hidden;
 sync();if(!on)p.scrollTop=kept;$('fs').focus({preventScroll:true});tell()}
// The app hides its own bars while the map is full screen, and sends its Back button here.
function tell(){try{window.ReactNativeWebView?.postMessage(JSON.stringify({type:'temple-map',full}))}catch{}}
function back(){if(!full)return false;if(view){sheet('');$(sel?'tsel':'tbro').focus({preventScroll:true})}else screen(false);return true}
window.DD_MAP={back};
document.addEventListener('click',e=>{const b=e.target.closest('[data-id]'),p=e.target.closest('.pin');
 const z=e.target.closest('[data-shrine]');if(z&&sel){const o=sel.more[+z.dataset.shrine];o?km(sel,o)<60?fit([sel,o],true,900):fit([o],true,40):fit([sel],true,60);$('panel').scrollTop=0}
 else if(b)show(ids.get(b.dataset.id));
 else if(p){const a=p.dataset.ids.split(',').map(i=>ids.get(i));if(a.length==1)show(a[0],false);else{const spread=Math.max(...a.map(d=>Math.hypot(d.x-a[0].x,d.y-a[0].y)));spread<1e-3||t.k>=1500?show(a[0],false):fit(a,true,3500)}}
 else if(e.target.id=='back')close();
 else if(e.target.id=='mark'){seen.has(sel.id)?seen.delete(sel.id):seen.add(sel.id);try{localStorage.setItem('dd-seen',JSON.stringify([...seen]))}catch{}list();show(sel,false)}
});
const refit=()=>fit(E.filter(match));
$('chips').onclick=e=>{const b=e.target.closest('button');if(b){reg=reg==b.dataset.r?'':b.dataset.r;area=trip=$('trip').value='';list();refit();$('chips').querySelector(`[data-r="${b.dataset.r}"]`)?.focus({preventScroll:true})}};
$('trip').innerHTML=`<option value="">${tr('None, show every temple')}</option>`+Object.entries(TR).map(([k,v])=>`<option value="${k}">${tr(v[0])}</option>`).join('');
$('trip').onchange=e=>{trip=Object.keys(TR).find(k=>k==e.target.value)||'';reg='';area='';st='';list();refit()};
$('join').onchange=e=>{join=e.target.checked;draw()};
$('area').onchange=e=>{area=e.target.value;trip=$('trip').value='';list();refit()};
{const n=s=>new Set(E.filter(d=>d.st==s).map(d=>d.no)).size;
$('state').innerHTML=`<button data-s="">${tr('All states')}</button>`+[...new Set(E.map(d=>d.st).filter(Boolean))].sort((a,b)=>n(b)-n(a)).map(s=>`<button data-s="${esc(s)}">${esc(tr(s.replace(/^.*, /,'')))} (${n(s)})</button>`).join('')}
$('state').onclick=e=>{const b=e.target.closest('button');if(b){st=b.dataset.s;reg=area=trip=$('trip').value='';list();refit()}};
$('q').oninput=e=>{q=e.target.value.trim();list();refit()};
$('zin').onclick=()=>svg.transition().duration(200).call(zoom.scaleBy,2);$('zout').onclick=()=>{const k=t.k;svg.transition().duration(200).call(zoom.scaleBy,.5).on('end.out',()=>settle(k))};
$('fs').onclick=()=>screen(!full);$('tbro').onclick=()=>sheet(view=='browse'?'':'browse');$('tsel').onclick=()=>sheet(view=='detail'?'':'detail');
addEventListener('keydown',e=>{if(e.key=='Escape'&&!(e.target==$('q')&&q)&&back())e.preventDefault()});
// Only a clean tap on bare map opens full screen: one finger, no drag, no zoom, and not the tap that puts the keyboard away.
{let tap=null,down=new Set;const v=$('svg');
v.addEventListener('pointerdown',e=>{down.add(e.pointerId);const typing=document.activeElement==$('q');if(typing)$('q').blur();tap=down.size==1&&!typing?{x:e.clientX,y:e.clientY,z:t,at:e.timeStamp}:null},true);
addEventListener('pointermove',e=>{if(tap&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>10)tap=null},true);
for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{down.delete(e.pointerId);if(n=='pointercancel')tap=null},true);
v.addEventListener('click',e=>{const p=tap;tap=null;if(p&&!full&&!e.target.closest('.pin')&&t==p.z&&e.timeStamp-p.at<700)screen(true)})}
// Keeps the sheet above the phone's keyboard.
if(window.visualViewport){const v=visualViewport,f=()=>document.documentElement.style.setProperty('--kb',(v.scale>1.01?0:Math.max(0,Math.round(innerHeight-v.height-v.offsetTop)))+'px');v.addEventListener('resize',f);v.addEventListener('scroll',f)}
$('zall').onclick=()=>{reg=trip=area=st=q=$('q').value=$('trip').value='';const v=view;close();if(full&&v!='browse'){view='';sync()}fit(E)};
function fromHash(){const d=ids.get(location.hash.slice(1));if(d&&d!=sel)show(d)}
// Choosing a language reloads the page, so the reader's place is carried across.
function keep(){const z=goal||t;try{sessionStorage.setItem('dd-view',JSON.stringify({full,view,reg,trip,area,st,q,join,home:!!atHome(z),k:z.k,x:(W/2-z.x)/z.k,y:(H/2-z.y)/z.k}))}catch{}}
let was=null;try{was=JSON.parse(sessionStorage.getItem('dd-view'));sessionStorage.removeItem('dd-view')}catch{}
if(was){const one=(v,l)=>l.includes(v)?v:'';reg=one(was.reg,Object.keys(R));trip=$('trip').value=one(was.trip,Object.keys(TR));area=one(was.area,E.map(d=>d.area));st=one(was.st,E.map(d=>d.st));q=$('q').value=String(was.q||'');join=$('join').checked=was.join!==false}
function restore(){fit(E,false);const d=ids.get(location.hash.slice(1));if(d)show(d,false);if(was.full)screen(true);const m=$('map');W=m.clientWidth;H=m.clientHeight;
 if(full)sheet(was.view=='browse'||was.view=='detail'&&sel?was.view:'');
 if(was.home)fit(E,false);else if([was.k,was.x,was.y].every(Number.isFinite)&&was.k>=MIN&&was.k<=4000)move(new d3.ZoomTransform(was.k,W/2-was.k*was.x,H/2-was.k*was.y),false);was=null}
let first=true;const ro=new ResizeObserver(()=>{const m=$('map'),w=m.clientWidth,h=m.clientHeight;if(!w||!h)return;if(first){first=false;W=w;H=h;was?restore():(fit(E,false),fromHash());tell()}else if(w!=W||h!=H)resize(w,h)});addEventListener('hashchange',()=>fromHash());list();ro.observe($('map'));
}