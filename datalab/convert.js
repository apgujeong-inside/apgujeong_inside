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
 const asof=[...deals.map(d=>d[12]),...permits.map(p=>p[2]),...pledges.map(p=>p[2])].filter(Boolean).sort().pop();
 return{...old,asof,deals,permits,pledges};
}
// 이전 자료와 비교해 무엇이 새로 들어왔는지 정리
function compareData(o,n){
 const cnt=(a,k)=>{const m={};a.forEach(r=>m[k(r)]=(m[k(r)]||0)+1);return m},add=(a,b,k)=>{const m=cnt(a,k);return b.filter(r=>{const x=k(r);if(m[x]){m[x]--;return false}return true})};
 const dk=r=>[r[0],r[1],r[2],r[4],r[5],r[6],r[11],r[8]].join('|'),pk=r=>[r[0],r[1],r[2],r[4],r[6]].join('|'),yk=r=>[r[0],r[1],r[2],r[4],r[5],r[6],r[7]].join('|');
 return{deals:add(o.deals,n.deals,dk),permits:add(o.permits,n.permits,pk),pledges:add(o.pledges||[],n.pledges,yk),lost:o.deals.length-n.deals.length}}
if(typeof module!='undefined'){module.exports=convert;convert.compareData=compareData}
