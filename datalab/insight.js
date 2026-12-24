/* 압구정 인사이드 데이타랩 · 가격 인사이트 계산 엔진 (화면과 분리) */
(function(G){
const DAY=864e5,mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
const med=a=>{if(!a.length)return null;const s=[...a].sort((x,y)=>x-y),m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2};
const sd=a=>{const m=mean(a);return Math.sqrt(mean(a.map(x=>(x-m)**2)))};
const addM=(ym,k)=>{const n=+ym.slice(0,4)*12+ +ym.slice(5,7)-1+k;return Math.floor(n/12)+'-'+String(n%12+1).padStart(2,'0')};
const shift=(d,n)=>new Date(Date.parse(d)+n*DAY).toISOString().slice(0,10);
const low=d=>{const f=parseInt(d[5]);return isFinite(f)&&f<=3?1:0};
const key=d=>d[1]+'|'+d[3];
// 해제·직거래·평형 미상 제외
const clean=D=>D.deals.filter(d=>d[8]!=2&&d[6]&&d[3]&&!String(d[13]).includes('직거래')&&'123456'.includes(d[0])).sort((a,b)=>a[2].localeCompare(b[2]));
// 로그가격 = 단지·평형 고유값 + 시점값 + 저층(1~3층) 효과. 교대 평균으로 최소제곱 해를 구한다
function fit(rows,per){
 let use=rows,T={},P={},lo=0;
 for(let pass=0;pass<3;pass++){
  T={};P={};lo=0;use.forEach(d=>{T[key(d)]=0;P[per(d[2])]=0});
  const o=use.map(d=>({y:Math.log(d[6]),t:key(d),p:per(d[2]),l:low(d)}));
  for(let it=0;it<400;it++){
   const s={},n={};o.forEach(x=>{s[x.t]=(s[x.t]||0)+x.y-P[x.p]-lo*x.l;n[x.t]=(n[x.t]||0)+1});for(const k in s)T[k]=s[k]/n[k];
   const a={},b={};o.forEach(x=>{a[x.p]=(a[x.p]||0)+x.y-T[x.t]-lo*x.l;b[x.p]=(b[x.p]||0)+1});let mv=0;for(const k in a){const v=a[k]/b[k];mv=Math.max(mv,Math.abs(v-P[k]));P[k]=v}
   const L=o.filter(x=>x.l);if(L.length)lo=mean(L.map(x=>x.y-T[x.t]-P[x.p]));
   if(it>5&&mv<1e-7)break}
  const keep=rows.filter(d=>T[key(d)]!=null&&Math.abs(Math.log(d[6])-T[key(d)]-P[per(d[2])]-lo*low(d))<.35);
  if(keep.length==use.length)break;use=keep}
 return{T,P,lo,use}}
const qtr=s=>s.slice(0,4)+'Q'+(Math.floor((+s.slice(5,7)-1)/3)+1);
function build(D){
 const all=clean(D),asof=D.asof,L=fit(all,qtr),from36=shift(asof,-1096);
 const R=fit(all.filter(d=>d[2]>=from36),qtr);
 // 최근 모형: 층·평형 구성을 걷어낸 값(adj)을 3개월씩 묶어 월별 지수로
 const rec=R.use.map(d=>({d,z:d[0],a:Math.log(d[6])-R.T[key(d)]-R.lo*low(d)}));
 const months=[];for(let m=from36.slice(0,7);m<=asof.slice(0,7);m=addM(m,1))months.push(m);
 const roll=(rows,min)=>months.map(m=>{const a=addM(m,-2),s=rows.filter(r=>{const k=r.d[2].slice(0,7);return k>=a&&k<=m});return s.length>=min?{m,v:mean(s.map(r=>r.a)),n:s.length}:{m,v:null,n:s.length}}).slice(2);
 return{all,asof,L,R,rec,months:months.slice(2),roll,sigma:sd(rec.map(r=>r.a-R.P[qtr(r.d[2])]))}}
G.IN={build,fit,clean,key,low,qtr,addM,shift,mean,med,sd};
})(typeof window=='undefined'?globalThis:window);
(function(G){const I=G.IN,DAY=864e5;
// 허가 단지명 → 실거래 단지명 후보 ('현대6,7차' → 현대6차·현대7차)
const names=s=>{const out=[];String(s).replace(/\(.*?\)/g,'').replace(/\s/g,'').split('·').forEach(p=>{const m=p.match(/^(\D+)([\d,]+)차$/);if(m)m[2].split(',').forEach(n=>out.push(m[1]+n+'차'));else out.push(p)});return out};
// 허가 → 계약 짝짓기: 같은 구역·단지에서 허가일 이후 가장 먼저 나온 계약과 연결(추정)
function pipeline(D,win=120){
 const P=D.permits.filter(p=>p[4]=='ok'&&String(p[5]).includes('주거')).sort((a,b)=>a[2].localeCompare(b[2]));
 const S=I.clean(D).concat(D.deals.filter(d=>d[8]!=2&&!d[3]&&d[6])).sort((a,b)=>a[2].localeCompare(b[2])),used=new Set();
 const rows=P.map(p=>{const nm=names(p[1]);const d=S.find(d=>!used.has(d)&&d[0]==p[0]&&d[2]>=p[2]&&nm.includes(d[1])&&(Date.parse(d[2])-Date.parse(p[2]))/DAY<=win);if(d)used.add(d);return{p,d,lag:d?(Date.parse(d[2])-Date.parse(p[2]))/DAY:null}});
 return{rows,used}}
I.pipeline=pipeline;I.names=names;
})(typeof window=='undefined'?globalThis:window);
(function(G){const I=G.IN,DAY=864e5,gap=(a,b)=>(Date.parse(b)-Date.parse(a))/DAY,mo=s=>s.slice(0,7);
// 과거 전체(2006~) 월별 지수와 거래량
I.longSeries=M=>{const F=M.L,r=F.use.map(d=>({m:mo(d[2]),a:Math.log(d[6])-F.T[I.key(d)]-F.lo*I.low(d)})),by={};r.forEach(x=>(by[x.m]=by[x.m]||[]).push(x.a));
 const out=[];for(let m=I.addM(mo(M.all[0][2]),2);m<=mo(M.asof);m=I.addM(m,1)){const s=[0,-1,-2].flatMap(k=>by[I.addM(m,k)]||[]);out.push({m,v:s.length>=3?I.mean(s):null,n:s.length})}return out};
// 거래량 국면별 이후 h개월 가격 변화
I.regimes=(S,h)=>{const o=S.map((s,i)=>{const p=S.slice(Math.max(0,i-11),i+1);return{m:s.m,x:p.length==12?s.n/(I.mean(p.map(q=>q.n))||1):null,f:s.v!=null&&S[i+h]&&S[i+h].v!=null?Math.exp(S[i+h].v-s.v)-1:null}});
 const q=o.filter(x=>x.x!=null&&x.f!=null),xs=q.map(x=>x.x).sort((a,b)=>a-b),c1=xs[Math.floor(xs.length/3)],c2=xs[Math.floor(xs.length*2/3)];
 const grp=[x=>x<c1,x=>x>=c1&&x<c2,x=>x>=c2].map(t=>{const f=q.filter(x=>t(x.x)).map(x=>x.f).sort((a,b)=>a-b);return{n:f.length,avg:I.mean(f),up:f.filter(x=>x>0).length/f.length,lo:f[Math.floor(f.length*.1)],hi:f[Math.floor(f.length*.9)]}});
 const now=o[o.length-1];return{c1,c2,grp,now,cur:now.x<c1?0:now.x<c2?1:2}};
// 최근 거래가 같은 단지·평형의 직전 12개월 최고가를 넘었는지, 최저가를 깼는지
I.breadth=(M,z,from,to)=>{const o=M.all.filter(d=>(z=='all'||d[0]==z)&&d[2]>from&&d[2]<=to);let hi=0,lo=0,n=0;o.forEach(d=>{const c=I.shift(d[2],-365),p=M.all.filter(x=>I.key(x)==I.key(d)&&x[2]<d[2]&&x[2]>=c).map(x=>x[6]);if(!p.length)return;n++;if(d[6]>Math.max(...p))hi++;if(d[6]<Math.min(...p))lo++});return{hi,lo,n}};
// 단지·평형 환산 시세 : 최근 3개월 시장 수준 + 그 평형이 최근 보인 강세·약세(반감 180일)
I.estimator=(F,cut)=>{const r=F.use.map(d=>({d,k:I.key(d),t:d[2],a:Math.log(d[6])-F.T[I.key(d)]-F.lo*I.low(d)})),rc=r.filter(x=>x.t>=I.shift(cut,-92)),cur=I.mean((rc.length?rc:r.slice(-20)).map(x=>x.a)),per=F.per;
 const adj={};r.forEach(x=>{const w=Math.exp(-gap(x.t,cut)/180),o=adj[x.k]=adj[x.k]||[0,1];o[0]+=w*(x.a-F.P[per(x.t)]);o[1]+=w});
 return{cur,has:k=>F.T[k]!=null,rel:k=>adj[k]?adj[k][0]/adj[k][1]:0,est:(k,low)=>F.T[k]==null?null:Math.exp(F.T[k]+cur+(adj[k]?adj[k][0]/adj[k][1]:0)+(low?F.lo:0))}};
const fitM=rows=>{const F=I.fit(rows,mo);F.per=mo;return F};
I.recentModel=M=>I.estimator(fitM(M.all.filter(d=>d[2]>=I.shift(M.asof,-1096))),I.shift(M.asof,1));
// 정확도 검증: 최근 12개월 거래를, 그 달 이전 자료만으로 미리 추정해 비교
I.backtest=M=>{const C={},e=[];M.all.filter(d=>d[2]>I.shift(M.asof,-365)).forEach(d=>{const cut=mo(d[2])+'-01',c=C[cut]||(C[cut]=I.estimator(fitM(M.all.filter(x=>x[2]<cut&&x[2]>=I.shift(cut,-1096))),cut)),p=c.est(I.key(d),I.low(d));if(p)e.push(d[6]/p-1)});
 const a=e.map(Math.abs).sort((x,y)=>x-y);return{e,n:e.length,mae:I.mean(a),in10:a.filter(x=>x<=.1).length/a.length,r80:a[Math.floor(a.length*.8)]}};
// 허가 대기 물량과 계약 전환 예상
I.queue=(D,pl)=>{const asof=D.asof,ripe=pl.rows.filter(r=>gap(r.p[2],asof)>120),F=a=>ripe.filter(r=>r.d&&r.lag<=a).length/(ripe.length||1),end=F(120);
 const wait=pl.rows.filter(r=>!r.d&&gap(r.p[2],asof)<=120).map(r=>{const a=gap(r.p[2],asof);return{p:r.p,a,pr:Math.max(0,(end-F(a))/(1-F(a)||1))}});
 return{conv:end,lag:I.med(ripe.filter(r=>r.d).map(r=>r.lag)),wait,exp:wait.reduce((s,x)=>s+x.pr,0),ripe:ripe.length}};
})(typeof window=='undefined'?globalThis:window);
