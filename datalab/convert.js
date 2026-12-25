function convert(XLSX,old,db,yak){
 const rows=(wb,n)=>wb.Sheets[n]?XLSX.utils.sheet_to_json(wb.Sheets[n],{defval:'',raw:false,rawNumbers:true}):null;
 const R=rows(db,'실거래가_전체DB'),P=rows(db,'토지거래허가_DB');
 if(!R||!P) throw new Error('실거래가_전체DB, 토지거래허가_DB 시트가 필요합니다.');
 const num=v=>{const n=parseFloat(String(v).replace(/,/g,''));return isFinite(n)?n:null},z=v=>String(v).charAt(0);
 const units={};for(const k in old.zones){const Z=old.zones[k];units[k]=Z.u.split(';').map(s=>{const[d,h,i,g]=s.split(','),b=Z.b[i];return{d,f:Math.floor(h/100),g:+g,n:Z.n[b[0]],a:b[1],l:b[2]}})}
 const one=a=>{const s=[...new Set(a)];return s.length==1?s[0]:null};
 const key=(q,c,dt,dong,fl,p,a)=>[q,c,dt,fl,p,Math.round(a*10)].join('|');
 const prev={};old.deals.forEach(d=>prev[key(d[0],d[1],d[2],d[4],d[5],d[6],d[11])]=d);
 const deals=R.map(r=>{const q=z(r['구역']),c=r['단지명'],a=num(r['전용면적(㎡)']),dong=String(r['동']),fl=String(r['층']),p=num(r['거래금액(억)']),o=prev[key(q,c,r['계약일'],dong,fl,p,a)];
  let U=(units[q]||[]).filter(u=>Math.abs(u.a-a)<.05&&(dong=='-'?u.n==c:u.d==dong));
  const land=o&&o[9]!=null?o[9]:one(U.map(u=>u.l)),g=o&&o[7]!=null?o[7]:(dong=='-'?null:one(U.filter(u=>u.f==+fl).map(u=>u.g)));
  return[q,c,r['계약일'],num(r['공급평형']),dong,fl,p,g,r['해제여부']=='해제'?2:0,land,land?+(p/land).toFixed(2):null,a,/^\d{4}-/.test(r['공개일'])?r['공개일']:'',r['거래유형']||'',/^\d{4}-/.test(r['해제사유발생일'])?r['해제사유발생일']:'',r['비고']||'']}).sort((a,b)=>b[2].localeCompare(a[2]));
 const permits=P.map(r=>[z(r['구역']),r['단지명'],r['허가일자'],null,r['처분']=='허가'?'ok':r['처분']=='불허가'?'no':'cancel',r['이용목적']||'',r['주소']]);
 let pledges=old.pledges||[];
 // 매매약정 : [구역,단지,약정일,평,동,층,약정가,상태,공시가,공시가배수,지분평,지분평당가,최근거래평균,메모,전용,등록번호,산정기준]
 const YS=w=>w&&['매매약정_DB','매매약정'].find(n=>w.Sheets[n]),yw=YS(yak)?yak:YS(db)?db:null;
 if(yak&&!YS(yak))throw new Error('약정 파일에 매매약정 시트가 없습니다.');
 if(yw){const day=v=>typeof v=='number'?new Date(Math.round((v-25569)*864e5)).toISOString().slice(0,10):String(v||'').slice(0,10),txt=v=>v==null||v==='-'?'':String(v);
  pledges=rows(yw,YS(yw)).filter(r=>r['구역']&&r['약정일']).map(r=>[z(r['구역']),String(r['단지명']).replace(/\(.*?\)/g,'').trim(),day(r['약정일']),num(r['공급평형']||r['평형']),txt(r['동']),txt(r['층']),num(r['약정가(억)']||r['약정금액(억)']),txt(r['상태']),num(r['공시가(억)']),num(r['공시가배수']),num(r['대지지분(평)']),num(r['지분당단가(억/평)']),num(r['최근거래평균(억)']),
   /\d+\s*호/.test(txt(r['메모']))?'':txt(r['메모']),num(r['전용면적(㎡)']),num(r['ID'])||0,txt(r['산정기준'])]).sort((a,b)=>b[2].localeCompare(a[2])||b[15]-a[15])} // 호수가 적힌 메모는 공개 파일에 넣지 않는다
 // 최저호가 : 전체_요약 시트에서 단지·평형별 최저값만 담는다 (동·층은 공개 파일에 넣지 않는다)
 let asks=old.asks,askHist=old.askHist||[];const AS=db.Sheets['전체_요약'];
 if(AS){const T=XLSX.utils.sheet_to_json(AS,{header:1,defval:''}),info=T.slice(0,4).flat().join(' '),dt=(info.match(/기준일시:\s*(\d{4}-\d\d-\d\d)/)||info.match(/(\d{4}-\d\d-\d\d)/)||[])[1],pv=(info.match(/직전 전수조사일\s*(\d{4}-\d\d-\d\d)/)||[])[1]||'';
  const hi=T.findIndex(r=>r[0]=='구역'&&r[1]=='단지명'),H=(T[hi]||[]).map(x=>String(x).replace(/\s/g,'')),at=k=>H.findIndex(x=>x.startsWith(k)),cL=at('대지지분'),cG=at('일반최저호가'),cO=at('집주인최저호가');
  if(hi<0||cG<0||cO<0||!dt)throw new Error('전체_요약 시트의 제목 줄(구역, 단지명, 평형, 일반 최저호가, 집주인 최저호가)이나 기준일시를 찾지 못했습니다.');
  const chg=x=>/신규/.test(x)?'n':x===''||x==='-'?null:num(String(x).replace(/[+억\s]/g,'')),land=x=>{const a=String(x).split('~').map(Number).filter(isFinite);return a.length?+(a.reduce((p,q)=>p+q,0)/a.length).toFixed(2):null};
  const ar=T.slice(hi+1).filter(r=>/^[1-6]구역$/.test(r[0])&&r[1]&&num(r[2])).map(r=>[z(r[0]),String(r[1]).trim(),parseInt(r[2]),land(r[cL]),num(r[cG]),chg(r[cG+1]),num(r[cO]),chg(r[cO+1])]).filter(r=>r[4]!=null||r[6]!=null);
  if(ar.length){asks={date:dt,prev:pv,rows:ar};const sub=(p,x)=>p==null||typeof x!='number'?null:+(p-x).toFixed(2),pack=f=>Object.fromEntries(ar.map(r=>[r[1]+'|'+r[2],f(r)]));
   const add=(d,o)=>{askHist=askHist.filter(x=>x[0]!=d).concat([[d,o]])};if(pv&&!askHist.some(x=>x[0]==pv))add(pv,pack(r=>[sub(r[4],r[5]),sub(r[6],r[7])]));add(dt,pack(r=>[r[4],r[6]]));askHist=askHist.sort((a,b)=>a[0].localeCompare(b[0])).slice(-150)}} // 조사할 때마다 쌓아 두는 호가 기록
 // 재건축 소식 : 위쪽 표(구역별 현재 단계)와 아래쪽 표(상세 이력)를 읽는다
 let news=old.news,stages=old.stages;const NS=Object.keys(db.Sheets).find(n=>/재건축.*소식/.test(n));
 if(NS){const T=XLSX.utils.sheet_to_json(db.Sheets[NS],{header:1,defval:''}).map(r=>r.map(x=>typeof x=='number'&&x>40000&&x<60000?new Date(Math.round((x-25569)*864e5)).toISOString().slice(0,10):String(x).trim())),day=(T.slice(0,3).flat().join(' ').match(/(\d{4})-(\d\d)-(\d\d)/)||[]).slice(1).join('.');
  const a=T.findIndex(r=>r[0]=='구역'),b=T.findIndex(r=>r[0]=='일자');if(a<0||b<0)throw new Error('재건축 소식 탭에서 제목 줄(구역 / 일자)을 찾지 못했습니다.');
  stages=JSON.parse(JSON.stringify(old.stages));
  const ha=T[a],ia=k=>ha.findIndex(x=>x.startsWith(k));T.slice(a+1,b).forEach(r=>{const o=/^[1-6]구역$/.test(r[0])&&stages.zones[r[0][0]];if(!o)return;const raw=r[ia('핵심')],p=o.brief||{},col=(...k)=>{const i=ha.findIndex(x=>k.some(q=>x.startsWith(q)));return i<0?'':r[i]||''},z=r[0][0];
   o.brief={...p,status:r[ia('현재')],next:r[ia('다음')],raw,hist:p.raw===raw&&p.next===r[ia('다음')]&&p.hist?p.hist:histOf(raw,r[ia('다음')])};
   zoneAuto(z,o,p,raw,col,stages.steps,day)});
  const hb=T[b],ib=(...k)=>hb.findIndex(x=>k.some(q=>x.startsWith(q))),g=(r,i)=>i<0?'':r[i]||'',iD=0,iZ=ib('구역'),iC=ib('진행'),iT=ib('핵심'),iS=ib('출처'),iU=ib('원문'),jT=ib('사이트 제목'),jD=ib('사이트 설명'),jX=ib('사이트 표시'),keep={};(old.news||[]).forEach(n=>keep[n.k]=n);
  news=T.slice(b+1).filter(r=>/^\d{4}-\d\d/.test(r[iD])&&r[iT]).map(r=>{const k=hash(r[iD]+r[iZ]+r[iT]),q=keep[k],m=newsText(r[iT]),z=(r[iZ].match(/^([1-6])구역/)||[0,'0'])[1],url=g(r,iU);
   const n=q&&!g(r,jT)&&!g(r,jD)?{...q}:{k,d:r[iD],z,c:g(r,iC),t:g(r,jT)||m.t,x:g(r,jD)||m.x,s:g(r,iS).replace(/\(\d\d:\d\d\)/,'').trim(),u:/^https?:\/\//.test(url)?url:''};
   if(/^(x|아니|빼|숨)/i.test(g(r,jX)))n.h=1;return n});
  if(day)stages.asof=day}
 const asof=[...deals.map(d=>d[12]),...permits.map(p=>p[2]),...pledges.map(p=>p[2])].filter(Boolean).sort().pop();
 return{...old,asof,deals,permits,pledges,stages,...(news?{news}:{}),...(asks?{asks,askHist}:{})};
}
const hash=t=>{let h=5381;for(const c of t)h=(h*33^c.codePointAt(0))>>>0;return h.toString(36)};
// '2026-05 시공사 / 12-10 입찰' 같은 글을 날짜와 내용으로 나눈다
function histOf(raw,next){let y='';const o=String(raw).split(/\s*\/\s+|\s+\/\s*/).filter(Boolean).map(p=>{const m=p.match(/^((?:\d{4}-)?\d\d(?:-\d\d)?(?:~[\d-]+)?|\d+~\d+월)\s+(.*)$/);if(!m)return['',p];let d=m[1];const q=d.match(/^(\d{4})-/);if(q)y=q[1];else if(y&&/^\d\d-\d\d/.test(d))d=y+'-'+d;return[d.replace(/-/g,'.'),m[2]]});if(next)o.push(['다음 목표',next,1]);return o}
// 원문에서 메모와 매체 표시를 걷어내고 첫 문장을 제목으로 쓴다
function newsText(raw){let x=String(raw).replace(/`/g,'').replace(/\([^()]*(정훈|블로그|발송)[^()]*\)/g,'').replace(/\s*기사:.*$/,'').replace(/\(\d\d:\d\d\)/g,'').replace(/^[^:]{2,40}:\s+/,'').replace(/\s+/g,' ').trim();
 let t=x.split(/(?<=[가-힣)])\.\s/)[0];if(t.length>58)t=t.slice(0,56).replace(/\s\S*$/,'')+'…';return{t:t.replace(/\.$/,''),x}}
// 이전 자료와 비교해 무엇이 새로 들어왔는지 정리
function compareData(o,n){
 const cnt=(a,k)=>{const m={};a.forEach(r=>m[k(r)]=(m[k(r)]||0)+1);return m},add=(a,b,k)=>{const m=cnt(a,k);return b.filter(r=>{const x=k(r);if(m[x]){m[x]--;return false}return true})};
 const dk=r=>[r[0],r[1],r[2],r[4],r[5],r[6],r[11],r[8]].join('|'),pk=r=>[r[0],r[1],r[2],r[4],r[6]].join('|'),yk=r=>[r[0],r[1],r[2],r[4],r[5],r[6],r[7]].join('|');
 return{deals:add(o.deals,n.deals,dk),permits:add(o.permits,n.permits,pk),pledges:add(o.pledges||[],n.pledges,yk),lost:o.deals.length-n.deals.length}}
// 엑셀의 '현재 단계' 글에서 마지막으로 마친 단계 번호를 읽는다 (0 정비계획 진행 중, 1 정비계획, 2 추진위 … 11 준공). 모르면 null
function stepOf(t){t=String(t||'');const ing=/준비|신청|접수|협의|추진|목표|예정|진행|검토|대기|공람|심의 중|협상/.test(t)&&!/통과|완료|가결|의결|인가 고시/.test(t);
 const K=[[/준공|입주/,11],[/착공|공사/,10],[/이주|철거/,9],[/관리처분/,8],[/분양신청/,7],[/사업시행/,6],[/통합심의/,5],[/시공사/,4],[/조합\s*설립\s*추진위|추진위/,2],[/조합\s*설립/,3],[/정비계획/,1]];
 for(const[k,n]of K)if(k.test(t)){if(n==2)return 2;const p=k.exec(t)[0];if(p=='분양신청')return/완료|마감/.test(t)?7:6;return ing?n-1:n}return null}
// 요약 표 한 줄로 구역 정보(사업단계, 세대수, 층)를 고친다. 칸이 따로 있으면 그 값을, 없으면 글에서 찾는다
function zoneAuto(z,o,prev,raw,col,steps,day){const N=v=>{const n=parseInt(String(v).replace(/[^\d]/g,''));return isFinite(n)&&n>0?n:null},P=o.plan=o.plan||{},st=o.brief.status,src=day?`재건축 소식 (${day.slice(0,7)})`:'재건축 소식';
 const tot=N(col('총 세대수'))||N((col('대상').match(/\(([\d,]+)\s*(가구|세대)/)||[])[1]);if(tot)P.old=tot;
 const m=z=='6'?null:raw.match(/최고\s*(\d+)층[·,\s]*([\d,]+)\s*(가구|세대)/),nu=N(col('신규 세대수'))||(m&&N(m[2])),fl=N(col('층 높이','최고 층'))||(m&&+m[1]);
 if(nu&&nu!=P.neu){P.neu=nu;P.neuNote=src}if(fl&&fl!=P.fl){P.fl=fl;P.flNote=src}
 const s=stepOf(st),up=prev.status!=null&&prev.status!==st;if(s!=null&&s!=o.now){o.now=s;const a=(o.dates||[]).slice();while(a.length<steps.length)a.push('');if(s>0&&/목표|예정|중|신청/.test(a[s-1]||'')){const key=steps[s-1].slice(0,4),q=histOf(raw).filter(r=>r[0]&&r[1].replace(/\s/g,'').includes(key.replace(/\s/g,''))).pop();a[s-1]=q?q[0]:''}o.dates=a;
  if(up&&s>=3&&z!='6'&&!col('확인할 점'))o.check='투기과열지구에서는 매도인이 예외 요건에 맞아야 조합원 지위를 넘겨받을 수 있으니 먼저 확인하세요.'}
 if(col('현재 상황'))o.memo=col('현재 상황');else if(up)o.memo='';
 if(col('확인할 점'))o.check=col('확인할 점')}
if(typeof module!='undefined'){module.exports=convert;convert.stepOf=stepOf;convert.compareData=compareData}
