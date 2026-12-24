/* 압구정 인사이드 데이타랩 · 데일리브리핑 / 가격 인사이트 / 세금·지위승계 화면 */
const ZN={1:'1구역',2:'2구역',3:'3구역',4:'4구역',5:'5구역',6:'6구역',기:'기타'},WD='일월화수목금토';
// 관리자용 : 주소 뒤에 ?admin 을 한 번 붙여 열면 이 기기에 기억하고, ?admin=off 로 끈다 (화면만 나누는 것이며 보안 기능은 아님)
const ADMIN=(()=>{const q=new URLSearchParams(location.search);try{if(q.has('admin'))q.get('admin')=='off'?localStorage.removeItem('admin'):localStorage.setItem('admin','1');return localStorage.getItem('admin')=='1'}catch(e){return q.has('admin')&&q.get('admin')!='off'}})();
const DISC=`<h2>유의사항 및 면책 고지</h2><ul>
<li><b>계산 결과의 성격</b> 이 사이트의 분담금, 총 투자금액, 세금 계산은 현행 세법과 2026년 12월 2일 국회를 통과한 개정 세법, 조합 공개 자료 등을 바탕으로 한 참고용 추정치입니다. 세액이나 분담금을 확정하는 자료가 아니며 법적 효력이 없습니다.</li>
<li><b>실제와 달라질 수 있는 부분</b> 세액은 취득·양도 시기, 세대 구성, 비과세·감면 요건에 따라, 분담금은 감정평가, 관리처분계획, 공사비 변동에 따라 달라집니다. 2027년 이후 세금은 시행령과 세부 요건이 정해지면서 바뀔 수 있습니다. 세대수와 층수는 인허가 과정에서 변경될 수 있습니다.</li>
<li><b>거래 자료</b> 실거래가와 토지거래허가는 공공기관이 공개한 신고 자료를 정리한 것으로 신고 지연, 정정, 해제로 바뀔 수 있습니다. 매매약정은 정식 계약 전 단계이므로 실제 계약 내용과 다를 수 있습니다.</li>
<li><b>오류 가능성</b> 자료를 모으고 계산하는 과정에서 사람이나 시스템(인공지능 포함)의 오류나 누락이 있을 수 있으며, 결과의 정확성·완전성·최신성을 보증하지 않습니다.</li>
<li><b>전문가 확인</b> 매수·매도 등 중요한 결정을 하시기 전에는 세무사 등 전문가와 상담하시고 국세청 홈택스, 해당 조합, 관할 구청에서 반드시 확인하시기 바랍니다.</li>
<li><b>책임 범위</b> 압구정 인사이드 공인중개사사무소는 고의 또는 중대한 과실이 있는 경우를 제외하고, 이 사이트의 자료와 계산 결과를 이용하거나 이를 근거로 판단하여 생긴 손해에 대해 책임을 지지 않습니다. 다만 중개계약에 따른 확인·설명 의무 등 법령에서 정한 책임은 이 고지로 제한되지 않습니다.</li></ul>`;
const FOOT='압구정 인사이드 공인중개사 사무소\n대표 오정훈\n📱 010 2132 0815';
const pc=(x,p=1)=>x==null||!isFinite(x)?'-':(x>0?'+':x<0?'−':'')+Math.abs(x*100).toFixed(p)+'%';
const cls=x=>x>0?'up':x<0?'down':'';
const zoneBar=(id,on,all='전체')=>`<div class="seg" id="${id}">${[['all',all],...Z.map(z=>[z,z+'구역'])].map(([k,t])=>`<button type="button" data-z="${k}" class="${k==on?'on':''}">${t}</button>`).join('')}</div>`;
const IS=()=>D._is||(D._is=(()=>{const M=IN.build(D);return{M,pl:IN.pipeline(D),est:IN.recentModel(M),bt:IN.backtest(M)}})());

/* ───────── 매매약정 ───────── */
const PNOTE='매매약정은 정식 계약 전 단계로, 실제 계약 때 금액 등 내용이 변경되거나 수정될 수 있습니다.';
// 약정가를 같은 단지·평형의 오늘 환산 시세와 비교
function pledgeGap(p){const e=IS().est.est(p[1]+'|'+p[3],parseInt(p[5])<=3);return{e,g:e&&p[6]?p[6]/e-1:null}}
function pledgeTable(a){return table(['약정일','구역','단지','평','동','층','약정가<br>(억)','직전 대비<br>(억)','지분<br>평당가','공시가<br>배수','상태','메모'],a.map(p=>{const q=p[6]!=null?pledgeBase(p):null;return tr([p[2],p[0],p[1],p[3]||'-',p[4]||'-',p[5]||'-',`<b>${p[6]==null?'-':p[6].toFixed(2)}</b>`,q?`<b class="${cls(q.v)}">${q.v>0?'▲':q.v<0?'▼':''}${f(Math.abs(q.v))}</b><br><small>${q.t} 대비</small>`:'-',f(p[11]),f(p[9]),p[7]||'-',esc(p[13])])}))+'<p class="note"><b>'+PNOTE+'</b> 아직 국토부에 신고된 거래가 아니며, 토지거래허가 결과나 사정에 따라 해지될 수도 있습니다.<br>직전 대비는 같은 단지·평형의 이전 약정과 실거래 중 더 최근 것과 비교한 차이이며, 해제 후 재신고된 거래는 비교 대상에서 뺐습니다. 층과 향 차이는 반영하지 않습니다.</p>'}

// 같은 단지·평형에서 이 약정일보다 앞선 약정과 실거래 중 가장 최근 것 (같은 날이면 약정 우선, 약정끼리는 나중 등록분)
function pledgeBase(p){const q=prevDeal(p).b;let b=null;D.pledges.forEach(o=>{if(o!==p&&o[1]==p[1]&&o[3]==p[3]&&o[6]&&o[2]<p[2]&&!/해지|취소/.test(o[7])&&(!b||o[2]>b[2]||(o[2]==b[2]&&(o[15]||0)>(b[15]||0))))b=o});
 const y=b&&(!q||b[2]>=q[2]),r=y?b:q;return r?{v:+(p[6]-r[6]).toFixed(2),t:`${y?'매매약정':'실거래'} ${+r[2].slice(5,7)}/${+r[2].slice(8,10)} ${f(r[6])}억`}:null}

/* ───────── 데일리브리핑 (달력) ───────── */
let BR={z:'all',m:null,d:null};
const OPEN0='2026-12'; // 공개일 기록을 시작한 달
const KIND={o:['신규공개','k-o'],p:['토지허가','k-p'],c:['매매해제','k-c'],y:['매매약정','k-y']};
function events(z){const E={},add=(dt,k,r)=>{if(!/^\d{4}-\d\d-\d\d/.test(dt||''))return;const o=E[dt]=E[dt]||{o:[],p:[],c:[],y:[]};o[k].push(r)},ok=r=>z=='all'||r[0]==z;
 D.deals.filter(ok).forEach(d=>{if(d[8]==2)add(d[14],'c',d);else{const op=/^\d{4}-/.test(d[12]||'');if(!op||d[2]<OPEN0)add(d[2],'o',d);if(op)add(d[12],'o',d)}}); // 신규공개: 공개일 기준, 공개일이 없거나 2026.12 이전 계약은 계약일에도 표시
 D.permits.filter(ok).forEach(p=>add(p[2],'p',p));D.pledges.filter(ok).forEach(p=>add(p[2],'y',p));return E}
// 원계약이 해제되고 다시 신고된 거래는 새 가격이 아니므로 비교 대상에서 뺀다
const reReport=o=>/해제 후.*재신고/.test(o[15]||'');
function prevDeal(d){let b=null,mx=0;D.deals.forEach(o=>{if(o[8]!=2&&o[6]&&o[1]==d[1]&&o[3]==d[3]&&o[2]<d[2]){if(!reReport(o)&&(!b||o[2]>=b[2]))b=o;mx=Math.max(mx,o[6])}});return{b,high:b&&d[6]>mx}}
const permitLabel=p=>p[4]=='no'?'불허가':p[4]=='cancel'?'취소':String(p[5]).includes('복지')?'복지편익시설':'허가';
function briefing(){
 if(!BR.m){BR.d=D.asof;BR.m=D.asof.slice(0,7)}
 const E=events(BR.z),y=+BR.m.slice(0,4),m=+BR.m.slice(5),first=new Date(Date.UTC(y,m-1,1)).getUTCDay(),last=new Date(Date.UTC(y,m,0)).getUTCDate(),sum=(ym,k)=>Object.keys(E).filter(d=>d.startsWith(ym)).reduce((s,d)=>s+E[d][k].length,0),pm=IN.addM(BR.m,-1);
 const K=k=>`<div><small>${m}월 ${KIND[k][0]}</small><b>${sum(BR.m,k)}건</b><span>${k=='o'&&BR.m==OPEN0?'국토부 공개일 기준':k=='o'&&BR.m<OPEN0?'계약일 기준 · 전월 '+sum(pm,k)+'건':k=='y'&&pm<OPEN0?'2026.12부터 기록':'전월 전체 '+sum(pm,k)+'건'}</span></div>`;
 const cells=[];for(let i=0;i<first;i++)cells.push('<div class="day off"></div>');
 for(let d=1;d<=last;d++){const dt=`${BR.m}-${String(d).padStart(2,'0')}`,e=E[dt],w=(first+d-1)%7;
  const chips=e?Object.keys(KIND).filter(k=>e[k].length).map(k=>`<span class="ev ${KIND[k][1]}"><i>${KIND[k][0]}</i> ${e[k].length}</span>`).join(''):'';
  cells.push(`<button type="button" class="day${dt==BR.d?' sel':''}${w==0?' sun':w==6?' sat':''}${dt==D.asof?' today':''}" data-d="${dt}" aria-label="${m}월 ${d}일"><b>${d}</b>${chips}</button>`)}
 while(cells.length%7)cells.push('<div class="day off"></div>');
 const ms=Z.filter(z=>BR.z=='all'||z==BR.z).flatMap(z=>((D.stages.zones[z]||{}).schedule||[]).filter(r=>r[1].startsWith(BR.m.replace('-','.'))).map(r=>`${z}구역 ${r[2]} (${r[1]} 예정)`));
 $('#m').innerHTML=zoneBar('bz',BR.z,'전체 구역')+`<div class="kpi four">${['o','p','y','c'].map(K).join('')}</div>
 <div class="brief"><section><h2><span class="calnav"><button type="button" data-n="-1" aria-label="이전 달">‹</button>${y}년 ${m}월<button type="button" data-n="1" aria-label="다음 달">›</button></span><small>날짜를 누르면 그날 내용이 나옵니다</small></h2>
 <div class="cal">${[...WD].map((w,i)=>`<div class="wd${i==0?' sun':i==6?' sat':''}">${w}</div>`).join('')}${cells.join('')}</div>
 ${ms.length?`<p class="note"><b>이달 재건축 일정</b><br>${ms.join('<br>')}</p>`:''}
 <p class="keys">${Object.values(KIND).map(k=>`<span class="ev ${k[1]}">${k[0]}</span>`).join('')}</p><p class="note">신규공개는 2026년 12월부터 국토부 자료에 새로 공개된 날, 그 이전 달은 공개일 기록이 없어 계약일 기준으로 표시합니다. 계약일은 날짜를 누르면 나옵니다.</p></section>
 <section id="dayBox"></section></div>`;
 $('#bz').onclick=e=>{const z=e.target.dataset.z;if(z){BR.z=z;briefing()}};
 $('.calnav').onclick=e=>{const n=+e.target.dataset.n;if(n){BR.m=IN.addM(BR.m,n);const ds=Object.keys(E).filter(d=>d.startsWith(BR.m)).sort();BR.d=ds[ds.length-1]||BR.m+'-01';briefing()}};
 $('.cal').onclick=e=>{const b=e.target.closest('[data-d]');if(!b)return;BR.d=b.dataset.d;document.querySelectorAll('.day.sel').forEach(x=>x.classList.remove('sel'));b.classList.add('sel');dayBox(E);if($('#dayBox').getBoundingClientRect().top>innerHeight-260)$('#dayBox').scrollIntoView({behavior:'smooth',block:'start'})};
 dayBox(E)}
function dayBox(E){
 const e=E[BR.d]||{o:[],p:[],c:[],y:[]},dt=new Date(BR.d+'T00:00:00Z'),title=`${dt.getUTCMonth()+1}월 ${dt.getUTCDate()}일 (${WD[dt.getUTCDay()]})`,txt=[];
 const dl=d=>{const rr=reReport(d),p=rr?{b:null,high:false}:prevDeal(d),v=p.b?+(d[6]-p.b[6]).toFixed(2):null;return{p,v,rr,nm:`${ZN[d[0]]} ${d[1]} ${d[3]||'-'}평`,fl:`${d[4]!='-'?d[4]+'동 ':''}${d[5]}층`}};
 const row=(d,k)=>{const x=dl(d);txt.push(`- ${x.nm} ${x.fl} ${f(d[6])}억${k!='c'&&x.v?` (직전 같은 평형 대비 ${x.v>0?'+':'−'}${f(Math.abs(x.v))}억)`:''}${k!='c'&&x.p.high?' [신고가]':''}${k!='c'&&x.rr?' [해제 후 재신고]':''}${k=='o'?` · 계약일 ${d[2]}`:''}`);
  return`<li><div><b>${x.nm}</b><small>${x.fl} · 계약일 ${d[2]}${d[13]=='직거래'?' · 직거래':''}</small>${d[15]?`<small>${esc(d[15])}</small>`:''}</div><div class="amt${k=='c'?' dead':''}"><b>${f(d[6])}억</b>${k!='c'&&x.v!=null?`<small class="${cls(x.v)}">${x.v>0?'▲':x.v<0?'▼':''}${f(Math.abs(x.v))||0}${x.p.high?' 신고가':''}</small>`:k!='c'&&x.rr?'<small>재신고</small>':''}</div></li>`};
 const prow=p=>{txt.push(`- ${ZN[p[0]]} ${p[1]} ${permitLabel(p)}`);return`<li><div><b>${ZN[p[0]]} ${p[1]}</b><small>${esc(p[6]||'')}</small></div><div class="amt"><small class="${p[4]=='no'?'up':''}">${permitLabel(p)}</small></div></li>`};
 const yrow=p=>{const q=p[6]!=null?pledgeBase(p):null,v=q?q.v:null,nm=`${ZN[p[0]]} ${p[1]} ${p[3]||'-'}평`,fl=[p[4]?p[4]+'동':'',p[5]?p[5]+'층':''].filter(Boolean).join(' '),st=p[7]&&p[7]!='약정중'?' · '+p[7]:'',memo=/\d+\s*호/.test(p[13]||'')?'':p[13]; // 호수는 표시하지 않는다
  txt.push(`- ${nm} ${fl?fl+' ':''}${f(p[6])}억${q?` (최근 ${q.t} 대비 ${v>0?'+':v<0?'−':''}${f(Math.abs(v))}억)`:''} · 약정일 ${p[2]}${st}`);
  return`<li><div><b>${nm}</b><small>${fl?fl+' · ':''}약정일 ${p[2]}${esc(st)}</small>${memo?`<small>${esc(memo)}</small>`:''}</div><div class="amt"><b>${f(p[6])}억</b>${v!=null?`<small class="${cls(v)}">${v>0?'▲':v<0?'▼':''}${f(Math.abs(v))}</small><small>${q.t} 대비</small>`:''}</div></li>`};
 // 구역 순(1→6, 기타), 같은 구역은 최근 날짜 순, 같은 날은 단지·평형 순
 const zo=r=>'123456'.includes(r[0])?+r[0]:9,srt=a=>[...a].sort((x,y)=>zo(x)-zo(y)||y[2].localeCompare(x[2])||String(x[1]).localeCompare(y[1],'ko',{numeric:true})||(+x[3]||0)-(+y[3]||0));
 const blk=(k,t,fn)=>{if(!e[k].length)return'';txt.push(`\n■ ${t} ${e[k].length}건`);return`<div><h3><span class="ev ${KIND[k][1]}">${KIND[k][0]}</span> ${e[k].length}건</h3><ul class="dl">${srt(e[k]).map(r=>fn(r,k)).join('')}</ul>${k=='y'?`<p class="note">※ ${PNOTE}</p>`:''}</div>`};
 const h=blk('o','신규공개',row)+blk('p','토지허가',prow)+blk('c','매매해제',row)+blk('y','매매약정',yrow)+(e.y.length&&txt.push('※ '+PNOTE)?'':'');
 $('#dayBox').innerHTML=`<h2>${title} 브리핑</h2>${h?`<div class="cats">${h}</div>`:'<p class="note">이날은 기록된 내용이 없습니다.</p>'}${h?(ADMIN?'<button type="button" id="cp" class="main">브리핑 글 복사</button>':'')+'<p class="note">금액 아래 숫자는 같은 단지·평형의 직전 거래와 비교한 차이(억)입니다. 약정은 그 전의 약정과 실거래 중 더 최근 것과 비교합니다. 해제 후 다시 신고된 거래는 등락을 표시하지 않고 비교 대상에서도 뺐습니다. 층과 향 차이는 반영하지 않습니다.</p>':''}`;
 if(h&&ADMIN)$('#cp').onclick=ev=>copyText(`[압구정 재건축 데일리브리핑] ${BR.d.slice(0,4)}년 ${title}${BR.z=='all'?'':' · '+BR.z+'구역'}\n${txt.join('\n')}\n\n${FOOT}`,ev.target)}
function copyText(t,b){const ok=()=>{const o=b.textContent;b.textContent='복사했습니다';setTimeout(()=>b.textContent=o,1500)},alt=()=>{const a=document.createElement('textarea');a.value=t;document.body.append(a);a.select();document.execCommand('copy');a.remove();ok()};
 navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(t).then(ok,alt):alt()}

/* ───────── 차트 공통 ───────── */
const tipBox=()=>{let t=$('#ctip');if(!t){t=document.createElement('div');t.id='ctip';document.body.append(t)}return t};
function bindTips(root){root.querySelectorAll('.cw.t').forEach(e=>e.scrollLeft=1e4);root.querySelectorAll('[data-tip]').forEach(e=>{const show=()=>{const t=tipBox(),r=e.getBoundingClientRect();t.textContent=e.dataset.tip;t.style.display='block';const w=t.offsetWidth,h=t.offsetHeight;t.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2))+'px';t.style.top=(r.top-h-8<4?r.bottom+8:r.top-h-8)+'px'},hide=()=>tipBox().style.display='none';e.addEventListener('pointerenter',show);e.addEventListener('pointerleave',hide);e.addEventListener('focus',show);e.addEventListener('blur',hide);e.addEventListener('click',show)})}
const T=(x,y,t,a='middle',c='')=>`<text x="${x}" y="${y}" text-anchor="${a}" class="${c}">${t}</text>`;
const nice=(lo,hi)=>{const s=[1,2,5,10,20,25,50,100].find(s=>(hi-lo)/s<=6)||200,a=Math.floor(lo/s)*s,b=Math.ceil(hi/s)*s,o=[];for(let v=a;v<=b+1e-9;v+=s)o.push(v);return o};
function lineChart(labels,series,{fmt=v=>v.toFixed(0),every=3,tip}){const W=innerWidth<700?560:1080,H=300,L=44,R=70,all=series.flatMap(s=>s.v).filter(v=>v!=null),tk=nice(Math.min(...all),Math.max(...all)),lo=tk[0],hi=tk[tk.length-1],x=i=>L+(W-L-R)*i/(labels.length-1),y=v=>16+(H-50)*(1-(v-lo)/(hi-lo));
 let s=tk.map(v=>`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" class="grid"/>`+T(L-8,y(v)+4,fmt(v),'end')).join('')+labels.map((l,i)=>(labels.length-1-i)%every?'':T(x(i),H-10,l)).join('');
 const ends=[];series.forEach(q=>{let d='',pen=0;q.v.forEach((v,i)=>{if(v==null){pen=0;return}d+=(pen?'L':'M')+x(i).toFixed(1)+' '+y(v).toFixed(1);pen=1});s+=`<path d="${d}" fill="none" stroke="${q.c}" stroke-width="2" stroke-linejoin="round"/>`;
  q.v.forEach((v,i)=>{if(v!=null&&(i==0||q.v[i-1]==null)&&(i==q.v.length-1||q.v[i+1]==null))s+=`<circle cx="${x(i)}" cy="${y(v)}" r="3" fill="${q.c}"/>`});
  let k=q.v.length-1;while(k>=0&&q.v[k]==null)k--;if(k>=0)ends.push({x:x(k),y:y(q.v[k]),q,v:q.v[k]})});
 ends.sort((a,b)=>a.y-b.y).forEach((e,i)=>{const ty=i&&e.y-ends[i-1].ty<16?ends[i-1].ty+16:e.y;e.ty=ty;s+=`<circle cx="${e.x}" cy="${e.y}" r="4.5" fill="${e.q.c}" stroke="var(--card)" stroke-width="2"/>`+T(e.x+9,ty+4,`${e.q.n} ${fmt(e.v)}`,'start','lab')});
 const w=(W-L-R)/(labels.length-1);s+=labels.map((l,i)=>`<rect class="hit" tabindex="-1" x="${x(i)-w/2}" y="0" width="${w}" height="${H-28}" data-tip="${tip(i)}"/>`).join('');
 return`<div class="cw t"><svg viewBox="0 0 ${W} ${H}" role="img">${s}</svg></div>`}
const legend=a=>`<p class="lg">${a.map(([n,c,k])=>`<span><i class="${k||'ln'}" style="background:${c}"></i>${n}</span>`).join('')}</p>`;
const tv=(h,r)=>`<details class="help"><summary>표로 보기</summary><div>${table(h,r)}</div></details>`;

/* ───────── 검색 결과 그래프 : 위는 건별 매매가, 아래는 거래량 ───────── */
let CHP='m',CHY='';
// 매매약정 화면 : 약정이 있는 단지·평형의 실거래가(실선)와 약정(점선)
function pledgeDeals(z,a){const P=a.filter(p=>p[6]&&p[3]&&!/해지|취소/.test(p[7]));if(!P.length){$('#ch').innerHTML='';return}
 const pys=[...new Set(P.map(p=>p[3]))].sort((x,y)=>x-y);if(!pys.includes(+CHY))CHY='';const ps=P.filter(p=>CHY===''||p[3]==CHY),ks=new Set(ps.map(IN.key));
 dealChart(D.deals.filter(d=>d[0]==z&&ks.has(IN.key(d))),(CHY===''?z+'구역 약정 평형':[...new Set(ps.map(p=>p[1]))].join('·')+' '+CHY+'평'),ps,true);
 $('#ch').insertAdjacentHTML('afterbegin',`<div class="seg sm" id="chy" style="margin-top:24px">${['',...pys].map(y=>`<button type="button" data-y="${y}" class="${String(y)===String(CHY)?'on':''}">${y===''?'전체':y+'평'}</button>`).join('')}</div>`);
 $('#chy').onclick=e=>{const y=e.target.dataset.y;if(y!=null){CHY=y===''?'':+y;pledgeDeals(z,a)}}}
function dealChart(rows,label,pl=[],only=false){
 const q=rows.filter(d=>d[8]!=2&&d[6]&&d[3]),box=$('#ch');if(!q.length&&!pl.length){box.innerHTML='<p class="note">검색 결과에 그래프로 그릴 정상 거래가 없습니다.</p>';return}
 const draw=()=>{const M=CHP=='m',end=D.asof.slice(0,7),d0=q.concat(pl).reduce((a,d)=>d[2]<a?d[2]:a,'9').slice(0,7),ks=[];
  if(M){let m=IN.addM(end,-35);if(d0>m)m=d0;if(m>IN.addM(end,-11))m=IN.addM(end,-11);for(;m<=end;m=IN.addM(m,1))ks.push(m)}else for(let y=+d0.slice(0,4);y<=+end.slice(0,4);y++)ks.push(String(y));
  const kf=d=>M?d[2].slice(0,7):d[2].slice(0,4),G={};q.forEach(d=>G[kf(d)]=(G[kf(d)]||0)+1);
  const inR=q.filter(d=>kf(d)>=ks[0]),n={};inR.forEach(d=>n[d[3]]=(n[d[3]]||0)+1);pl.forEach(d=>n[d[3]]=(n[d[3]]||0)+1e4); // 약정이 있는 평형을 먼저 그린다
  const pys=Object.keys(n).sort((a,b)=>n[b]-n[a]).slice(0,5).sort((a,b)=>a-b),more=Object.keys(n).length-pys.length,col=['#C2552E','#3C79B5','#B98900','#7A4EA3','#1E9E7E'];
  const by1=(a,b)=>a[2].localeCompare(b[2]),A=pys.map(p=>inR.filter(d=>d[3]==p).sort(by1)),PA=pys.map(p=>pl.filter(d=>d[3]==p).sort((a,b)=>by1(a,b)||(a[15]||0)-(b[15]||0))),vs=A.concat(PA).flat().map(d=>d[6]),np=A.flat().length;
  const cnt=ks.map(k=>G[k]||0),pk=M?IN.addM(ks[0],-1):String(+ks[0]-1),pv=ks.map((k,i)=>i?cnt[i-1]:G[pk]||0),W=innerWidth<700?(np>60?860:620):1080,ll=48,rr=pl.length?140:104,w=(W-ll-rr)/ks.length,x=i=>ll+w*(i+.5);
  // 가로 위치 = 실제 계약일 (막대의 월·연 칸 안에서 날짜 비율만큼)
  const xd=d=>{const i=ks.indexOf(kf(d)),day=+d[2].slice(8,10)||1;return ll+w*(i+(M?(day-.5)/31:((+d[2].slice(5,7)-1)*30.4+day)/366))};
  const rs=np>400?2:np>150?3:4,lw=np>400?1:np>150?1.3:1.8,nf=d=>`${d[1]} ${d[3]}평${d[4]&&d[4]!='-'?' '+d[4]+'동':''}${d[5]?' '+d[5]+'층':''}`;
  let s='',hit='',H=vs.length?270:0;
  if(vs.length){let a=Math.min(...vs),b=Math.max(...vs);if(b-a<4){a-=2;b+=2}const tk=nice(a,b),lo=tk[0],hi=tk[tk.length-1],y=v=>14+238*(1-(v-lo)/(hi-lo)),pt=d=>[xd(d),y(d[6])],pl2=t=>t.map(u=>u.map(z=>z.toFixed(1)).join(',')).join(' ');
   s+=tk.map(v=>`<line x1="${ll}" x2="${W-rr}" y1="${y(v)}" y2="${y(v)}" class="grid"/>`+T(ll-8,y(v)+4,v+'억','end')).join('');const ends=[];
   A.forEach((l,k)=>{const ok=l.filter(d=>!reReport(d)),re=l.filter(reReport),g=PA[k],c=col[k];
    if(ok.length)s+=`<polyline fill="none" stroke="${c}" stroke-width="${lw}" stroke-opacity="${np>150?.55:.8}" stroke-linejoin="round" points="${pl2(ok.map(pt))}"/>`+ok.map(d=>{const t=pt(d);return`<circle cx="${t[0].toFixed(1)}" cy="${t[1].toFixed(1)}" r="${rs}" fill="${c}"${rs>2?' stroke="var(--card)" stroke-width="1"':''}/>`}).join('');
    s+=re.map(d=>{const t=pt(d);return`<circle cx="${t[0].toFixed(1)}" cy="${t[1].toFixed(1)}" r="${Math.max(rs,3.5)}" fill="var(--card)" stroke="${c}" stroke-width="1.6"/>`}).join('');
    if(g.length){const fr=ok.filter(d=>d[2]<=g[0][2]).pop();s+=`<polyline fill="none" stroke="${c}" stroke-width="2" stroke-dasharray="5 5" points="${pl2((fr?[pt(fr)]:[]).concat(g.map(pt)))}"/>`+g.map(d=>{const t=pt(d);return`<path d="M${t[0]} ${t[1]-6}l6 6-6 6-6-6z" fill="var(--card)" stroke="${c}" stroke-width="2"/>`}).join('');const e=g[g.length-1];ends.push({y:pt(e)[1],t:pys[k]+'평 약정 '+f(e[6],1)+'억',c,p:1})}
    if(ok.length){const e=ok[ok.length-1];ends.push({y:pt(e)[1],t:pys[k]+'평 '+f(e[6],1)+'억',c})}
    hit+=l.concat(g).map(d=>{const t=pt(d),isP=g.includes(d);return`<circle class="ph" cx="${t[0].toFixed(1)}" cy="${t[1].toFixed(1)}" r="${np>150?6:10}" data-tip="${isP?'매매약정 ':'실거래 '}${f(d[6])}억\n${nf(d)}\n${isP?'약정일':'계약일'} ${d[2]}${!isP&&reReport(d)?' · 해제 후 재신고':''}"/>`}).join('')});
   ends.sort((a,b)=>a.y-b.y).forEach((e,i)=>{e.ty=i&&e.y-ends[i-1].ty<15?ends[i-1].ty+15:e.y;s+=(e.p?`<path d="M${W-rr+12} ${e.ty-5}l5 5-5 5-5-5z" fill="var(--card)" stroke="${e.c}" stroke-width="2"/>`:`<circle cx="${W-rr+12}" cy="${e.ty}" r="4" fill="${e.c}"/>`)+T(W-rr+21,e.ty+4,e.t,'start','lab')})}
  const mc=Math.max(1,...cnt),by=H+96,bw=Math.min(26,w*.66),pn=M?'전월':'전년';s+=`<line x1="${ll}" x2="${W-rr}" y1="${by}" y2="${by}" class="grid"/>`+T(ll-8,H+20,'거래량','end');
  const step=Math.ceil(ks.length/(W<700?9:18));cnt.forEach((c,i)=>{const h=c/mc*66;if(c)s+=`<rect x="${x(i)-bw/2}" y="${by-h}" width="${bw}" height="${h}" rx="3" fill="${c>pv[i]?'var(--vup)':c<pv[i]?'var(--vdn)':'var(--c0)'}"/>`+T(x(i),by-h-5,c);if((ks.length-1-i)%step==0)s+=T(x(i),by+18,M?ks[i].slice(2).replace('-','.'):ks[i].slice(2)+'년');
   hit+=`<rect class="hit" x="${x(i)-w/2}" y="${H}" width="${w}" height="${by-H}" data-tip="${M?ks[i].replace('-','년 ')+'월':ks[i]+'년'} 거래 ${c}건 (${pn} ${pv[i]}건)"/>`});
  const hasRe=A.flat().some(reReport),key=(d,t)=>`<span><svg class="k" viewBox="0 0 34 12">${d}</svg> ${t}</span>`;
  box.innerHTML=`<div class="chd"><h3>${esc(label)} · 건별 매매가와 거래량</h3><div class="seg sm" id="chp"><button type="button" data-p="m" class="${M?'on':''}">최근 3년</button><button type="button" data-p="y" class="${M?'':'on'}">전체 기간</button></div></div>
  <p class="lg">${key('<path d="M0 6h34"/><circle cx="17" cy="6" r="4" fill="var(--ink)"/>','실거래 1건')}${pl.length?key('<path d="M0 6h34" stroke-dasharray="5 4"/><path d="M17 1l5 5-5 5-5-5z" style="fill:var(--card)"/>','매매약정 1건'):''}${hasRe?key('<circle cx="17" cy="6" r="4" fill="var(--card)" stroke="var(--ink)" stroke-width="1.6"/>','해제 후 재신고'):''}</p>
  ${legend([['거래량이 '+pn+'보다 많음','var(--vup)','sq'],[pn+'보다 적음','var(--vdn)','sq'],[pn+'과 같음','var(--c0)','sq']])}<div class="cw t"><svg viewBox="0 0 ${W} ${by+28}" role="img">${s}${hit}</svg></div>
  <p class="note">점 하나가 거래 한 건이며, 계약일 순서로 이었습니다. 점에 마우스를 올리거나 누르면 단지·동·층과 금액이 나옵니다. ${only?'약정이 등록된 단지·평형의 거래만 모았습니다.':'위에서 고른 평형·동·대지지분의 거래입니다.'}${pl.length?' 점선은 마지막 실거래에서 매매약정으로 이어집니다. '+PNOTE:''}${hasRe?' 해제 후 재신고된 거래는 빈 점으로 표시하고 선으로 잇지 않았습니다.':''} 해제 거래는 뺐습니다. 층과 향에 따라 같은 평형도 금액 차이가 큽니다.${more>0?` 평형이 많아 ${pl.length?'약정이 있는 평형과 ':''}거래가 많은 평형을 합쳐 5개만 점으로 그렸고, 막대는 검색 결과 전체입니다.`:''}${vs.length?'':' 최근 3년에는 거래가 없습니다. 전체 기간을 눌러 보세요.'}${M?' 최근 두 달은 신고가 덜 끝나 거래량이 적게 보일 수 있습니다.':` ${end.slice(0,4)}년은 아직 끝나지 않은 해입니다.`}</p>`;
  bindTips(box);$('#chp').onclick=e=>{const p=e.target.dataset.p;if(p){CHP=p;const c=$('#chy');draw();if(c)box.prepend(c)}}};draw()}

/* ───────── 가격 인사이트 ───────── */
let IV={z:'all',met:'chg'};
function insight(){
 const {M,pl,est,bt}=IS(),asof=D.asof,z=IV.z,zn=z=='all'?'압구정 전체':z+'구역',inz=a=>a.filter(r=>z=='all'||r[0]==z);
 const all=M.roll(M.rec,3),b0=all.find(o=>o.v!=null).v,ix=o=>o.v==null?null:100*Math.exp(o.v-b0),zs=z=='all'?all:M.roll(M.rec.filter(r=>r.z==z),3);
 const stat=s=>{const p=s.filter(o=>o.v!=null),l=p[p.length-1],pk=p.reduce((a,b)=>b.v>a.v?b:a),i=s.indexOf(l),b=s[i-3];return{l,pk,dd:Math.exp(l.v-pk.v)-1,c3:b&&b.v!=null?Math.exp(l.v-b.v)-1:null}};
 const st=stat(zs),old=st.l.m<IN.addM(asof.slice(0,7),-3),br=IN.breadth(M,z,IN.shift(asof,-90),asof),bp=IN.breadth(M,z,IN.shift(asof,-180),IN.shift(asof,-90));
 const plz={rows:pl.rows.filter(r=>z=='all'||r.p[0]==z)},Q0=IN.queue(D,pl),wz=Q0.wait.filter(w=>z=='all'||w.p[0]==z),ex=wz.reduce((s,w)=>s+w.pr,0),mlab=m=>m.slice(2,4)+'.'+m.slice(5);
 const late=st.l.m<asof.slice(0,7)?` (${mlab(st.l.m)} 기준)`:'';
 // 재신고 조정
 const re=inz(D.deals).filter(d=>d[8]!=2&&d[2]>=IN.shift(asof,-180)&&/해제 후 재신고 추정/.test(d[15]||'')).map(d=>{const a=(d[15].match(/\(([+-]?[\d.]+)억\)/)||[])[1];return{d,v:a==null?(/같은 금액/.test(d[15])?0:null):+a}}).filter(r=>r.v!=null);
 const say=[];
 if(old)say.push(`<b>${zn}은 최근 거래가 부족해 지금 가격 위치를 말하기 어렵습니다.</b> 3개월에 3건 이상 거래된 마지막 달은 ${mlab(st.l.m)}입니다. 아래 저평가 지도를 참고하세요.`);else say.push(`<b>${zn} 가격은 고점(${mlab(st.pk.m)})보다 ${Math.abs(st.dd*100).toFixed(1)}% ${st.dd<-.005?'낮습니다':'차이로 고점 부근입니다'}.</b> ${st.c3==null?'석 달 전과 비교할 거래가 부족합니다.':`최근 석 달 변화는 ${pc(st.c3)}입니다.`}`);
 if(br.n>=3)say.push(`최근 90일 거래 ${br.n}건 가운데 <b>${br.lo}건이 1년 최저가</b>, ${br.hi}건이 1년 최고가였습니다.${br.n<8?' 건수가 적어 참고용입니다.':br.hi==0&&br.lo/br.n>.3?' 아직 싸게 파는 거래가 시장을 이끄는 모습입니다.':br.hi>br.lo?' 오르는 거래가 더 많습니다.':''}`);
 say.push(`토지거래허가를 받고 아직 계약 신고가 안 보이는 물건이 <b>${wz.length}건</b>입니다. 과거 전환율로 보면 약 ${Math.round(ex)}건이 더 계약으로 잡힐 수 있습니다.`);
 if(re.length>=3)say.push(`최근 180일에 해제 후 다시 신고한 거래 ${re.length}건은 평균 ${pc(IN.mean(re.map(r=>r.v/(r.d[6]-r.v))))} 금액이 조정됐습니다.`);
 const yl=inz(D.pledges).filter(p=>p[6]&&!/해지|취소/.test(p[7])).map(p=>({p,...pledgeGap(p)})).filter(o=>o.g!=null),ya=IN.mean(yl.map(o=>o.g));
 if(yl.length)say.splice(1,0,`아직 신고 전인 <b>매매약정 ${yl.length}건은 오늘 환산 시세보다 평균 ${Math.abs(ya*100).toFixed(1)}% ${ya<0?'낮은':'높은'} 금액</b>에 맺어졌습니다.${yl.length<5?' 건수가 적어 참고용입니다.':ya<-.05?' 이대로 신고되면 앞으로 나올 실거래가가 더 낮아질 수 있습니다.':ya>.05?' 이대로 신고되면 앞으로 나올 실거래가가 높아질 수 있습니다.':''}`);
 // 선행지표
 const pm=[];for(let m='2025-11';m<=asof.slice(0,7);m=IN.addM(m,1))pm.push(m);
 const cP=pm.map(m=>plz.rows.filter(r=>r.p[2].startsWith(m)).length),cD=pm.map(m=>inz(D.deals).filter(d=>d[8]!=2&&d[2].startsWith(m)).length);
 const bars=()=>{const W=innerWidth<700?560:1080,H=250,L=34,mx=Math.max(4,...cP,...cD),tk=nice(0,mx),hi=tk[tk.length-1],g=(W-L-8)/pm.length,y=v=>14+(H-44)*(1-v/hi),bw=Math.min(24,g*.34);let s=tk.map(v=>`<line x1="${L}" x2="${W-8}" y1="${y(v)}" y2="${y(v)}" class="grid"/>`+T(L-8,y(v)+4,v,'end')).join('');
  pm.forEach((m,i)=>{const cx=L+g*(i+.5);[[cP[i],-bw-1,'var(--c1)'],[cD[i],1,'var(--c2)']].forEach(([v,o,c])=>{const h=y(0)-y(v),r=Math.min(4,h);if(v)s+=`<path d="M${cx+o} ${y(0)}v${-(h-r)}q0 ${-r} ${r} ${-r}h${bw-2*r}q${r} 0 ${r} ${r}v${h-r}z" fill="${c}"/>`});s+=T(cx,H-10,mlab(m))+`<rect class="hit" x="${cx-g/2}" y="0" width="${g}" height="${H-28}" data-tip="${m} · 허가 ${cP[i]}건 · 계약 ${cD[i]}건"/>`});return`<div class="cw t"><svg viewBox="0 0 ${W} ${H}" role="img">${s}</svg></div>`};
 $('#m').innerHTML=zoneBar('iz',z)+`<div class="kpi four">
 <div><small>${zn} 가격 위치</small><b class="${old?'':cls(st.dd)}">${old?'거래 부족':pc(st.dd)}</b><span>${old?'마지막 판단 가능 '+mlab(st.l.m):`고점 ${mlab(st.pk.m)} 대비${late}`}</span></div>
 <div><small>최근 3개월 변화</small><b class="${old?'':cls(st.c3)}">${old||st.c3==null?'거래 부족':pc(st.c3)}</b><span>${old?'최근 3개월 '+zs[zs.length-1].n+'건':`3개월 묶음 ${st.l.n}건 기준${late}`}</span></div>
 <div><small>최근 90일 1년 최저가 거래</small><b>${br.n?`${br.lo}/${br.n}건`:'-'}</b><span>최고가 ${br.hi}건 · 직전 90일 최저 ${bp.lo}/${bp.n}건</span></div>
 <div><small>허가 후 계약 대기</small><b>${wz.length}건</b><span>약 ${Math.round(ex)}건 계약 예상</span></div></div>
 <section class="say"><h2><i>01</i>지금 시장 한눈에<small>데이터가 바뀌면 문장도 바뀝니다</small></h2><ul>${say.map(t=>`<li>${t}</li>`).join('')}</ul><button type="button" id="icp" class="main">요약 글 복사</button></section>
 <section><h2><i>02</i>압구정 가격지수<small>평형·단지·저층 차이를 걷어낸 가격 흐름</small></h2><div class="seg sm" id="rng"><button type="button" data-r="s" class="on">최근 3년 (월)</button><button type="button" data-r="l">2006년부터 (분기)</button></div><div id="ixc"></div></section>
 <section><h2><i>03</i>매매약정이 보내는 신호<small>국토부 신고 전에 보이는 가격</small></h2>${yl.length?pledgeChart(yl,ya):'<p class="note">이 구역에는 등록된 약정이 없습니다.</p>'}</section>
 <section><h2><i>04</i>먼저 움직이는 신호<small>허가 → 계약 → 신고</small></h2>
 <div class="flow"><div><small>토지거래허가</small><b>100건</b></div><i>→</i><div><small>계약으로 이어짐 (추정)</small><b>${(Q0.conv*100).toFixed(0)}건</b></div><i>→</i><div><small>허가에서 계약까지</small><b>중간값 ${Q0.lag}일</b></div></div>
 ${legend([['허가','var(--c1)','sq'],['계약','var(--c2)','sq']])}${bars()}${tv(['월','허가','계약'],pm.map((m,i)=>tr([m,cP[i],cD[i]])))}
 <p class="note">허가가 늘면 계약 건수가 뒤따라 늘어나므로, 국토부 실거래가보다 먼저 거래량을 짐작할 수 있습니다. 같은 구역·단지에서 허가일 뒤 120일 안의 첫 계약을 짝지은 추정이며, 최근 두 달 계약은 신고가 덜 끝나 적게 보입니다.</p></section>
 <section><h2><i>05</i>구역 × 평형 매트릭스<small>칸을 누르면 거래 내역이 나옵니다</small></h2><div class="seg sm" id="met">${[['chg','최근 6개월 변화'],['jp','지분평당가'],['gm','공시가배수'],['n','거래 건수']].map(([k,t])=>`<button type="button" data-k="${k}" class="${k==IV.met?'on':''}">${t}</button>`).join('')}</div><div id="mx"></div><div id="mxd"></div></section>
 <section><h2><i>06</i>저평가 지도<small>왼쪽 아래일수록 상대적으로 싼 단지·평형</small></h2><div id="map"></div></section>
 <details class="help card"><summary>계산 방법과 정확도 보기</summary><p class="note"><b>가격지수:</b> 어떤 달에 큰 평형이 많이 팔리면 단순 평균은 올라 보입니다. 그래서 같은 단지·같은 평형끼리의 가격 변화만 모아 지수로 만들었고, 1~3층의 가격 차이(평균 ${pc(M.R.lo)})도 뺐습니다. 해제·직거래는 제외했고 월별 값은 최근 3개월을 묶은 평균입니다.<br><b>환산 시세 정확도:</b> 최근 12개월 거래 ${bt.n}건을 그 달 이전 자료만으로 미리 추정해 실제와 비교하니 평균 오차 ${(bt.mae*100).toFixed(1)}%, 오차 10% 이내가 ${(bt.in10*100).toFixed(0)}%였습니다. 하락기에는 실제보다 높게, 상승기에는 낮게 나오는 경향이 있습니다.<br><b>빠진 것:</b> 향, 한강 조망, 내부 수리, 급매 사정, 매도자 세금은 자료에 없어 반영하지 못합니다. 건수가 적은 구역은 한 건에도 크게 흔들립니다.</p></details>`;
 $('#iz').onclick=e=>{const k=e.target.dataset.z;if(k){IV.z=k;insight()}};
 $('#icp').onclick=e=>copyText(`[압구정 재건축 가격 인사이트] ${asof} 기준 · ${zn}\n${say.map(t=>'- '+t.replace(/<[^>]+>/g,'')).join('\n')}\n\n${FOOT}`,e.target);
 const drawIx=r=>{let h;if(r=='s'){const se=[{n:'전체',c:z=='all'?'var(--c2)':'var(--c0)',v:all.map(ix)}];if(z!='all')se.push({n:z+'구역',c:'var(--c2)',v:zs.map(ix)});
   h=lineChart(all.map(o=>mlab(o.m)),se,{tip:i=>`${all[i].m} · 전체 ${ix(all[i]).toFixed(1)} (${all[i].n}건)${z=='all'?'':` · ${z}구역 ${zs[i].v==null?'거래 부족':ix(zs[i]).toFixed(1)} (${zs[i].n}건)`}`})+`<p class="note">${mlab(all[0].m)} 압구정 전체 = 100. ${z=='all'?'':`${z}구역 선이 전체보다 위에 있으면 평소보다 강한 것입니다. `}3개월 거래가 3건 미만이면 선을 끊었습니다.</p>`+tv(['월','전체','건수',...(z=='all'?[]:[z+'구역','건수'])],all.map((o,i)=>tr([o.m,ix(o).toFixed(1),o.n,...(z=='all'?[]:[zs[i].v==null?'-':ix(zs[i]).toFixed(1),zs[i].n])])).reverse())}
  else{const ks=Object.keys(M.L.P).sort(),e=M.L.P[ks[0]],v=ks.map(k=>100*Math.exp(M.L.P[k]-e)),n={};M.L.use.forEach(d=>{const k=IN.qtr(d[2]);n[k]=(n[k]||0)+1});h=lineChart(ks.map(k=>k.slice(0,4)),[{n:'전체',c:'var(--c2)',v}],{every:8,tip:i=>`${ks[i].replace('Q','년 ')}분기 · ${v[i].toFixed(0)} (${n[ks[i]]}건)`})+`<p class="note">${ks[0].replace('Q','년 ')}분기 = 100, 압구정 전체 기준입니다. 지난 20년 동안 크게 내렸던 때와 지금을 비교해 보세요.</p>`+tv(['분기','지수','건수'],ks.map((k,i)=>tr([k,v[i].toFixed(1),n[k]])).reverse())}
  $('#ixc').innerHTML=h;bindTips($('#ixc'))};drawIx('s');
 $('#rng').onclick=e=>{const r=e.target.dataset.r;if(r){[...$('#rng').children].forEach(b=>b.classList.toggle('on',b==e.target));drawIx(r)}};
 matrix(M);$('#met').onclick=e=>{const k=e.target.dataset.k;if(k){IV.met=k;[...$('#met').children].forEach(b=>b.classList.toggle('on',b==e.target));matrix(M)}};
 valueMap(M,est);bindTips($('#m'))}
// 약정가(점)와 오늘 환산 시세(세로 선)의 차이
function pledgeChart(yl,ya){const a=yl.slice().sort((x,y)=>x.g-y.g),lo=Math.min(-.05,...a.map(o=>o.g))*1.12,hi=Math.max(.05,...a.map(o=>o.g))*1.12,X=v=>(v-lo)/(hi-lo)*100;
 return`<div class="tiles"><div class="tile">약정 건수<b>${a.length}건</b><small>해지·취소 제외</small></div><div class="tile">환산 시세 대비 평균<b class="${cls(ya)}">${pc(ya)}</b><small>가장 낮은 약정 ${pc(a[0].g)}</small></div><div class="tile">약정 공시가배수 평균<b>${f(IN.mean(a.map(o=>o.p[9]).filter(Boolean)))}배</b><small>매매가 ÷ 공시가</small></div></div>
 <div class="pg">${a.map(o=>`<div><span><b>${o.p[1]} ${o.p[3]}평</b> <small>${o.p[4]?o.p[4]+'동 ':''}${o.p[5]?o.p[5]+'층':''} · ${o.p[2].slice(5).replace('-','/')}</small></span><div class="pb"><i class="ax" style="left:${X(0)}%"></i><i class="bd" style="left:${Math.min(X(o.g),X(0))}%;width:${Math.abs(X(o.g)-X(0))}%;background:${o.g<0?'var(--neg)':'var(--pos)'}"></i></div><span class="r"><b>${f(o.p[6])}억</b> <small>시세 ${f(o.e,1)} · <span class="${cls(o.g)}">${pc(o.g)}</span></small></span></div>`).join('')}</div>
 <p class="note">점선이 같은 단지·평형의 오늘 환산 시세이고, 막대가 왼쪽으로 길수록 시세보다 싸게 약정한 것입니다. <b>${PNOTE}</b> 해지될 수도 있고, 세입자 승계나 잔금 조건, 급한 사정 때문에 낮아졌을 수도 있습니다. 직접 등록한 약정만 모은 것이라 시장 전체를 대표하지는 않습니다.</p>`}
function matrix(M){
 const B=[[0,30,'30평 미만'],[30,40,'30평대'],[40,50,'40평대'],[50,60,'50평대'],[60,70,'60평대'],[70,999,'70평 이상']],a=D.asof,h1=IN.shift(a,-182),h2=IN.shift(a,-365),k=IV.met;
 const cell=(z,b)=>{const o=M.rec.filter(r=>r.z==z&&r.d[3]>=b[0]&&r.d[3]<b[1]),n6=o.filter(r=>r.d[2]>h1),p6=o.filter(r=>r.d[2]>h2&&r.d[2]<=h1),y=o.filter(r=>r.d[2]>h2);
  if(k=='chg')return{v:n6.length&&p6.length?Math.exp(IN.mean(n6.map(r=>r.a))-IN.mean(p6.map(r=>r.a)))-1:null,n:n6.length+'/'+p6.length,weak:n6.length<2||p6.length<2,r:y};
  if(k=='n')return{v:y.length||null,n:'',r:y};const q=(k=='jp'?y.map(r=>r.d[9]?r.d[6]/r.d[9]:null):y.map(r=>r.d[7]?r.d[6]/r.d[7]:null)).filter(Boolean);return{v:IN.mean(q),n:q.length,weak:q.length<2,r:y}};
 const G=Z.map(z=>B.map(b=>cell(z,b))),vs=G.flat().filter(c=>c.v!=null).map(c=>c.v),lo=Math.min(...vs),hi=Math.max(...vs),ab=Math.max(...vs.map(Math.abs));
 const bg=v=>k=='chg'?`color-mix(in srgb,${v>0?'var(--pos)':'var(--neg)'} ${Math.round(8+Math.abs(v)/ab*42)}%,var(--card))`:`color-mix(in srgb,var(--c2) ${Math.round(6+(v-lo)/((hi-lo)||1)*44)}%,var(--card))`,fm=v=>k=='chg'?pc(v):k=='n'?v+'건':k=='jp'?f(v)+'억':f(v)+'배';
 $('#mx').innerHTML=`<div class="cw"><div class="mx"><span></span>${B.map(b=>`<b>${b[2]}</b>`).join('')}${Z.map((z,i)=>`<b class="${IV.z==z?'hi':''}">${z}구역</b>`+G[i].map((c,j)=>c.v==null?`<span class="em">${c.r&&c.r.length?'비교 부족':'거래 없음'}</span>`:`<button type="button" data-c="${i},${j}" style="background:${bg(c.v)}" class="${c.weak?'weak':''}"><strong>${fm(c.v)}</strong><small>${c.n===''?'':k=='chg'?c.n+'건':c.n+'건'}</small></button>`).join('')).join('')}</div></div>
 <p class="note">${{chg:'최근 6개월과 그 앞 6개월의 품질보정 가격 차이입니다. 작은 숫자는 두 기간의 거래 건수(최근/이전)입니다.',jp:'최근 12개월 대지지분 평당가 평균입니다. 진할수록 비쌉니다.',gm:'최근 12개월 매매가 ÷ 공시가(26.1.1) 평균입니다. 진할수록 공시가보다 비싸게 거래됩니다.',n:'최근 12개월 거래 건수입니다. 진할수록 사고팔기 쉬운 구간입니다.'}[k]} 흐린 글씨는 거래가 1건뿐이라 참고만 하세요.</p>`;$('#mxd').innerHTML='';
 $('#mx').onclick=e=>{const b=e.target.closest('[data-c]');if(!b)return;const[i,j]=b.dataset.c.split(',').map(Number),r=G[i][j].r.map(x=>x.d).sort((x,y)=>y[2].localeCompare(x[2]));$('#mxd').innerHTML=`<h3>${Z[i]}구역 ${B[j][2]} · 최근 12개월 ${r.length}건</h3>`+table(['계약일','단지','평','동','층','매매가(억)','지분평당가','공시가배수'],r.map(d=>tr([d[2],d[1],d[3],d[4],d[5],`<b>${d[6].toFixed(2)}</b>`,f(d[10]),d[7]?f(d[6]/d[7]):'-'])))}}
function valueMap(M,est){
 const a=IN.shift(D.asof,-365),g={};M.rec.filter(r=>r.d[2]>a&&r.d[7]).forEach(r=>(g[IN.key(r.d)]=g[IN.key(r.d)]||[]).push(r.d));
 const P=Object.keys(g).filter(k=>g[k].length>=2).map(k=>({k,z:g[k][0][0],n:g[k].length,x:est.est(k,0)/IN.mean(g[k].map(d=>d[7])),y:est.rel(k),e:est.est(k,0)}));
 const W=innerWidth<700?560:1080,H=420,L=52,xs=P.map(p=>p.x),x0=Math.floor(Math.min(...xs)*20-.5)/20,x1=Math.ceil(Math.max(...xs)*20+.5)/20,ym=Math.max(.04,...P.map(p=>Math.abs(p.y)))*1.15,X=v=>L+(W-L-20)*(v-x0)/(x1-x0),Y=v=>20+(H-66)*(1-(v+ym)/(2*ym)),mx=IN.med(xs);
 let s='';for(let v=Math.ceil(x0*10-1e-9)/10;v<=x1;v+=.1)s+=T(X(v),H-28,v.toFixed(1)+'배');s+=T((L+W)/2,H-6,'공시가배수 (오늘 환산 시세 ÷ 공시가) → 비쌈');
 [-.05,0,.05].filter(v=>Math.abs(v)<ym).forEach(v=>s+=`<line x1="${L}" x2="${W-20}" y1="${Y(v)}" y2="${Y(v)}" class="grid${v?'':' z'}"/>`+T(L-6,Y(v)+4,pc(v,0),'end'));
 s+=`<rect x="${L}" y="${Y(0)}" width="${X(mx)-L}" height="${H-46-Y(0)}" fill="var(--c2)" opacity=".07"/><line x1="${X(mx)}" x2="${X(mx)}" y1="20" y2="${H-46}" class="grid z"/>`+T(L+10,H-56,'상대적 저평가 후보','start','lab')+T(W-26,34,'이미 강세인 구간','end','lab');
 const good=P.filter(p=>p.x<mx&&p.y<0).sort((a,b)=>(a.y-b.y)),nm=k=>k.replace('|',' ')+'평',box=[];
 P.sort((a,b)=>b.n-a.n).forEach(p=>{const on=IV.z=='all'||p.z==IV.z,r=5+Math.sqrt(p.n)*2.2;s+=`<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="${r}" fill="${on?'var(--c2)':'var(--c0)'}" fill-opacity="${on?.75:.3}" stroke="var(--card)" stroke-width="2" class="pt" tabindex="0" data-tip="${p.z}구역 ${nm(p.k)} · 환산 ${f(p.e,1)}억 · 공시가배수 ${p.x.toFixed(2)} · 평소 대비 ${pc(p.y)} · 12개월 ${p.n}건"/>`;
  p.r=r;p.on=on});
 P.filter(p=>p.on).sort((a,b)=>Math.abs(b.y)-Math.abs(a.y)).forEach(p=>{const lx=X(p.x),w=nm(p.k).length*10;for(const ly of [Y(p.y)-p.r-4,Y(p.y)+p.r+13]){if(box.some(b=>Math.abs(b[0]-lx)<(b[2]+w)/2&&Math.abs(b[1]-ly)<14)||lx-w/2<L||lx+w/2>W-20||P.some(q=>q!=p&&Math.abs(X(q.x)-lx)<w/2+q.r&&Math.abs(Y(q.y)-(ly-4))<q.r+6))continue;box.push([lx,ly,w]);s+=T(lx,ly,nm(p.k),'middle','lab sm');break}});
 $('#map').innerHTML=`<div class="cw"><svg viewBox="0 0 ${W} ${H}" role="img">${s}</svg></div><p class="note"><b>세로축</b>은 이 단지·평형이 지난 3년의 평소 가격 관계보다 요즘 비싸게(+) 또는 싸게(−) 거래되는 정도입니다. 원이 클수록 거래가 많습니다. 과거에는 이런 격차가 다음 반기까지 평균 3분의 1가량만 남았지만, 거래가 적어 생긴 우연도 섞여 있으니 층·향·수리 상태를 꼭 확인하세요.</p>`+tv(['구역','단지·평형','환산 시세(억)','공시가배수','평소 대비','12개월 건수'],P.slice().sort((a,b)=>a.y-b.y).map(p=>tr([p.z,nm(p.k),f(p.e,1),p.x.toFixed(2),(p.y*100).toFixed(1),p.n])));
 if(good.length)$('#map').insertAdjacentHTML('afterbegin',`<p class="pick3">살펴볼 후보 ${good.filter(p=>IV.z=='all'||p.z==IV.z).slice(0,3).map(p=>`<span><b>${p.z}구역 ${nm(p.k)}</b> 환산 ${f(p.e,1)}억 · 평소 대비 ${pc(p.y)}</span>`).join('')||'<span>이 구역에는 없습니다</span>'}</p>`)}
/* ───────── 부동산세금 · 지위승계 체크 ───────── */
function legacyTab(key){
 const tax=key=='tax';$('#m').innerHTML=(tax?'':'<div class="vbar" id="vb"></div>')+`<section><h2>${tax?'부동산세금':'지위승계 체크'}<small>${tax?'취득세 · 보유세 · 양도세 · 입주권 · 대체주택 · 재초환 (2026.12.2 국회 통과 개정 세법 반영)':'조합원 지위승계(도정법 §39) · 5년 재당첨 제한(§72)'}</small></h2><iframe id="fr" class="em" title="${tax?'부동산세금 계산기':'지위승계 체크리스트'}" src="legacy.html?v=20#${key}"></iframe></section>`;
 $('#fr').onload=()=>{if(tax)return;const d=$('#fr').contentDocument,v=d.querySelector('#vText'),s=d.querySelector('#verdict');if(!v)return;
  const up=()=>{const b=$('#vb');if(!b)return;const re5=d.querySelector('.cksub-t.on');b.hidden=re5&&re5.dataset.ctab!='succ';b.className='vbar '+s.className;b.textContent='현재 판정 · '+v.textContent};up();new MutationObserver(up).observe(d.querySelector('#checkView'),{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class']})}}
