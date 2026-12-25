/* 압구정 인사이드 · 통합검색 : 실거래가·토지거래허가·매매약정을 여섯 구역 한 번에 조회 / 구역별 인사이트 / 인포그래픽 */
const DQ0={t:'',z:'all',c:'',p:'',m:'12',a:'',s:'new',x:''};
let DQ={...DQ0},DN=30,IGZ='all';
const DKN={d:'실거래가',p:'토지허가',y:'매매약정',a:'최저호가'};
const DAMT=[['','금액 전체'],['0-50','50억 미만'],['50-60','50억대'],['60-70','60억대'],['70-100','70억~100억 미만'],['100-9999','100억 이상']];
const DPER=[['1','최근 1개월'],['3','최근 3개월'],['6','최근 6개월'],['12','최근 12개월'],['36','최근 3년'],['0','전체 기간 (2006년~)']];
const DSORT=[['new','최근 날짜순'],['old','오래된 순'],['hi','금액 높은 순'],['lo','금액 낮은 순'],['jl','지분평당가 낮은 순'],['gl','공시가배수 낮은 순']];
const DQK=[['m=1&t=d','최근 1개월 거래'],['x=high','신고가 거래'],['x=dn','직전보다 내린 거래'],['a=0-50&t=d','50억 미만에 산 거래'],['x=wait','허가받고 계약 신고 전'],['x=dead','해제된 거래']];
const DXN={high:'신고가',dn:'직전보다 내린 거래',wait:'허가받고 계약 신고 전',dead:'해제된 거래'};
/* 한 줄로 맞춘 전체 기록. 직전 거래 비교는 prevDeal 과 같은 규칙을 한 번에 계산한다 */
const DR=()=>D._dr||(D._dr=(()=>{
 const pv=new Map(),g={};D.deals.forEach(d=>{if(d[6])(g[d[1]+'|'+d[3]]=g[d[1]+'|'+d[3]]||[]).push(d)});
 Object.values(g).forEach(a=>{const s=a.map((d,i)=>[d,i]).sort((x,y)=>x[0][2].localeCompare(y[0][2])||x[1]-y[1]).map(x=>x[0]);let b=null,mx=0;for(let i=0;i<s.length;){let j=i;while(j<s.length&&s[j][2]==s[i][2]){pv.set(s[j],{b,high:!!b&&s[j][6]>mx});j++}for(;i<j;i++){if(s[i][8]==2)continue;if(!reReport(s[i]))b=s[i];mx=Math.max(mx,s[i][6])}}});
 const I=IS(),wait=new Set(IN.queue(D,I.pl).wait.map(w=>w.p)),has=new Map(I.pl.rows.map(r=>[r.p,r.d]));
 const R=D.deals.map(d=>{const x=d[8]==2,q=pv.get(d),v=x||!q||!q.b||reReport(d)||!d[3]?null:+(d[6]-q.b[6]).toFixed(2);return{k:'d',o:d,z:d[0],nm:d[1],ns:[d[1]],dt:d[2],py:d[3],dg:d[4]=='-'?'':d[4],fl:d[5],amt:d[6],v,high:v!=null&&q.high,jp:d[10],gm:d[7]&&d[6]&&d[2]>='2025'?d[6]/d[7]:null,x,st:x?'해제'+(d[14]?' '+sd8(d[14]):''):[d[13]=='직거래'?'직거래':'',reReport(d)?'해제 후 재신고 (추정)':''].filter(Boolean).join(' · ')}});
 D.permits.forEach(p=>{const l=permitLabel(p);R.push({k:'p',o:p,z:p[0],nm:p[1],ns:IN.names(p[1]),dt:p[2],py:null,amt:null,x:p[4]!='ok',w:wait.has(p),st:l!='허가'?l:wait.has(p)?'계약 신고 전 (추정)':has.get(p)?'계약 신고됨 (추정)':'허가'})});
 D.pledges.forEach(p=>{const q=p[6]!=null&&p[3]?pledgeBase(p):null,x=/해지|취소/.test(p[7]);R.push({k:'y',o:p,z:p[0],nm:p[1],ns:[p[1]],dt:p[2],py:p[3],dg:p[4],fl:p[5],amt:p[6],v:q&&!x?q.v:null,vt:q&&q.t,jp:p[11],gm:p[9],x,st:p[7]||'약정중'})});
 return R})());
const DA=()=>D._da||(D._da=AK().map(o=>{const c=o.own!=null?o.oc:o.gc;return{k:'a',o,z:o.z,nm:o.nm,ns:[o.nm],dt:D.asks.date,py:o.py,amt:o.ask,v:typeof c=='number'?c:null,jp:o.jp,gm:null,g:o.g,x:false,st:(o.g==null?'시세 비교 자료 부족':`환산 시세 ${f2(o.e)}억보다 ${Math.abs(o.g*100).toFixed(1)}% ${o.g<0?'낮음':'높음'}`)}}));
const dFrom=m=>{if(m=='0')return'';const y=+D.asof.slice(0,4),o=+D.asof.slice(5,7),d=+D.asof.slice(8),t=new Date(Date.UTC(y,o-1-m,1)),l=new Date(Date.UTC(t.getUTCFullYear(),t.getUTCMonth()+1,0)).getUTCDate();return t.toISOString().slice(0,8)+String(Math.min(d,l)).padStart(2,'0')};
const dRange=s=>s.split('-').map(Number);
function dFilter(q,skip=''){const fr=dFrom(q.m),pr=q.p&&q.p.includes('-')?dRange(q.p):null,ar=q.a?dRange(q.a):null;
 const G=q.c.endsWith('*')&&q.c.slice(0,-1);return(q.t=='a'&&skip!='t'?DA():DR()).filter(r=>(skip=='t'||!q.t||r.k==q.t)&&(q.z=='all'||r.z==q.z)&&(r.k=='a'||r.dt>fr)&&(!q.c||(G?r.ns.some(n=>n.startsWith(G)):r.ns.includes(q.c)))&&(!q.p||(r.py!=null&&(pr?r.py>=pr[0]&&r.py<=pr[1]:r.py==+q.p)))&&(!ar||(r.amt!=null&&r.amt>=ar[0]&&r.amt<ar[1]))&&(!q.x||(q.x=='high'?r.high:q.x=='dn'?r.k=='d'&&r.v<0:q.x=='wait'?r.w:r.k=='d'&&r.x)))}
function dSort(a,s){const n=(k,o)=>(x,y)=>x[k]==null?(y[k]==null?0:1):y[k]==null?-1:o*(x[k]-y[k])||y.dt.localeCompare(x.dt);
 return a.sort(s=='old'?(x,y)=>x.dt.localeCompare(y.dt):s=='hi'?n('amt',-1):s=='lo'?n('amt',1):s=='jl'?n('jp',1):s=='gl'?n('gm',1):(x,y)=>y.dt.localeCompare(x.dt))}
/* 주소에 조회 조건을 담아 그대로 공유할 수 있게 한다 : #deal?z=2&c=신현대9차&p=35 */
function dealParse(q){const o={...DQ0};q.split('&').forEach(s=>{const[k,v]=s.split('=');if(k in o&&v!=null)o[k]=v});
 const ok=(l,v,d)=>l.some(x=>x[0]==v)?v:d;o.t=['d','p','y','a'].includes(o.t)?o.t:'';o.z=Z.includes(o.z)?o.z:'all';o.m=ok(DPER,o.m,'12');o.a=/^\d+-\d+(\.01)?$/.test(o.a)?o.a:'';o.c=o.c.replace(/[^가-힣0-9*]/g,'');o.s=ok(DSORT,o.s,'new');o.x=DXN[o.x]?o.x:'';o.p=/^\d+(-\d+)?$/.test(o.p)?o.p:'';DQ=o;DN=30;DMSG=DTX=''}
const dQS=q=>Object.keys(DQ0).filter(k=>q[k]!==DQ0[k]).map(k=>k+'='+q[k]).join('&');
function dealOpen(o){DQ={...DQ0,...o};DN=30;DMSG=DTX='';go('deal')}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-dq]');if(!b)return;dealParse(b.dataset.dq);go('deal')});
function dealPage(v){
 const T={find:['통합검색','여섯 구역의 실거래가, 토지거래허가, 매매약정, 최저호가를 한 번에 찾아봅니다'],zone:['구역별 인사이트','거래 기록으로 본 여섯 구역의 지금 모습입니다'],info:['거래 인포그래픽','최근 12개월 거래를 그림으로 풀었습니다']}[v];
 $('#m').innerHTML=pageHead(...T)+`<div class="dtab" role="group" aria-label="통합검색 화면">${[['deal','통합검색','find'],['deal-zone','구역별 인사이트','zone'],['deal-info','인포그래픽','info']].map(([k,t,x])=>`<button type="button" data-go="${k}" class="${x==v?'on':''}" aria-pressed="${x==v}">${t}</button>`).join('')}</div><div id="dv"></div>`;
 v=='find'?dFind():v=='zone'?dZone():dInfo()}

/* ───── 1. 통합검색 ───── */
function dFind(){
 $('#dv').innerHTML=`<form class="us" id="uf"><label for="uq">무엇을 찾으세요?</label><div><input id="uq" type="text" autocomplete="off" enterkeyhint="search" list="ul" placeholder="예) 신현대9차 35평, 3구역 40평대, 50억 이하" value="${esc(DTX).replace(/"/g,'&quot;')}"><button type="submit">검색</button></div><datalist id="ul">${FIND().slice(0,80).map(o=>`<option value="${o.nm} ${o.py}평">`).join('')}</datalist></form><p class="note umsg" id="um"></p><div class="qk"><span>많이 찾는 조회</span>${DQK.map(([q,t])=>`<button type="button" data-q="${q}">${t}</button>`).join('')}</div>
 <div class="qb"><div class="seg" id="dt"></div>${zoneBar('dz',DQ.z,'전체')}<div class="fs"><label>단지<select id="dc"></select></label><label>평형<select id="dp"></select></label><label>기간<select id="dm">${opt(DPER,DQ.m)}</select></label><label>금액<select id="da">${opt(DAMT,DQ.a)}</select></label><label>정렬<select id="ds">${opt(DSORT,DQ.s)}</select></label></div></div><div id="dRes"></div>`;
 $('#uf').onsubmit=e=>{e.preventDefault();dSearch($('#uq').value);dSync()};
 $('.qk').onclick=e=>{const q=e.target.dataset.q;if(!q)return;const z=DQ.z,on=e.target.classList.contains('on');dealParse(on?'':q);DQ.z=z;dSync()};
 $('#dt').onclick=e=>{const b=e.target.closest('[data-t]');if(b){DQ.t=b.dataset.t;DQ.x='';if(DQ.t!='a'&&DQ.s=='gap')DQ.s='new';if(DQ.t=='p')DQ.p=DQ.a='';if(DQ.t=='a'&&DQ.s=='new')DQ.s='lo';dSync()}};
 $('#dz').onclick=e=>{const z=e.target.dataset.z;if(z){DQ.z=z;DQ.c='';if(DQ.p&&!DQ.p.includes('-'))DQ.p='';dSync()}};
 $('#dc').onchange=e=>{DQ.c=e.target.value;if(DQ.p&&!DQ.p.includes('-'))DQ.p='';dSync()};
 [['#dp','p'],['#dm','m'],['#da','a'],['#ds','s']].forEach(([i,k])=>$(i).onchange=e=>{DQ[k]=e.target.value;dSync()});
 dSync()}
const dCx=z=>[...new Set(D.deals.filter(d=>z=='all'?Z.includes(d[0]):d[0]==z).map(d=>d[1]))].sort((a,b)=>a.localeCompare(b,'ko',{numeric:true}));
const dPy=c=>[...new Set(D.deals.filter(d=>d[1]==c&&d[3]).map(d=>d[3]))].sort((a,b)=>a-b);
function dSync(){DN=30;$('#um').innerHTML=DMSG;DMSG='';
 if(DQ.c&&!dGrp(DQ.c)&&!dCx(DQ.z).includes(DQ.c))DQ.c='';if(DQ.p&&!DQ.p.includes('-')&&(!DQ.c||!dPy(DQ.c).includes(+DQ.p)))DQ.p='';
 const cnt=dFilter(DQ,'t'),n=k=>cnt.filter(r=>!k||r.k==k).length;
 const nA=dFilter({...DQ,t:'a',x:''}).length;$('#dt').innerHTML=[['','전체'],['d','실거래가'],['p','토지거래허가'],['y','매매약정'],['a','최저호가']].map(([k,t])=>`<button type="button" data-t="${k}" class="${DQ.t==k?'on':''}" aria-pressed="${DQ.t==k}">${t}<small>${f(k=='a'?nA:n(k))}</small></button>`).join('');
 document.querySelectorAll('#dz button').forEach(b=>b.classList.toggle('on',b.dataset.z==DQ.z));
 $('#dc').innerHTML=opt([['','단지 전체'],...(dGrp(DQ.c)?[[DQ.c,DQ.c.slice(0,-1)+' 전체']]:[]),...dCx(DQ.z).map(c=>[c,c])],DQ.c);
 $('#dp').innerHTML=opt([['','평형 전체'],...PYB.slice(1),...(DQ.c?dPy(DQ.c).map(p=>[String(p),p+'평']):[]),...(DQ.p.includes('-')&&!PYB.some(x=>x[0]==DQ.p)?[[DQ.p,dPyT(DQ.p)]]:[])],DQ.p);
 $('#dm').value=DQ.m;$('#da').innerHTML=opt([...DAMT,...(DQ.a&&!DAMT.some(x=>x[0]==DQ.a)?[[DQ.a,dAmtT(DQ.a)]]:[])],DQ.a);$('#dm').disabled=DQ.t=='a';$('#ds').value=DQ.s;$('#dp').disabled=$('#da').disabled=DQ.t=='p';
 const cur=dQS({...DQ,z:'all'}),same=q=>q.split('&').sort().join('&')==cur.split('&').sort().join('&');
 document.querySelectorAll('.qk button').forEach(b=>b.classList.toggle('on',same(b.dataset.q)));
 const q=dQS(DQ);if(tab=='deal')history.replaceState(null,'',location.pathname+location.search+'#deal'+(q?'?'+q:''));
 dDraw()}
const dPyT=p=>{const l=PYB.find(x=>x[0]==p);if(l)return l[1];const[a,b]=p.split('-');return!b||a==b?a+'평':b=='999'?a+'평 이상':a+'평대'};
function dLabel(){const g=(l,v)=>(l.find(x=>x[0]==v)||[])[1];return[DQ.z=='all'?'압구정 전체':DQ.z+'구역',dGrp(DQ.c)?DQ.c.slice(0,-1)+' 전체':DQ.c,DQ.p&&dPyT(DQ.p),DQ.a&&dAmtT(DQ.a),DXN[DQ.x],DQ.t=='a'?askDay()+' 조사':g(DPER,DQ.m)].filter(Boolean).join(' · ')}
function dKpi(a){const K=(t,v,s)=>`<div><small>${t}</small><b>${v}</b><span>${s||''}</span></div>`,d=a.filter(r=>r.k=='d'&&!r.x&&r.amt),p=a.filter(r=>r.k=='p'),y=a.filter(r=>r.k=='y'&&!r.x&&r.amt),dead=a.filter(r=>r.k=='d'&&r.x).length,rg=l=>{const v=l.map(r=>r.amt);const l1=Math.min(...v),h1=Math.max(...v);return!v.length?'-':l1==h1?f2(l1):`${f2(l1)}~${f2(h1)}`},av=(l,k)=>f2(avg(l.map(r=>r[k]).filter(Boolean)));
 if(DQ.x=='dead')return'';
 if(DQ.t=='p'||DQ.x=='wait'){const o=p.filter(r=>r.o[4]=='ok'),l=p.map(r=>r.dt).sort().pop();return`<div class="kpi four">${K('허가',f(o.length)+'건','아파트와 상가 포함')}${K('불허가 · 취소',p.length-o.length+'건',`기록된 처분 ${p.length}건 중`)}${K('계약 신고 전',p.filter(r=>r.w).length+'건','허가 뒤 120일 안, 추정')}${K('가장 최근 처분일',l?sd8(l):'-','강남구 처분일 기준')}</div>`}
 if(DQ.t=='a'){const g=a.filter(r=>r.g!=null),lo=g.filter(r=>r.g<0).length;return`<div class="kpi four">${K('조사한 단지·평형',a.length+'개','단지·평형마다 최저값 하나')}${K('최저호가 (억)',rg(a),'최저~최고')}${K('환산 시세보다 낮은 평형',g.length?`${lo}/${g.length}개`:'-','최근 거래로 계산한 시세')}${K('평균 지분평당가',av(a,'jp')+'억','최저호가 기준')}</div>`}
 if(DQ.t=='y')return`<div class="kpi four">${K('매매약정',y.length+'건','국토부 신고 전')}${K('약정가 (억)',rg(y),'최저~최고')}${K('평균 지분평당가',av(y,'jp')+'억','')}${K('평균 공시가배수',av(y,'gm')+'배','공시가 26.1.1 기준')}</div>`;
 return`<div class="kpi four">${K('실거래',f(d.length)+'건',dead?`해제 ${dead}건은 따로 집계`:'해제된 거래 없음')}${K('매매가 (억)',rg(d),d.length?`최저~최고, 평균 ${av(d,'amt')}`:'')}${K('평균 지분평당가',av(d,'jp')+(d.length?'억':''),'대지지분 1평 값')}${K('평균 공시가배수',av(d,'gm')+(d.some(r=>r.gm)?'배':''),'2025년 이후 계약만')}</div>`}
/* 단지와 평형을 고르면 나오는 요약 : 마지막 실거래 · 환산 시세 · 최저호가 · 약정 */
function dOne(){if(!DQ.c||dGrp(DQ.c)||!DQ.p||DQ.p.includes('-'))return'';const py=+DQ.p,k=DQ.c+'|'+py,a=DR().filter(r=>r.nm==DQ.c&&r.py==py),d=a.filter(r=>r.k=='d'&&!r.x).sort((x,y)=>y.dt.localeCompare(x.dt)),z=(d[0]||a[0]||{}).z;if(!z)return'';
 const l=d.find(r=>!reReport(r.o))||d[0],y=a.filter(r=>r.k=='y'&&!r.x).sort((x,q)=>q.dt.localeCompare(x.dt)||(q.o[15]||0)-(x.o[15]||0))[0],q=AK().find(o=>o.k==k),n3=d.filter(r=>r.dt>IN.shift(D.asof,-1096)).length,e=q?q.e:n3>=2?EST().est(k,0):null,ld=l&&l.o[9],K=(t,v,s)=>`<div><small>${t}</small><b>${v}</b><span>${s||''}</span></div>`;
 return`<div class="one"><h3>${DQ.c} ${py}평<small>${z}구역${ld?` · 대지지분 ${f2(ld)}평`:''}${l&&l.o[11]?` · 전용 ${f(l.o[11])}㎡`:''}</small></h3><div class="kpi four">${K('마지막 실거래',l?f2(l.amt)+'억':'-',l?sd8(l.dt)+(l.fl?` · ${l.fl}층`:''):'')}${K('오늘 환산 시세',e?f2(e)+'억':'거래 부족','최근 거래로 계산한 추정')}${K('최저호가',q?f2(q.ask)+'억':'자료 없음',q?askDay()+' 조사':'')}${K('매매약정',y?f2(y.amt)+'억':'없음',y?sd8(y.dt)+' 약정':'등록된 약정 기준')}</div><div class="btns"><button type="button" id="oc">총 투자금액 계산</button><button type="button" id="oz">동·대지지분까지 고르기</button><button type="button" data-go="${z}">${z}구역 진행상황</button></div></div>`}
function dRow(r){const a=r.k!='p',nm=`${r.nm}${r.py?' '+r.py+'평':''}`,fl=[r.dg?r.dg+'동':'',r.fl?r.fl+'층':''].filter(Boolean).join(' '),lk=r.ns.length==1&&dCx('all').includes(r.ns[0]);
 return`<tr class="${r.x?'x':''}"><td data-f="${fl?' · '+fl:''}">${sd8(r.dt)}</td><td><span class="kn ${r.k}">${DKN[r.k]}</span></td><td>${lk?`<button type="button" class="nm" data-c="${r.ns[0]}" data-y="${r.py||''}" data-z="${r.z}">${nm}</button>`:`<b>${nm}</b>`} <small>${ZN[r.z]||''}</small></td><td>${fl||'-'}</td><td>${a?`<b>${f2(r.amt)}</b>`:'<small>-</small>'}</td><td>${r.v==null?'<small>-</small>':`<b class="${cls(r.v)}">${r.v>0?'▲':r.v<0?'▼':''}${f2(Math.abs(r.v))}</b>`}</td><td>${f2(r.jp)}</td><td>${f2(r.gm)}</td><td>${r.st||''}${r.high?'<span class="hi" style="margin-left:0">신고가</span>':''}</td></tr>`}
function dDraw(){
 const a=dSort(dFilter(DQ),DQ.s),hidP=(DQ.p||DQ.a)&&!DQ.t&&!DQ.x,H=[['new','날짜','old'],['','종류'],['','단지 · 평형'],['','동 · 층'],['hi','금액(억)','lo'],['','직전 대비'],['jl','지분평당가'],['gl','공시가배수'],['','비고']],hasY=a.some(r=>r.k=='y');
 $('#dRes').innerHTML=dOne()+`<div class="rs"><b>${f(a.length)}건</b><span>${dLabel()}</span><span class="r">${dQS(DQ)?'<button type="button" class="lk" id="dx">조건 지우기</button>':''}${a.length?'<button type="button" class="lk" id="dj">목록 바로 보기</button>':''}<button type="button" class="lk" id="dl">이 조회 주소 복사</button></span></div>${a.length?dKpi(a)+'<div id="ch"></div><div id="viz"></div><h2 class="lt" id="dlh">검색 결과 목록<small>'+f(a.length)+'건 · 단지 이름을 누르면 그 평형의 가격 흐름이 나옵니다</small></h2><div id="dls"></div>':'<p class="note">조건에 맞는 기록이 없습니다. 기간을 늘리거나 금액, 평형 조건을 풀어 보세요.</p>'}
 <p class="note">${hidP?'허가 자료에는 평형과 금액이 없어 이 조건에서는 토지거래허가가 빠집니다. ':''}금액 단위는 억입니다. 직전 대비는 같은 단지·평형의 직전 거래와 비교한 차이이고, 해제된 거래와 해제 후 재신고된 거래는 비교에서 뺐습니다. 신고가는 2006년 이후 이 자료 기준이며, 층과 향 차이는 반영하지 않습니다. 허가의 "계약 신고 전"은 같은 구역·단지의 계약과 날짜로 짝지은 추정입니다.${hasY?' '+PNOTE:''}${DQ.t=='a'?' '+askSrc()+' 최저호가의 직전 대비는 앞선 조사와 비교한 차이입니다.':''}</p>`;
 const list=()=>{const el=$('#dls');if(!el)return;el.innerHTML=`<table class="dq"><tbody><tr>${H.map(([k,t,k2])=>`<th class="${k&&(DQ.s==k||DQ.s==k2)?'s':''}">${k?`<button type="button" data-s="${k}" data-r="${k2||''}">${t}${DQ.s==k?(k=='new'||k=='hi'?' ↓':' ↑'):k2&&DQ.s==k2?' ↑':''}</button>`:t}</th>`).join('')}</tr>${a.slice(0,DN).map(dRow).join('')}</tbody></table>${a.length>DN?`<button type="button" class="more" id="dmr">${f(Math.min(50,a.length-DN))}건 더 보기 (남은 ${f(a.length-DN)}건)</button>`:''}`};list();
 if($('#ch')){const de=a.filter(r=>r.k=='d'),pl=a.filter(r=>r.k=='y'&&!r.x&&r.amt&&r.py);
  dViz(a);if(DQ.c&&!dGrp(DQ.c)&&DQ.t!='p'&&DQ.t!='a'&&(de.some(r=>!r.x&&r.amt&&r.py)||pl.length)){CHP=DQ.m=='0'?'y':'m';dealChart(de.map(r=>r.o),DQ.c+(DQ.p?' '+((PYB.find(x=>x[0]==DQ.p)||[])[1]||DQ.p+'평'):''),pl.map(r=>r.o))}}
 $('#dRes').onclick=e=>{e.target.closest('#dls')&&e.stopPropagation();const n=e.target.closest('.nm'),s=e.target.closest('[data-s]');
  if(n){DQ={...DQ,z:Z.includes(n.dataset.z)?n.dataset.z:'all',c:n.dataset.c,p:n.dataset.y,a:'',x:'',t:'',s:'new',m:+DQ.m&&+DQ.m<36?'36':DQ.m};dSync();$('#dRes').scrollIntoView({block:'start'});return}
  if(s){DQ.s=DQ.s==s.dataset.s&&s.dataset.r?s.dataset.r:s.dataset.s;dSync();return}
  if(e.target.id=='dmr'){DN+=50;list()}else if(e.target.id=='dj')$('#dlh').scrollIntoView({block:'start',behavior:'smooth'});else if(e.target.id=='dx'){DTX='';$('#uq').value='';DQ={...DQ0};dSync()}else if(e.target.id=='dl')copyText(location.href,e.target);
  else if(e.target.id=='oc'){const z=Z.find(z=>dCx(z).includes(DQ.c));AK().some(o=>o.k==DQ.c+'|'+DQ.p)?openCalc(z,DQ.c,+DQ.p):go(z,'s4')}
  else if(e.target.id=='oz')openZoneDeals(Z.find(z=>dCx(z).includes(DQ.c)),DQ.c,+DQ.p)}}
function dBars(lb,C,col,tip,o={}){const W=o.W||(innerWidth<700?560:1080),H=o.H||220,L=34,mx=Math.max(4,...C.flat()),tk=nice(0,mx),hi=tk[tk.length-1],g=(W-L-8)/lb.length,y=v=>16+(H-46)*(1-v/hi),n=C.length,bw=Math.min(26,g*(n>1?.36:.62)),step=Math.ceil(lb.length/(W<700?8:16));
 let s=tk.map(v=>`<line x1="${L}" x2="${W-8}" y1="${y(v)}" y2="${y(v)}" class="grid"/>`+T(L-8,y(v)+4,v,'end')).join('');
 lb.forEach((l,i)=>{const cx=L+g*(i+.5);C.forEach((c,j)=>{const v=c[i],x=cx-(n*bw+(n-1)*2)/2+j*(bw+2);if(v)s+=`<rect x="${x}" y="${y(v)}" width="${bw}" height="${y(0)-y(v)}" fill="${typeof col[j]=='function'?col[j](i):col[j]}"/>`+(lb.length<=14||o.lab?T(x+bw/2,y(v)-5,v,'middle','sm'):'')});if((lb.length-1-i)%step==0||o.all)s+=T(cx,H-8,l);s+=`<rect class="hit" x="${cx-g/2}" y="0" width="${g}" height="${H-26}" data-tip="${tip(i)}"/>`});
 return`<div class="cw t"><svg viewBox="0 0 ${W} ${H}" role="img">${s}</svg></div>`}

/* ───── 2. 구역별 인사이트 ───── */
const DZS=()=>D._dzs||(D._dzs=Z.map(z=>{const a=DR().filter(r=>r.z==z&&r.dt>dFrom('12')),d=a.filter(r=>r.k=='d'&&!r.x&&r.amt).sort((x,y)=>y.dt.localeCompare(x.dt)),b=IN.shift(D.asof,-90),p=a.filter(r=>r.k=='p'&&!r.x),y=DR().filter(r=>r.k=='y'&&r.z==z&&!r.x),g={};
 d.forEach(r=>{if(r.py)(g[r.nm+'|'+r.py]=g[r.nm+'|'+r.py]||[]).push(r)});const top=Object.values(g).sort((x,q)=>q.length-x.length||q[0].dt.localeCompare(x[0].dt))[0];
 return{z,d,n:d.length,n90:d.filter(r=>r.dt>b).length,p:p.length,p90:p.filter(r=>r.dt>b).length,w:p.filter(r=>r.w).length,y,up:d.filter(r=>r.v>0).length,dn:d.filter(r=>r.v<0).length,eq:d.filter(r=>r.v===0).length,hi:d.filter(r=>r.high).length,top,lo:d.reduce((m,r)=>!m||r.amt<m.amt?r:m,null),jp:avg(d.map(r=>r.jp).filter(Boolean)),gm:avg(d.map(r=>r.gm).filter(Boolean)),ld:d.filter(r=>!reReport(r.o))[0]||d[0]}}));
const dSplit=(up,eq,dn)=>{const n=up+eq+dn;if(!n)return'<p class="note">직전 거래와 비교할 수 있는 거래가 없습니다.</p>';const b=(v,c,t)=>v?`<i style="flex:${v};background:${c}">${v/n>.09?v+'건':''}</i>`:'';return`<div class="sp" role="img" aria-label="오른 거래 ${up}건, 같은 금액 ${eq}건, 내린 거래 ${dn}건">${b(up,'var(--mup)')}${b(eq,'var(--line)')}${b(dn,'var(--mdn)')}</div><div class="spk"><span>직전보다 오른 거래 ${up}건</span>${eq?`<span>같음 ${eq}건</span>`:''}<span>내린 거래 ${dn}건</span></div>`};
function dZone(){const S=DZS(),N=S.reduce((s,o)=>s+o.n,0),mx=(k,l=S)=>l.reduce((a,b)=>b[k]>a[k]?b:a),J=S.filter(o=>o.jp&&o.n>=3),jl=J.length?J.reduce((a,b)=>b.jp<a.jp?b:a):null,n1=mx('n'),w1=mx('w'),lo=S.filter(o=>o.lo).reduce((a,b)=>b.lo.amt<a.lo.amt?b:a).lo;
 const A=(q,b,s,c='')=>`<div><small>${q}</small><b class="${c}">${b}</b><span>${s}</span></div>`,who=r=>`${r.nm} ${r.py||'-'}평`;
 const say=o=>{const t=[];if(!o.n)t.push('최근 12개월 신고된 거래가 없습니다.');else{t.push(`압구정 전체 거래의 <b>${Math.round(o.n/N*100)}%</b>가 이 구역에서 나왔습니다.`);const c=o.up+o.dn;if(c>=5)t.push(o.dn>o.up*1.3?`직전보다 <b>내린 거래가 더 많습니다</b>.`:o.up>o.dn*1.3?`직전보다 <b>오른 거래가 더 많습니다</b>.`:'오른 거래와 내린 거래가 비슷합니다.')}
  if(o.w)t.push(`허가를 받고 아직 계약 신고가 안 보이는 건이 <b>${o.w}건</b> 있어 실거래가가 더 나올 수 있습니다.`);if(o.n&&o.n<8)t.push('건수가 적어 참고용입니다.');return t.join(' ')};
 $('#dv').innerHTML=`<div class="ans">${A('가장 많이 거래된 구역',n1.z+'구역',`최근 12개월 ${n1.n}건`)}${jl?A('지분평당가가 가장 낮은 구역',jl.z+'구역',`평균 ${f2(jl.jp)}억`):''}${A('계약 신고를 기다리는 허가',w1.z+'구역',`${w1.w}건으로 가장 많음 (추정)`)}${A('가장 낮은 금액의 실거래',f2(lo.amt)+'억',`${lo.z}구역 ${who(lo)} · ${sd8(lo.dt)}`,'n')}</div>
 <div class="six">${S.map(o=>`<div class="zcard"><h3>${o.z}구역<small>${apt(o.z)}</small></h3><p class="say2">${say(o)}</p>${dSplit(o.up,o.eq,o.dn)}
 <dl><dt>실거래</dt><dd>${o.n}건 <small>최근 90일 ${o.n90}건</small></dd><dt>토지거래허가</dt><dd>${o.p}건 <small>최근 90일 ${o.p90}건</small></dd><dt>매매약정</dt><dd>${o.y.length?`${o.y.length}건 <small>${(v=>v.length?f2(Math.min(...v))+(Math.max(...v)>Math.min(...v)?'~'+f2(Math.max(...v)):'')+'억':'')(o.y.map(r=>r.amt).filter(Boolean))}</small>`:'없음'}</dd>
 <dt>평균 지분평당가</dt><dd>${o.jp?f2(o.jp)+'억':'-'}</dd><dt>평균 공시가배수</dt><dd>${o.gm?f2(o.gm)+'배':'-'}</dd><dt>가장 많이 거래된 평형</dt><dd>${o.top?o.top.length>1?`${who(o.top[0])} <small>${o.top.length}건</small>`:'<small>한 건씩 거래</small>':'-'}</dd><dt>가장 낮은 실거래</dt><dd>${o.lo?`${f2(o.lo.amt)}억 <small>${who(o.lo)}</small>`:'-'}</dd><dt>가장 최근 실거래</dt><dd>${o.ld?`${f2(o.ld.amt)}억 <small>${who(o.ld)} · ${sd8(o.ld.dt)}</small>`:'-'}</dd></dl>
 <div class="btns"><button type="button" data-dq="z=${o.z}">${o.z}구역 거래 모두 보기</button><button type="button" data-go="${o.z}">진행상황과 분담금</button></div></div>`).join('')}</div>
 <p class="note">최근 12개월 기준이며 해제된 거래는 뺐습니다. 가장 최근 실거래는 해제 후 재신고를 뺀 거래입니다. 매매약정은 지금 등록된 것 전부입니다. 직전 대비는 같은 단지·평형의 직전 거래와 비교한 것으로 층과 향 차이는 반영하지 않습니다. 지분평당가와 공시가배수 평균은 그 기간에 팔린 평형 구성에 따라 달라집니다. ${PNOTE}</p>`}

/* ───── 3. 인포그래픽 ───── */
const dWon=x=>{const n=Math.round(x),j=Math.floor(n/1e4);return(j?j+'조 ':'')+(n%1e4?f(n%1e4)+'억':j?'':'0억')};
function dInfo(){const z=IGZ,zn=z=='all'?'압구정':z+'구역',inz=r=>z=='all'||r.z==z,fr=dFrom('12'),d=DR().filter(r=>r.k=='d'&&!r.x&&r.amt&&inz(r)&&r.dt>fr),sum=d.reduce((s,r)=>s+r.amt,0),hi=d.reduce((m,r)=>!m||r.amt>m.amt?r:m,null),lo=d.reduce((m,r)=>!m||r.amt<m.amt?r:m,null),who=r=>`${r.nm} ${r.py||'-'}평`,K=(t,v,s)=>`<div><small>${t}</small><b>${v}</b><span>${s}</span></div>`;
 const bar=zoneBar('nz',z,'전체'),bind=()=>{$('#nz').onclick=e=>{const k=e.target.dataset.z;if(k){IGZ=k;dInfo()}};bindTips($('#dv'))};
 if(!d.length){$('#dv').innerHTML=bar+'<p class="note">최근 12개월 거래가 없습니다. 다른 구역을 골라 보세요.</p>';return bind()}
 // 평형대별 금액 범위
 const B=[[0,30,'20평대'],[30,40,'30평대'],[40,50,'40평대'],[50,60,'50평대'],[60,70,'60평대'],[70,999,'70평 이상']].map(b=>({t:b[2],a:d.filter(r=>r.py>=b[0]&&r.py<b[1]).map(r=>r.amt)})).filter(b=>b.a.length),mx=Math.max(...d.map(r=>r.amt)),mn=Math.floor(Math.min(...d.map(r=>r.amt))/10)*10,x=v=>(v-mn)/((mx-mn)||1)*99;
 const rng=B.map(b=>{const l=Math.min(...b.a),h=Math.max(...b.a),m=avg(b.a),one=l==h||x(h)-x(l)<(innerWidth<700?52:16);return`<div><span class="k">${b.t}<small>${b.a.length}건</small></span><span class="tr"><i class="bd" style="left:${x(l)}%;width:${Math.max(.8,x(h)-x(l))}%"></i><i class="av" style="left:${x(m)}%"></i>${one?`<span ${x(l)<50?`style="left:${x(l)}%"`:`class="r" style="left:${x(h)}%"`}>${l==h?f2(l):f2(l)+'~'+f2(h)}</span>`:`<span style="left:${x(l)}%">${f2(l)}</span><span class="r" style="left:${x(h)}%">${f2(h)}</span>`}</span><span class="v">평균 ${f2(m)}억</span></div>`}).join('');
 // 금액대
 const bk=[];for(let v=Math.floor(lo.amt/10)*10;v<=hi.amt;v+=10)bk.push(v);const last=Math.min(bk[bk.length-1],150),bs=bk.filter(v=>v<=last),hc=bs.map(v=>d.filter(r=>r.amt>=v&&(v==last&&hi.amt>=v+10||r.amt<v+10)).length),pk=hc.indexOf(Math.max(...hc)),bn=v=>v==last&&hi.amt>=v+10?v+'억 이상':v+'억대';
 // 구역별 또는 단지별
 const gp=[...new Set(d.map(r=>r.nm))].map(n=>[n,d.filter(r=>r.nm==n).length]);gp.sort((a,b)=>b[1]-a[1]);const gm=gp[0][1];
 // 저층
 const lf=IS().M.R.lo,low=(1+lf)*100,I=IS(),Q=IN.queue(D,I.pl),cv=Math.round(Q.conv*100);
 const all=DR().filter(r=>r.k=='d'&&!r.x&&inz(r)),ys=[];for(let y=2006;y<=+D.asof.slice(0,4);y++)ys.push(y);const yc=ys.map(y=>all.filter(r=>r.dt.startsWith(y)).length),ym=yc.indexOf(Math.max(...yc)),W=innerWidth<700?360:520;
 const ms=[];for(let m=IN.addM(D.asof.slice(0,7),-11);m<=D.asof.slice(0,7);m=IN.addM(m,1))ms.push(m);const pm=DR().filter(r=>r.k=='p'&&!r.x&&inz(r)),MC=[ms.map(m=>pm.filter(r=>r.dt.startsWith(m)).length),ms.map(m=>all.filter(r=>r.dt.startsWith(m)).length)],one=innerWidth<700;
 $('#dv').innerHTML=bar+`<div class="ig"><div class="w big"><h3>최근 12개월 ${zn}에서<br><em>${f(d.length)}건</em>, 모두 <em>${dWon(sum)}</em>이 거래됐습니다</h3><p>${sd8(IN.shift(fr,1))} ~ ${sd8(D.asof)} 계약, 해제된 거래 제외</p><div class="kpi four">${K('평균 매매가',f2(sum/d.length)+'억','전체 평형 평균')}${K('가장 높은 금액',f2(hi.amt)+'억',who(hi))}${K('가장 낮은 금액',f2(lo.amt)+'억',who(lo))}${K('신고가 거래',d.filter(r=>r.high).length+'건','같은 단지·평형 기준')}</div></div>
 <div class="w" id="im"></div>
 <div class="w"><h3>어디서, 어떤 평형이, 어떻게 팔렸나?</h3><p>실거래 ${f(d.length)}건을 셋으로 나눠 보았습니다</p>${dPies(d,z,'d').replace(/button type="button" data-pf="[^"]*"/g,'div').replace(/<\/button>/g,'</div>')}</div>
 <div class="w"><h3>얼마면 몇 평을 샀을까?</h3><p>평형대마다 실제로 거래된 가장 낮은 금액과 가장 높은 금액 (억)</p><div class="pr2">${rng}</div><p class="note">진한 세로선이 평균입니다. 같은 평형대라도 구역, 대지지분, 층과 한강 조망에 따라 차이가 큽니다.</p></div>
 <div><h3>어느 금액대가 많이 팔렸나?</h3><p>${bn(bs[pk])} 거래가 ${hc[pk]}건으로 가장 많았습니다 (가로는 10억 단위)</p>${dBars(bs.map(v=>v+(bs.length>9?'':'억')+(v==last&&hi.amt>=v+10?'+':'')),[hc],[i=>i==pk?'var(--num)':'var(--l3)'],i=>`${bn(bs[i])} ${hc[i]}건`,{W,H:270,lab:1,all:1})}</div>
 <div><h3>어느 단지가 많이 팔렸나?</h3><p>${dGa(gp[0][0])} ${gm}건으로 가장 많았습니다</p><div class="hb">${gp.slice(0,7).map(([t,n],i)=>`<span class="s">${t}</span><u class="${i?'':'t'}" style="width:${n/gm*100}%"></u><span><b>${n}건</b> <small>${Math.round(n/d.length*100)}%</small></span>`).join('')}</div><p class="note">단지마다 세대수가 달라 건수만으로 인기를 비교하기는 어렵습니다.</p></div>
 <div class="w"><h3>토지거래허가와 실거래, 달마다 얼마나 나왔나?</h3><p>허가가 먼저 나오고 계약 신고가 뒤따릅니다</p>${legend([['토지허가','var(--mup)','sq'],['실거래','var(--mdn)','sq']])}${dBars(ms.map(m=>+m.slice(5)+'월'),MC,['var(--mup)','var(--mdn)'],i=>`${ms[i].replace('-','년 ')}월\n토지허가 ${MC[0][i]}건\n실거래 ${MC[1][i]}건`,{W:one?420:1080,all:1})}<p class="note">최근 두 달의 실거래는 신고가 덜 끝나 적게 보일 수 있습니다.</p></div>
 <div><h3>허가를 받으면 모두 계약될까?</h3><p>압구정 전체, 허가 뒤 120일이 지난 ${Q.ripe}건 기준</p><div class="wf"><div class="g" role="img" aria-label="허가 100건 중 약 ${cv}건이 계약">${Array.from({length:100},(_,i)=>`<i class="${i<cv?'o':''}"></i>`).join('')}</div><div><b>100건 중 ${cv}건</b><p>계약 신고로 이어짐</p><b>${Q.lag}일</b><p>허가에서 계약까지 (중간값)</p></div></div><p class="note">같은 구역·단지에서 허가일 뒤 120일 안의 첫 계약을 짝지은 추정입니다.</p></div>
 <div><h3>1~3층은 얼마나 쌀까?</h3><p>압구정 전체, 최근 3년 같은 단지·평형끼리 비교</p><div class="flr"><div><i class="t" style="height:${Math.min(100,low)*1.6}px">${low.toFixed(1)}</i><span>1~3층</span></div><div><i style="height:160px">100</i><span>4층 이상</span></div></div><p class="note">4층 이상을 100으로 보았을 때의 평균값이며, 실제 차이는 동과 향, 조망에 따라 다릅니다.</p></div>
 <div class="w"><h3>20년 동안 거래는 얼마나 있었나?</h3><p>${zn} 거래가 가장 많았던 해는 ${ys[ym]}년, ${f(yc[ym])}건입니다</p>${dBars(ys.map(y=>String(y).slice(2)),[yc],[i=>i==ys.length-1||i==ym?'var(--num)':'var(--l3)'],i=>`${ys[i]}년 ${yc[i]}건`,{W:one?620:1080,H:260,lab:1,all:1})}<p class="note">${ys[ys.length-1]}년은 아직 신고가 끝나지 않았습니다. 해제된 거래는 뺐습니다.</p></div></div>
 <div class="btns"><button type="button" data-dq="${z=='all'?'':'z='+z}">${zn} 거래 직접 찾아보기</button><button type="button" data-go="deal-zone">구역별 인사이트 보기</button></div>`;
 const im=()=>{$('#im').innerHTML=`<h3>${z=='all'?'구역':'단지'}과 평형으로 보는 실거래</h3><p>최근 12개월 · 칸을 누르면 그 거래 목록이 나옵니다</p>${dSay(d,z,'d')}${dMx(d,z,'d')}<p class="note">진할수록 값이 큽니다. "평형 없음"은 그 평형대 세대가 없다는 뜻입니다. 오른 거래 비율은 붉을수록 오른 거래, 푸를수록 내린 거래가 많습니다.</p>`};im();
 $('#im').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.mk){MXK=b.dataset.mk;im();$(`#im [data-mk="${MXK}"]`).focus({preventScroll:true})}else if(b.dataset.mz)dealOpen({z:b.dataset.mz,c:b.dataset.mc,p:b.dataset.mp,t:'d'})};bind()}

/* ───── 검색창 : "신현대9차 35평", "3구역 40평대", "50억 이하", "신고가" 처럼 말로 찾기 ───── */
const dGa=w=>{const c=w.charCodeAt(w.length-1)-44032;return w+(c>=0&&c%28?'이':'가')};
const dGrp=c=>c.endsWith('*');
const dAmtT=a=>{const l=DAMT.find(x=>x[0]==a);if(l)return l[1];const[x,y]=dRange(a),i=y%1>0,n=v=>f(Math.floor(v))+'억';return y>=9999?n(x)+' 이상':!x?n(y)+(i?' 이하':' 미만'):i?n(x)+'~'+n(y):n(x)+(y-x==10?'대':'~'+n(y)+' 미만')};
function dText(t){const o={...DQ0},cx=dCx('all'),bad=[];let s=' '+t.replace(/압구정|아파트|재건축|거래|매물|찾기|검색/g,' ').replace(/구현대/g,'현대').replace(/\s*~\s*/g,'~').replace(/(\d)\s+(구역|평|억|차)/g,'$1$2').replace(/([가-힣])\s+(\d+차)/g,'$1$2')+' ';
 const eat=(re,fn)=>{s=s.replace(re,(...m)=>{fn(...m);return' '})};
 eat(/([1-6])구역/,(_,z)=>o.z=z);
 eat(/(\d+)(?:억)?~(\d+)억/,(_,a,b)=>o.a=a+'-'+b+'.01');eat(/(\d+)억\s*(대|이하|미만|이상|초과|까지|부터)?/,(_,n,w)=>{n=+n;o.a=w=='대'?n+'-'+(n+10):w=='미만'?'0-'+n:/이상|초과|부터/.test(w||'')?n+'-9999':'0-'+n+'.01'});
 eat(/(\d+)평(대)?(\s*이상)?/,(_,n,d,u)=>{n=+n;o.p=u?n+'-999':d?(n<30?'0-29':n>=60?'60-999':n+'-'+(n+9)):String(n)+'-'+n});
 eat(/최저호가|호가/,()=>o.t='a');eat(/매매약정|약정/,()=>o.t='y');eat(/토지거래허가|토지허가|허가/,()=>o.t='p');eat(/실거래가?/,()=>o.t='d');eat(/신고가/,()=>o.x='high');eat(/매매해제|해제/,()=>o.x='dead');eat(/내린|하락/,()=>o.x='dn');
 s.trim().split(/\s+/).filter(Boolean).forEach(w=>{if(o.c){bad.push(w);return}if(cx.includes(w))o.c=w;else if(cx.some(c=>c.startsWith(w)))o.c=w+'*';else{const h=cx.filter(c=>c.includes(w));h.length==1?o.c=h[0]:bad.push(w)}});
 if(o.c&&!dGrp(o.c)){const z=Z.find(z=>dCx(z).includes(o.c));if(o.z=='all'&&z)o.z=z;const m=o.p.match(/^(\d+)-\1$/);if(m)o.p=dPy(o.c).includes(+m[1])?m[1]:o.p;o.m='36'}
 if(o.x)o.t='';return{o,bad}}
function dSearch(t){const{o,bad}=dText(t);DQ=o;DN=30;DMSG=bad.length?`"${esc(bad.join(' '))}"은(는) 찾지 못해 나머지 조건으로 검색했습니다. 단지 이름, 평형, 구역, 금액으로 입력해 보세요.`:'';DTX=t}
let DMSG='',DTX='';

/* ───── 매트릭스 · 원그래프 · 막대그래프 (검색 조건을 그대로 따른다) ───── */
const DB=[[0,30,'20평대','0-29'],[30,40,'30평대','30-39'],[40,50,'40평대','40-49'],[50,60,'50평대','50-59'],[60,999,'60평 이상','60-999']];
const MXM={d:[['n','거래 건수'],['av','평균 매매가'],['lo','최저 매매가'],['jp','지분평당가'],['gm','공시가배수'],['up','오른 거래 비율']],y:[['n','약정 건수'],['av','평균 약정가'],['lo','최저 약정가'],['jp','지분평당가'],['gm','공시가배수']],a:[['lo','최저호가'],['g','시세 대비'],['jp','지분평당가']]};
let MXK='n';
const cxPy=(c,b)=>{const o=D._cp||(D._cp=(()=>{const m={};Z.forEach(z=>{const Q=D.zones[z];Q.u.split(';').forEach(u=>{const k=Q.b[u.split(',')[2]];const c=Q.n[k[0]].replace(/\(.*$/,'').replace('저층','').replace(/(\d)$/,'$1차');(m[c]=m[c]||new Set()).add(+k[3])})});return m})());return!o[c]||[...o[c]].some(p=>p>=b[0]&&p<b[1])};
function dMx(rows,z,kind){const L=MXM[kind],k=L.some(m=>m[0]==MXK)?MXK:L[0][0],R=z=='all'?Z.map(q=>({t:q+'구역',a:rows.filter(r=>r.z==q),has:b=>hasPy(q,b[0],b[1]),z:q})):dCx(z).map(c=>({t:c,a:rows.filter(r=>r.nm==c),has:b=>cxPy(c,b),z,c})).filter(r=>r.a.length);
 const val=a=>{if(!a.length)return null;const A=a.map(r=>r.amt);if(k=='n')return a.length;if(k=='av')return avg(A);if(k=='lo')return Math.min(...A);if(k=='up'){const c=a.filter(r=>r.v!=null&&r.v!==0);return c.length?c.filter(r=>r.v>0).length/c.length:null}return avg(a.map(r=>r[k]).filter(x=>x!=null))};
 const G=R.map(r=>DB.map(b=>{const a=r.a.filter(x=>x.py>=b[0]&&x.py<b[1]);return{v:val(a),n:a.length}})),vs=G.flat().filter(c=>c.v!=null).map(c=>c.v),lo=Math.min(...vs),hi=Math.max(...vs),ab=Math.max(...vs.map(Math.abs))||1;
 const bg=v=>k=='g'?`color-mix(in srgb,${v>0?'var(--pos)':'var(--neg)'} ${Math.round(8+Math.abs(v)/ab*42)}%,var(--card))`:k=='up'?`color-mix(in srgb,${v>.5?'var(--pos)':'var(--neg)'} ${Math.round(6+Math.abs(v-.5)*88)}%,var(--card))`:`color-mix(in srgb,var(--c2) ${Math.round(6+(v-lo)/((hi-lo)||1)*44)}%,var(--card))`,fm=v=>k=='n'?v+'건':k=='up'?Math.round(v*100)+'%':k=='g'?pc(v):f2(v)+`<em>${k=='gm'?'배':'억'}</em>`;
 return`<div class="seg sm mk">${L.map(([q,t])=>`<button type="button" data-mk="${q}" class="${q==k?'on':''}" aria-pressed="${q==k}">${t}</button>`).join('')}</div><div class="cw"><div class="mx m5${z=='all'?'':' cx'}"><span></span>${DB.map(b=>`<b>${b[2]}</b>`).join('')}${R.map((r,i)=>`<b class="rt">${r.t}</b>`+G[i].map((c,j)=>c.v==null?`<span class="em${r.has(DB[j])||c.n?'':' np'}">${c.n?'비교 없음':r.has(DB[j])?(kind=='a'?'매물 없음':kind=='y'?'약정 없음':'거래 없음'):'평형 없음'}</span>`:`<button type="button" data-mz="${r.z}" data-mc="${r.c||''}" data-mp="${DB[j][3]}" style="background:${bg(c.v)}"><strong>${fm(c.v)}</strong><small>${k=='n'?'':kind=='a'?c.n+'개 평형':c.n+'건'}</small></button>`).join('')).join('')}</div></div>`}
/* 원그래프 : 항목 [이름, 건수, 색, 검색조건] */
function dPie(t,items,unit='건'){const I=items.filter(x=>x[1]>0),n=I.reduce((s,x)=>s+x[1],0);if(!n)return'';const r=70,C=2*Math.PI*r;let a=0,s='';I.forEach(([nm,v,c])=>{const l=v/n*C,g=I.length>1?Math.min(2.5,l*.4):0,p=(a+l/2)/C*2*Math.PI-Math.PI/2;s+=`<circle cx="100" cy="100" r="${r}" fill="none" stroke="${c}" stroke-width="42" stroke-dasharray="${l-g} ${C-l+g}" stroke-dashoffset="${-a}" transform="rotate(-90 100 100)" data-tip="${nm} ${f(v)}${unit} (${Math.round(v/n*100)}%)"/>`;a+=l});
 const top=(I.filter(x=>x[0]!='그 밖').length?I.filter(x=>x[0]!='그 밖'):I).reduce((x,y)=>y[1]>x[1]?y:x);
 return`<div class="pie"><h4>${t}</h4><div class="pw"><svg viewBox="0 0 200 200" role="img" aria-label="${t}: ${I.map(x=>x[0]+' '+x[1]+unit).join(', ')}">${s}<text x="100" y="96" text-anchor="middle" class="pt1">${top[0]}</text><text x="100" y="120" text-anchor="middle" class="pt2">${Math.round(top[1]/n*100)}%</text></svg><ul>${I.map(([nm,v,c,q])=>`<li><${q?`button type="button" data-pf="${q}"`:'div'}><i style="background:${c}"></i><span>${nm}</span><b>${f(v)}${unit}</b><small>${Math.round(v/n*100)}%</small></${q?'button':'div'}></li>`).join('')}</ul></div></div>`}
const dRank=i=>`var(--q${[2,3,4,1,6,5][i]||5})`;
function dPies(rows,z,kind){const un=kind=='a'?'개':'건',P=[],cnt=k=>{const o={};rows.forEach(r=>o[r[k]]=(o[r[k]]||0)+1);return Object.entries(o).sort((a,b)=>b[1]-a[1])};
 if(z=='all')P.push(dPie('구역별 비중',Z.map(q=>[q+'구역',rows.filter(r=>r.z==q).length,`var(--q${q})`,'z='+q]),un));
 else{const c=cnt('nm'),h=c.slice(0,5),e=c.slice(5).reduce((s,x)=>s+x[1],0);P.push(dPie('단지별 비중',[...h.map(([n,v],i)=>[n,v,dRank(i),kind=='p'?'':'c='+n]),['그 밖',e,'var(--line)']],un))}
 if(kind!='p')P.push(dPie('평형대별 비중',DB.map((b,i)=>[b[2],rows.filter(r=>r.py>=b[0]&&r.py<b[1]).length,`color-mix(in srgb,var(--num) ${[22,42,62,82,100][i]}%,var(--card))`,'p='+b[3]]),un));
 if(kind=='a')P.push(dPie('환산 시세와 비교',[['더 낮음',rows.filter(r=>r.g<0).length,'var(--mdn)'],['더 높음',rows.filter(r=>r.g!=null&&r.g>=0).length,'var(--mup)'],['비교 자료 부족',rows.filter(r=>r.g==null).length,'var(--line)']],un));
 if(kind=='d'||kind=='y')P.push(dPie(kind=='y'?'직전 거래와 비교한 약정가':'직전 거래와 비교',[['올랐음',rows.filter(r=>r.v>0).length,'var(--mup)'],['같음',rows.filter(r=>r.v===0).length,'var(--c0)'],['내렸음',rows.filter(r=>r.v<0).length,'var(--mdn)',kind=='d'?'x=dn':'']]));
 if(kind=='p')P.push(dPie('허가 뒤 상황 (추정)',[['계약 신고됨',rows.filter(r=>r.st.startsWith('계약 신고됨')).length,'var(--q2)'],['계약 신고 전',rows.filter(r=>r.w).length,'var(--q3)','x=wait'],['그 밖',rows.filter(r=>!r.w&&!r.st.startsWith('계약 신고됨')).length,'var(--line)']]));
 return`<div class="pies">${P.join('')}</div>`}
function dHist(rows,wide){const A=rows.map(r=>r.amt),lo=Math.floor(Math.min(...A)/10)*10,mx=Math.max(...A),bs=[];for(let v=lo;v<=Math.min(mx,150);v+=10)bs.push(v);const l=bs[bs.length-1],over=mx>=l+10,c=bs.map(v=>A.filter(x=>x>=v&&(v==l&&over||x<v+10)).length),pk=c.indexOf(Math.max(...c)),nm=v=>v==l&&over?v+'억 이상':v+'억대';
 return{top:bs.filter((v,i)=>c[i]==c[pk]).map(nm).join(', '),n:c[pk],h:dBars(bs.map(v=>v+(v==l&&over?'+':'')),[c],[i=>i==pk?'var(--num)':'var(--l3)'],i=>`${nm(bs[i])} ${c[i]}건`,{W:innerWidth<700?360:wide?1080:520,H:270,lab:1,all:1})}}
/* 월별 또는 연도별 막대 */
function dTime(rows,kind,wide){const Y=DQ.m=='0'||DQ.m=='36'&&kind!='p',cut=Y?4:7,end=D.asof.slice(0,cut),ks=[];let st=(DQ.m=='0'?rows.reduce((m,r)=>r.dt<m?r.dt:m,'9'):IN.shift(dFrom(DQ.m),1)).slice(0,cut);if(!Y&&DQ.m=='0')st=st.slice(0,7);for(let k=st;k<=end;k=Y?String(+k+1):IN.addM(k,1))ks.push(k);if(!Y&&ks.length>3&&DQ.m!='0')ks.shift();if(ks.length<3)return null;
 const c=ks.map(k=>rows.filter(r=>r.dt.startsWith(k)).length),pk=c.indexOf(Math.max(...c)),nm=k=>Y?k+'년':`${k.slice(0,4)}년 ${+k.slice(5)}월`,b=ks.length>14;return{t:Y?'어느 해에 많았나?':'어느 달에 많았나?',top:ks.filter((k,i)=>c[i]==c[pk]).length>3?'여러 달':ks.filter((k,i)=>c[i]==c[pk]).map(nm).join(', '),n:c[pk],h:dBars(ks.map(k=>Y?k.slice(2):+k.slice(5)+'월'),[c],[i=>i==pk?'var(--num)':'var(--l3)'],i=>`${nm(ks[i])} ${c[i]}건`,{W:innerWidth<700?(b?520:360):wide?1080:520,H:270,lab:1,all:1}),y:Y}}
function dSay(rows,z,kind){const S=[],w=kind=='y'?'약정':'거래',g={};rows.forEach(r=>{if(!r.py)return;const b=DB.find(b=>r.py>=b[0]&&r.py<b[1]),k=(z=='all'?r.z+'구역':r.nm)+' '+b[2];(g[k]=g[k]||[]).push(r)});const E=Object.entries(g).sort((a,b)=>b[1].length-a[1].length);
 if(E.length>1&&E[0][1].length>1)S.push(`<b>${E[0][0]}</b>${dGa(E[0][0]).slice(-1)} ${E[0][1].length}건으로 가장 많이 ${kind=='y'?'약정됐습니다':'거래됐습니다'}. 평균 ${f2(avg(E[0][1].map(r=>r.amt)))}억입니다.`);
 const J=E.filter(e=>e[1].filter(r=>r.jp).length>=3).map(e=>[e[0],avg(e[1].map(r=>r.jp).filter(Boolean))]).sort((a,b)=>a[1]-b[1]);if(J.length>1)S.push(`대지지분 1평 값은 <b>${J[0][0]}</b>${dGa(J[0][0]).slice(-1)} 평균 ${f2(J[0][1])}억으로 가장 낮고, ${dGa(J[J.length-1][0])} ${f2(J[J.length-1][1])}억으로 가장 높습니다.`);
 const u=rows.filter(r=>r.v>0).length,d=rows.filter(r=>r.v<0).length;if(u+d>=5)S.push(`같은 평형의 직전 ${w}와 비교하면 <b>오른 ${w} ${u}건, 내린 ${w} ${d}건</b>입니다.`);
 return S.length?`<ul class="ins">${S.map(t=>`<li>${t}</li>`).join('')}</ul>`:''}
function dViz(a){const el=$('#viz');if(!el)return;const kind=DQ.t||(DQ.x=='wait'?'p':'d');if(DQ.x=='dead'||DQ.c&&!dGrp(DQ.c)){el.innerHTML='';return}
 const all=dFilter({...DQ,t:kind,p:''}).filter(r=>r.k==kind&&!r.x&&(kind=='p'||r.amt)),rows=a.filter(r=>r.k==kind&&!r.x&&(kind=='p'||r.amt));if(!rows.length){el.innerHTML='';return}
 const z=DQ.z,t=kind=='a'?null:dTime(rows,kind,kind=='p'),h=kind=='p'?null:dHist(rows,!t),nm={d:'실거래',p:'토지거래허가',y:'매매약정',a:'최저호가'}[kind],few=rows.length<10?' 건수가 적어 참고만 하세요.':'';
 el.innerHTML=`<div class="ig vz">${kind=='p'?'':`<div class="w"><h3>${z=='all'?'구역':'단지'}과 평형으로 보는 ${nm}</h3><p>칸을 누르면 그 조건으로 다시 검색합니다</p>${kind=='a'?'':dSay(rows,z,kind)}${dMx(all,z,kind)}<p class="note">${kind=='a'?'시세 대비는 최근 거래로 계산한 환산 시세와 비교한 값입니다. 여러 평형이 묶인 칸의 최저호가는 그중 가장 낮은 값입니다.':'진할수록 값이 큽니다. 오른 거래 비율은 붉을수록 오른 거래, 푸를수록 내린 거래가 많습니다. 해제된 거래는 뺐습니다.'} "평형 없음"은 그 평형대 세대가 없다는 뜻입니다.${z=='all'?'':' 해당 자료가 없는 단지는 뺐습니다.'}${few}</p></div>`}
 <div class="w"><h3>무엇이 많을까?</h3><p>${kind=='a'?`최저호가가 나온 ${rows.length}개 단지·평형`:`${nm} ${f(rows.length)}건`} · 항목을 누르면 좁혀서 볼 수 있습니다</p>${dPies(rows,z,kind)}</div>
 ${h?`<div class="${t?'':'w'}"><h3>어느 금액대가 많을까?</h3><p>${h.top}${kind=='a'?(h.top.endsWith('이상')?'이':'가'):' '+(kind=='y'?'약정이':'거래가')} ${h.top.includes(',')?'각 ':''}${h.n}${kind=='a'?'개':'건'}${kind=='a'?'로':'으로'} 가장 많습니다 (가로는 10억 단위)</p>${h.h}</div>`:''}${t?`<div class="${h?'':'w'}"><h3>${t.t}</h3><p>${dGa(t.top)} ${t.top.includes(',')||t.top=='여러 달'?'각 ':''}${t.n}건으로 가장 많습니다</p>${t.h}<p class="note">${kind=='d'&&!t.y?'최근 두 달은 신고가 덜 끝나 적게 보일 수 있습니다. ':''}${kind=='p'?'2025년 10월 23일 처분부터 기록했습니다.':''}</p></div>`:''}</div>`;
 bindTips(el);el.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.mk){MXK=b.dataset.mk;const x=el.querySelector('.cw')?.scrollLeft;dViz(a);const n=el.querySelector(`[data-mk="${MXK}"]`);if(n)n.focus({preventScroll:true});if(x)el.querySelector('.cw').scrollLeft=x;return}
  if(b.dataset.mz){DQ.z=b.dataset.mz;DQ.p=b.dataset.mp;if(b.dataset.mc)DQ.c=b.dataset.mc}else if(b.dataset.pf){const[k,v]=b.dataset.pf.split('=');DQ[k]=v}else return;DMSG='';dSync();$('#dRes').scrollIntoView({block:'start'})}}

/* 첫 화면에서 통합검색로 가는 칸 */
function dealTeaser(){const a=DR().filter(r=>r.dt>dFrom('12')),n=k=>a.filter(r=>r.k==k&&!r.x).length,l=k=>{const r=dSort(a.filter(r=>r.k==k&&!r.x),'new')[0];return r?`최근 ${sd8(r.dt)} ${r.nm}`:''},B=(q,t,v,s)=>`<button type="button" ${q}><small>${t}</small><b class="n">${v}</b><span>${s}</span></button>`;
 return`<section id="teaser"><div class="ti"><h2>압구정 통합검색</h2><span>여섯 구역, 최근 12개월</span></div><div class="ans">${B('data-dq="t=d"','실거래가',f(n('d'))+'건',l('d'))}${B('data-dq="t=p"','토지거래허가',f(n('p'))+'건',l('p'))}${B('data-dq="t=y"','매매약정',f(n('y'))+'건',l('y'))}${B('data-go="deal-info"','거래 인포그래픽','그림으로 보기','얼마면 몇 평을 샀을까?')}</div></section>`}
