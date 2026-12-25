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
 // 매매약정 : [구역,단지,약정일,평,동,층,약정가,상태,공시가,공시가배수,지분평,지분평당가,최근거래평균,메모,전용,등록번호]
 const YS=w=>w&&['매매약정_DB','매매약정'].find(n=>w.Sheets[n]),yw=YS(yak)?yak:YS(db)?db:null;
 if(yak&&!YS(yak))throw new Error('약정 파일에 매매약정 시트가 없습니다.');
 if(yw){const day=v=>typeof v=='number'?new Date(Math.round((v-25569)*864e5)).toISOString().slice(0,10):String(v||'').slice(0,10),txt=v=>v==null||v==='-'?'':String(v);
  pledges=rows(yw,YS(yw)).filter(r=>r['구역']&&r['약정일']).map(r=>[z(r['구역']),String(r['단지명']).replace(/\(.*?\)/g,'').trim(),day(r['약정일']),num(r['공급평형']||r['평형']),txt(r['동']),txt(r['층']),num(r['약정가(억)']||r['약정금액(억)']),txt(r['상태']),num(r['공시가(억)']),num(r['공시가배수']),num(r['대지지분(평)']),num(r['지분당단가(억/평)']),num(r['최근거래평균(억)']),
   /\d+\s*호/.test(txt(r['메모']))?'':txt(r['메모']),num(r['전용면적(㎡)']),num(r['ID'])||0]).sort((a,b)=>b[2].localeCompare(a[2])||b[15]-a[15])} // 호수가 적힌 메모는 공개 파일에 넣지 않는다
 // 최저호가 : 전체_요약 시트에서 단지·평형별 최저값만 담는다 (동·층은 공개 파일에 넣지 않는다)
 let asks=old.asks,askHist=old.askHist||[];const AS=db.Sheets['전체_요약'];
 if(AS){const T=XLSX.utils.sheet_to_json(AS,{header:1,defval:''}),info=T.slice(0,4).flat().join(' '),dt=(info.match(/기준일시:\s*(\d{4}-\d\d-\d\d)/)||info.match(/(\d{4}-\d\d-\d\d)/)||[])[1],pv=(info.match(/직전 전수조사일\s*(\d{4}-\d\d-\d\d)/)||[])[1]||'';
  const hi=T.findIndex(r=>r[0]=='구역'&&r[1]=='단지명'),H=(T[hi]||[]).map(x=>String(x).replace(/\s/g,'')),at=k=>H.findIndex(x=>x.startsWith(k)),cL=at('대지지분'),cG=at('일반최저호가'),cO=at('집주인최저호가');
  if(hi<0||cG<0||cO<0||!dt)throw new Error('전체_요약 시트의 제목 줄(구역, 단지명, 평형, 일반 최저호가, 집주인 최저호가)이나 기준일시를 찾지 못했습니다.');
  const chg=x=>/신규/.test(x)?'n':x===''||x==='-'?null:num(String(x).replace(/[+억\s]/g,'')),land=x=>{const a=String(x).split('~').map(Number).filter(isFinite);return a.length?+(a.reduce((p,q)=>p+q,0)/a.length).toFixed(2):null};
  const ar=T.slice(hi+1).filter(r=>/^[1-6]구역$/.test(r[0])&&r[1]&&num(r[2])).map(r=>[z(r[0]),String(r[1]).trim(),parseInt(r[2]),land(r[cL]),num(r[cG]),chg(r[cG+1]),num(r[cO]),chg(r[cO+1])]).filter(r=>r[4]!=null||r[6]!=null);
  if(ar.length){asks={date:dt,prev:pv,rows:ar};const sub=(p,x)=>p==null||typeof x!='number'?null:+(p-x).toFixed(2),pack=f=>Object.fromEntries(ar.map(r=>[r[1]+'|'+r[2],f(r)]));
   const add=(d,o)=>{askHist=askHist.filter(x=>x[0]!=d).concat([[d,o]])};if(pv&&!askHist.some(x=>x[0]==pv))add(pv,pack(r=>[sub(r[4],r[5]),sub(r[6],r[7])]));add(dt,pack(r=>[r[4],r[6]]));askHist=askHist.sort((a,b)=>a[0].localeCompare(b[0])).slice(-150)}} // 조사할 때마다 쌓아 두는 호가 기록
 const asof=[...deals.map(d=>d[12]),...permits.map(p=>p[2]),...pledges.map(p=>p[2])].filter(Boolean).sort().pop();
 return{...old,asof,deals,permits,pledges,...(asks?{asks,askHist}:{})};
}
// 이전 자료와 비교해 무엇이 새로 들어왔는지 정리
function compareData(o,n){
 const cnt=(a,k)=>{const m={};a.forEach(r=>m[k(r)]=(m[k(r)]||0)+1);return m},add=(a,b,k)=>{const m=cnt(a,k);return b.filter(r=>{const x=k(r);if(m[x]){m[x]--;return false}return true})};
 const dk=r=>[r[0],r[1],r[2],r[4],r[5],r[6],r[11],r[8]].join('|'),pk=r=>[r[0],r[1],r[2],r[4],r[6]].join('|'),yk=r=>[r[0],r[1],r[2],r[4],r[5],r[6],r[7]].join('|');
 return{deals:add(o.deals,n.deals,dk),permits:add(o.permits,n.permits,pk),pledges:add(o.pledges||[],n.pledges,yk),lost:o.deals.length-n.deals.length}}
// 구역 정보 고치기 : 갱신 화면에서 적은 값을 stages에 넣는다. 바뀐 항목 이름을 돌려준다
function applyZones(D,E,today){const out=[],St=D.stages;for(const z in E){const e=E[z],o=St.zones[z];o.plan=o.plan||{};const set=(ob,k,v,t)=>{if((ob[k]??'')!==(v??'')){ob[k]=v;out.push(z+'구역 '+t)}};
  set(o,'apt',e.apt,'단지');set(o.plan,'old',e.old,'총 세대수');set(o.plan,'neu',e.neu,'신규 세대수');set(o.plan,'neuNote',e.neuNote,'신규 세대수 근거');set(o.plan,'fl',e.fl,'층 높이');set(o.plan,'flNote',e.flNote,'층 높이 근거');set(o,'memo',e.memo,'현재 상황');set(o,'now',e.now,'사업단계');
  if(e.now>0){const a=(o.dates||[]).slice();while(a.length<St.steps.length)a.push('');if(a[e.now-1]!==e.date){a[e.now-1]=e.date;o.dates=a;out.push(z+'구역 완료 날짜')}}}
 if(out.length)St.asof=today;return out}
if(typeof module!='undefined'){module.exports=convert;convert.applyZones=applyZones;convert.compareData=compareData}
