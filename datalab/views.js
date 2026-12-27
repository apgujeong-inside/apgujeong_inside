/* 압구정 인사이드 데이타랩 · 오늘의 압구정 / 가격 인사이트 / 세금·지위승계 화면 */
const ZN={1:'1구역',2:'2구역',3:'3구역',4:'4구역',5:'5구역',6:'6구역',기:'기타'},WD='일월화수목금토';
// 관리자용 : 주소 뒤에 ?admin 을 한 번 붙여 열면 이 기기에 기억하고, ?admin=off 로 끈다 (화면만 나누는 것이며 보안 기능은 아님)
const ADMIN=(()=>{const q=new URLSearchParams(location.search);try{if(q.has('admin'))q.get('admin')=='off'?localStorage.removeItem('admin'):localStorage.setItem('admin','1');return localStorage.getItem('admin')=='1'}catch(e){return q.has('admin')&&q.get('admin')!='off'}})();
const DISC=`<h2>유의사항 및 면책 고지</h2><ul>
<li><b>계산 결과의 성격</b> 이 사이트의 분담금, 총 투자금액, 세금 계산은 현행 세법과 2026년 12월 2일 국회를 통과한 개정 세법, 조합 공개 자료 등을 바탕으로 한 참고용 추정치입니다. 세액이나 분담금을 확정하는 자료가 아니며 법적 효력이 없습니다.</li>
<li><b>실제와 달라질 수 있는 부분</b> 세액은 취득·양도 시기, 세대 구성, 비과세·감면 요건에 따라, 분담금은 감정평가, 관리처분계획, 공사비 변동에 따라 달라집니다. 2027년 이후 세금은 시행령과 세부 요건이 정해지면서 바뀔 수 있습니다. 세대수와 층수는 인허가 과정에서 변경될 수 있습니다.</li>
<li><b>거래 자료</b> 실거래신고와 토지거래허가는 공공기관이 공개한 신고 자료를 정리한 것으로 신고 지연, 정정, 해제로 바뀔 수 있습니다. 매매약정은 정식 계약 전 단계이므로 실제 계약 내용과 다를 수 있습니다. 최저매물호가는 조사한 날의 광고 가격을 단지·평형별로 정리한 참고 통계이며 특정 매물을 광고하는 것이 아닙니다.</li>
<li><b>오류 가능성</b> 자료를 모으고 계산하는 과정에서 사람이나 시스템(인공지능 포함)의 오류나 누락이 있을 수 있으며, 결과의 정확성·완전성·최신성을 보증하지 않습니다.</li>
<li><b>전문가 확인</b> 매수·매도 등 중요한 결정을 하시기 전에는 세무사 등 전문가와 상담하시고 국세청 홈택스, 해당 조합, 관할 구청에서 반드시 확인하시기 바랍니다.</li>
<li><b>책임 범위</b> 압구정 인사이드 공인중개사사무소는 고의 또는 중대한 과실이 있는 경우를 제외하고, 이 사이트의 자료와 계산 결과를 이용하거나 이를 근거로 판단하여 생긴 손해에 대해 책임을 지지 않습니다. 다만 중개계약에 따른 확인·설명 의무 등 법령에서 정한 책임은 이 고지로 제한되지 않습니다.</li></ul>`;
const FOOT='압구정 인사이드 공인중개사 사무소\n대표 오정훈\n📱 010 2132 0815';
const pc=(x,p=1)=>x==null||!isFinite(x)?'-':(x>0?'+':x<0?'−':'')+Math.abs(x*100).toFixed(p)+'%';
const cls=x=>x>0?'up':x<0?'down':'';
// 등락 : 화살표와 숫자를 각각 제자리에 세워 위아래 줄이 맞게 한다
const mvT=x=>x==null?'<span class="mv"><i></i><b>-</b></span>':`<span class="mv ${cls(x)}"><i>${x>0?'▲':x<0?'▼':''}</i><b>${f2(Math.abs(x))}</b></span>`;
// 숫자 칸 : 오른쪽 줄 맞춤, 추정한 값이면 숫자 옆에 '추정'
const nw=(t,est)=>`<span class="numc">${est&&t!='-'?'<em class="est">추정</em>':''}${t}</span>`;
// 대지지분(평) : 세대 자료의 ㎡ 값으로 되돌려 소수점 셋째 자리까지
const landT=x=>{if(!x)return'-';const M=D._lm||(D._lm=(()=>{const m={};Z.forEach(z=>D.zones[z].b.forEach(b=>m[b[2]]=b[6]));return m})());return((M[x]||x*3.305785)/3.305785).toFixed(3)};
// 약정의 동·층이 정해지지 않았으면 공시가·대지지분(과 그 값으로 계산한 수치)은 추정이다. p[16]=엑셀의 산정기준
const pEst=p=>!p[4]||!p[5]||!!(p[16]&&p[16]!='동·층');
const pWhy=p=>!p[4]&&!p[5]?'동·층 미확정':!p[4]?'동 미확정':!p[5]?'층 미확정':pEst(p)?'면적 기준 추정':'';
const ENOTE='<b>추정</b> 표시는 약정의 동이나 층이 아직 확정되지 않아 같은 단지·면적 자료로 계산한 값입니다. 확정되면 달라질 수 있습니다.';
const zoneBar=(id,on,all='전체')=>`<div class="seg" id="${id}">${[['all',all],...Z.map(z=>[z,z+'구역'])].map(([k,t])=>`<button type="button" data-z="${k}" class="${k==on?'on':''}">${t}</button>`).join('')}</div>`;
const MM=()=>D._m||(D._m=IN.build(D));
const IS=()=>D._is||(D._is=(()=>{const M=MM();return{M,pl:IN.pipeline(D)}})());

/* ───────── 매매약정 ───────── */
const PNOTE='매매약정은 정식 계약 전 단계로, 실제 계약 때 금액 등 내용이 변경되거나 수정될 수 있습니다.';
// 약정가를 같은 단지·평형의 최근 실거래신고와 비교
const lastDeal=(nm,py)=>{const k=nm+'|'+py,c=D._ldl||(D._ldl={});if(k in c)return c[k];const f=IN.shift(D.asof,-365);return c[k]=MM().all.filter(d=>IN.key(d)==k&&d[2]>f&&!reReport(d)).pop()||null}; // 최근 1년 안의 마지막 실거래신고
function pledgeGap(p){const l=lastDeal(p[1],p[3]),e=l?l[6]:null;return{e,g:e&&p[6]?p[6]/e-1:null}}
function pledgeNote(a){return'<p class="note"><b>'+PNOTE+'</b> 아직 국토부에 신고된 거래가 아니며, 토지거래허가 결과나 사정에 따라 해지될 수도 있습니다.<br>'+(a.some(pEst)?ENOTE+'<br>':'')+'등락은 '+bsN()+'의 이전 약정과 실거래신고 중 더 최근 것과 비교한 차이이며, 해제 후 재신고된 거래는 비교 대상에서 뺐습니다. 층과 향 차이는 반영하지 않습니다.</p>'}

/* 등락 : 같은 구역·같은 평형이면 단지를 가리지 않고 바로 앞 매매와 비교한다. BASIS 'c' 로 바꾸면 같은 단지·같은 평형끼리만 비교 */
let BASIS='z';
const gk=o=>(BASIS=='c'||!Z.includes(String(o[0]))?o[1]:o[0])+'|'+o[3],bsN=()=>BASIS=='c'?'같은 단지·같은 평형':'같은 구역·같은 평형';
const bsD=(dt,at)=>Date.parse(at)-Date.parse(dt)>365*864e5?dt.slice(0,7).replace('-','.'):+dt.slice(5,7)+'/'+ +dt.slice(8,10); // 1년이 넘은 비교는 연도를 보여 준다
const bsO=(b,y,at)=>({nm:b[1],amt:b[6],d:bsD(b[2],at),k:y?'약정':'신고'}),bsT=b=>`${b.nm} ${f2(b.amt)}억 (${b.d} ${b.k})`;
// 약정 : 그 전의 약정과 실거래신고 중 더 최근 것 (같은 날이면 약정 먼저, 약정끼리는 나중 등록분)
function pledgeBase(p){const q=prevDeal(p).b;let b=null;D.pledges.forEach(o=>{if(o!==p&&gk(o)==gk(p)&&o[6]&&o[2]<p[2]&&!/해지|취소/.test(o[7])&&(!b||o[2]>b[2]||(o[2]==b[2]&&(o[15]||0)>(b[15]||0))))b=o});
 const y=b&&(!q||b[2]>=q[2]),r=y?b:q;return r?{v:+(p[6]-r[6]).toFixed(2),b:bsO(r,y,p[2])}:null}

/* ───────── 오늘의 압구정 (첫 화면) ───────── */
let BR={z:'all',k:'',m:null,d:null};
const LAND={"미성1차|34":18.65,"미성1차|50":27.29,"미성1차|58":32.14,"미성2차|32":10.96,"미성2차|47":17.47,"미성2차|56":20.75,"신현대9차|35":19.02,"신현대9차|50":26.7,"신현대11차|35":18.9,"신현대11차|36":18.9,"신현대11차|57":28.8,"신현대11차|61":30.84,"신현대12차|35":18.2,"신현대12차|39":20.25,"신현대12차|51":26.25,"신현대12차|56":28.76,"신현대12차|60":30.88,"현대1차|43":17.57,"현대1차|54":21.97,"현대1차|65":26.28,"현대2차|53":21.97,"현대2차|54":21.97,"현대2차|65":26.28,"현대3차|33":12.77,"현대4차|44":36.5,"현대5차|35":17.64,"현대6차|48":22.84,"현대6차|52":24.2,"현대6차|65":30.42,"현대7차|48":22.39,"현대7차|52":24.2,"현대7차|65":30.42,"현대7차|80":37.75,"현대10차|35":17.66,"현대10차|50":25.11,"현대13차|36":21.85,"현대14차|32":17.27,"현대65동|81":35,"대림빌라트|76":25.48,"현대빌라트|73":25.86,"현대8차|35":18.77,"현대8차|54":28.42,"한양3차|39":17.71,"한양3차|55":25.49,"한양4차|33":15.11,"한양4차|69":36.08,"한양6차|35":19.28,"한양6차|53":27.39,"한양1차|20":9,"한양1차|27":11,"한양1차|32":14,"한양1차|37":16,"한양1차|41":17.99,"한양2차|49":24.4,"한양2차|59":29.54,"한양2차|86":41.52,"한양5차|32":15.09,"한양5차|40":18.13,"한양5차|54":25.35,"한양7차|35":19.13,"한양7차|46":24.46,"한양8차|64":34,"한양8차|67":35.86};
function fixData(j){const ok=t=>/^\d{4}-\d\d-\d\d$/.test(t||'')&&t<=TODAY(),l=[...j.deals.flatMap(d=>[d[12],d[8]==2?d[14]:'']),...j.permits.map(p=>p[2]),...(j.pledges||[]).map(p=>p[2])].filter(ok).sort().pop();if(l&&(!j.asof||l>j.asof))j.asof=l;if(j.asks)j.asks.rows.forEach(r=>{if(r[3]==null)r[3]=LAND[r[1]+'|'+r[2]]??null});return j}
const TODAY=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Seoul'}); // 한국 시간 기준 오늘
const OPEN0='2026-12'; // 공개일 기록을 시작한 달
const KIND={o:['신규신고','k-o'],p:['토지허가','k-p'],c:['매매해제','k-c'],y:['매매약정','k-y']};
function events(z){const E={},add=(dt,k,r)=>{if(!/^\d{4}-\d\d-\d\d/.test(dt||''))return;const o=E[dt]=E[dt]||{o:[],p:[],c:[],y:[]};o[k].push(r)},ok=r=>z=='all'||r[0]==z;
 D.deals.filter(ok).forEach(d=>{if(d[8]==2)add(d[14],'c',d);else{const op=/^\d{4}-/.test(d[12]||'');if(!op||d[2]<OPEN0)add(d[2],'o',d);if(op)add(d[12],'o',d)}}); // 신규공개: 공개일 기준, 공개일이 없거나 2026.12 이전 계약은 계약일에도 표시
 D.permits.filter(ok).forEach(p=>add(p[2],'p',p));D.pledges.filter(ok).forEach(p=>add(p[2],'y',p));return E}
// 원계약이 해제되고 다시 신고된 거래는 새 가격이 아니므로 비교 대상에서 뺀다
const reReport=o=>/해제 후.*재신고/.test(o[15]||'');
function prevDeal(d){let b=null,mx=0;const g=gk(d);D.deals.forEach(o=>{if(o[8]!=2&&o[6]&&o[2]<d[2]){if(gk(o)==g&&!reReport(o)&&(!b||o[2]>=b[2]))b=o;if(o[1]==d[1]&&o[3]==d[3])mx=Math.max(mx,o[6])}});return{b,high:mx>0&&d[6]>mx}} // 신고가는 같은 단지·평형 안에서만 따진다
const permitLabel=p=>p[4]=='no'?'불허가':p[4]=='cancel'?'취소':String(p[5]).includes('복지')?'복지편익시설':'허가';
// 구역 경계: 서울시 도시계획사업(서울플랜+) 공간정보 2026.9 / 한강·도로·역은 약도
const MAP={"H":622,"Z":{"1":"M321.1 483.7L266.3 502.1L282.9 551.7L208.6 573.5L136.1 538.4L133.2 535.6L120.0 510.9L151.6 489.7L164.7 477.9L189.4 464.7L294.3 403.7Z","2":"M491.4 215.2L336.9 370.7L316.2 388.4L300.2 399.9L310.2 430.0L370.7 409.7L404.6 510.9L519.8 472.3L502.1 420.2L561.8 400.2L556.0 383.0L569.9 378.3L537.8 321.8L525.6 296.4L516.1 270.0L501.2 215.2Z","3":"M523.5 211.7L519.1 191.1L520.5 185.9L559.0 150.1L573.4 140.0L602.9 127.2L625.1 121.2L656.1 118.0L696.1 119.4L723.6 124.2L743.9 130.9L763.7 139.9L792.7 158.8L815.9 174.5L832.5 193.6L863.8 217.1L885.5 235.1L891.7 241.8L892.3 251.6L877.6 288.3L792.2 291.4L798.2 392.1L760.2 395.5L726.9 402.0L628.5 434.9L612.9 408.9L614.3 358.2L587.0 362.6L559.5 313.1L545.4 283.1L534.9 252.1Z","4":"M942.4 264.0L971.8 279.6L983.9 283.0L1040.4 317.1L990.2 403.7L1041.5 436.3L1026.7 464.3L1052.0 480.9L1043.3 495.0L937.3 427.3L913.2 415.2L895.3 407.9L861.1 397.9L858.3 392.8L884.0 323.5L883.4 322.0L901.4 274.5L905.9 267.0L909.9 263.4L917.3 260.0L922.2 259.4Z","5":"M1040.4 317.1L1170.2 394.9L1159.3 411.3L1111.3 496.2L1060.8 466.5L1052.0 480.9L1026.7 464.3L1041.5 436.3L990.2 403.7Z","6":"M1173.1 541.0L1118.4 507.1L1176.9 403.5L1181.3 402.6L1280.0 474.0L1270.2 490.8L1268.4 489.5L1241.1 537.3L1191.3 509.1Z"},"C":{"1":[227,498],"2":[449,374],"3":[690,260],"4":[955,363],"5":[1078,407],"6":[1197,478]},"land":"M-1500 1015C-1350 965 -757 766 -600 715C-443 665 -573 714 -560 712C-547 710 -533 707 -520 703C-507 699 -493 694 -480 689C-467 685 -453 679 -440 674C-427 668 -413 663 -400 657C-387 652 -373 646 -360 640C-347 635 -333 629 -320 624C-307 618 -293 613 -280 607C-267 601 -253 596 -240 590C-227 585 -213 579 -200 573C-187 568 -173 562 -160 557C-147 551 -133 545 -120 540C-107 534 -93 529 -80 523C-67 517 -53 512 -40 506C-27 500 -13 495 0 489C13 484 27 478 40 472C53 467 67 461 80 455C93 450 107 444 120 438C133 432 147 426 160 419C173 413 187 406 200 399C213 391 227 383 240 375C253 366 267 357 280 347C293 337 307 326 320 315C333 304 347 292 360 279C373 267 387 254 400 242C413 229 427 216 440 204C453 192 467 180 480 169C493 157 507 144 520 134C533 123 547 113 560 106C573 98 587 94 600 90C613 87 627 85 640 83C653 82 667 82 680 83C693 83 707 84 720 87C733 89 747 93 760 98C773 103 787 111 800 119C813 126 827 135 840 143C853 151 867 160 880 169C893 178 907 186 920 195C933 203 947 211 960 219C973 227 987 235 1000 243C1013 250 1027 258 1040 265C1053 273 1067 280 1080 288C1093 295 1107 303 1120 310C1133 318 1147 325 1160 332C1173 339 1187 346 1200 353C1213 359 1227 366 1240 372C1253 378 1267 384 1280 390C1293 396 1307 402 1320 407C1333 413 1347 419 1360 424C1373 430 1387 436 1400 441C1413 447 1427 453 1440 458C1453 464 1467 469 1480 475C1493 481 1507 486 1520 492C1533 497 1547 503 1560 509C1573 514 1587 520 1600 525C1613 531 1627 537 1640 542C1653 548 1667 553 1680 559C1693 565 1707 570 1720 576C1733 581 1747 587 1760 592C1773 598 1787 604 1800 609C1813 615 1827 620 1840 626C1853 631 1867 636 1880 641C1893 645 1907 650 1920 653C1933 657 1797 610 1960 661C2123 712 2743 911 2900 961L2900 2000L-1500 2000Z","road":"M-1500 1050C-1300 998 -565 808 -300 735C-35 662 4 638 88 612C173 586 175 587 208 578C240 569 248 567 281 557C314 546 364 529 404 515C443 502 481 489 518 477C556 464 595 450 627 439C659 429 683 420 711 412C739 405 778 400 797 397C816 394 818 394 828 394C838 395 844 396 856 399C868 402 883 407 897 412C911 418 914 418 938 433C962 447 1012 484 1042 500C1071 515 1091 518 1113 528C1134 538 1141 543 1169 558C1196 574 1190 578 1278 622C1367 666 1430 699 1700 820C1970 941 2700 1262 2900 1350","dong":"M608 517C605 504 597 468 591 443C586 418 581 386 575 368C569 350 563 346 556 334C550 323 542 310 537 296C532 282 530 267 525 251C521 235 520 230 510 202C501 175 484 132 467 85C450 39 418 -52 408 -79","sung":"M831 464C834 453 844 421 851 399C857 378 865 358 873 335C880 313 886 295 897 264C907 233 921 192 936 150C951 107 969 52 984 7C999 -39 1019 -101 1026 -122","st":[[599,477],[1087,550]]};
const APT={1:'미성 1·2차',2:'신현대 9·11·12차',3:'현대 1~7·10·13·14차',4:'현대8차, 한양 3·4·6차',5:'한양 1·2차',6:'한양 5·7·8차'};
const apt=z=>D.stages.zones[z].apt||APT[z]; // data.json에 적힌 단지 이름이 우선
const zoneTabs=z=>`<div class="zt" role="group" aria-label="구역 선택"><button type="button" data-go="z" class="${z=='all'?'on':''}" aria-pressed="${z=='all'}">전체</button>${Z.map(k=>`<button type="button" data-go="${k}" class="${k==z?'on':''}" aria-pressed="${k==z}">${k}구역</button>`).join('')}</div>`;
const pageHead=(t,s,z)=>`<div class="pgh"><h1>${t}</h1><p>${s}</p><span class="as">데이터 기준일 ${D.asof.replace(/-/g,'.')}</span></div>${z?zoneTabs(z):''}`;
// 구역 요약 : 최근 12개월 정상 거래 건수와 평균 지분평당가
// 구역에 그 평형대(lo 이상 hi 미만) 세대가 실제로 있는지 : 세대 목록 기준
const hasPy=(z,lo,hi)=>{const o=D._py||(D._py={});if(!o[z]){const Q=D.zones[z];o[z]=[...new Set(Q.u.split(';').map(u=>+Q.b[u.split(',')[2]][3]))]}return o[z].some(p=>p>=lo&&p<hi)};
const ZS=()=>D._zs||(D._zs=Object.fromEntries(Z.map(z=>{const from=IN.shift(D.asof,-365),a=D.deals.filter(d=>d[0]==z&&d[8]!=2&&d[6]&&d[2]>from),st=D.stages.zones[z];return[z,{n:a.length,jp:avg(a.map(d=>d[10]).filter(Boolean)),pl:st.plan,step:zst(z)||D.stages.steps[Math.max(0,st.now-1)]}]})));
const sd8=t=>t.slice(2).replace(/-/g,'.');
let HZ='2';
function home(){
 const S=ZS(),js=Z.map(z=>S[z].jp).filter(x=>x!=null),lo=Math.min(...js),hi=Math.max(...js),tint=z=>S[z].jp==null?'var(--z0)':`color-mix(in srgb,var(--z1) ${Math.round((S[z].jp-lo)/((hi-lo)||1)*100)}%,var(--z0))`,[s1,s2]=MAP.st;
 $('#m').innerHTML=`<section class="map full tp" id="map0"><div class="wrap tpg"><div class="tpl"><svg viewBox="${innerWidth<760?'90 40 1240 560':'70 45 1270 545'}" role="img" aria-label="압구정 1구역부터 6구역까지의 위치와 모양. 구역을 누르면 아래 가격이 그 구역으로 바뀝니다."><path d="${MAP.land}" fill="var(--soft)"/><g fill="none" stroke="var(--road)" stroke-linecap="round"><path d="${MAP.road}" stroke-width="15"/><path d="${MAP.dong}" stroke-width="13"/><path d="${MAP.sung}" stroke-width="13"/></g>
 ${Z.map(z=>`<g class="zg" data-z="${z}"><path d="${MAP.Z[z]}" style="fill:${tint(z)}"/></g>`).join('')}${Z.map(z=>{const[x,y]=MAP.C[z],m=siSort(AK().filter(o=>o.z==z),'lo')[0];return`<g class="zg" data-z="${z}"><text class="zn" x="${x}" y="${y-4}" text-anchor="middle">${z}구역</text><text class="zp" x="${x}" y="${y+26}" text-anchor="middle">${m?f2(m.ask)+'억':''}</text></g>`}).join('')}
 <g class="mt"><text class="han" x="150" y="120">한강</text><text class="cap" x="96" y="158">금액은 구역별 최저매물호가</text><text x="446" y="78" text-anchor="end">동호대교</text><text x="980" y="78">성수대교</text><text x="745" y="478" transform="rotate(-9 745 478)">압구정로</text><circle cx="${s1[0]}" cy="${s1[1]+18}" r="7"/><text x="${s1[0]+14}" y="${s1[1]+24}">압구정역</text><circle cx="${s2[0]}" cy="${s2[1]+14}" r="7"/><text x="${s2[0]+14}" y="${s2[1]+20}">압구정로데오역</text><g transform="translate(1310 92) rotate(14)"><path d="M0 -26L9 8L0 2L-9 8Z"/><text x="0" y="30" text-anchor="middle">북</text></g></g></svg>
 <h1 class="sr">압구정 재건축 매매약정과 최저매물호가</h1>
 <div class="find"><label for="q">어느 단지, 몇 평을 찾으세요?</label><form id="qf"><input id="q" type="text" autocomplete="off" enterkeyhint="search" placeholder="신현대9차 35평"><button type="submit">찾기</button></form><div id="hits" hidden></div></div>${pulse()}${freshBar()}</div>
 ${topSide()}</div></section>
 <section class="pls"><p class="note"><b>${PNOTE}</b> 최저매물호가는 집주인 매물을 먼저, 없으면 일반 매물을 보여 줍니다. ${AK().length?askSrc():''}</p></section>
 <section class="full" id="brief"></section>
 <section id="sihome"><div class="ti"><h2>구역별 시세</h2><span>평형을 누르면 가격 흐름, 총 투자금액, 일정이 한 화면에 나옵니다</span></div><div class="zt" id="hz" role="group" aria-label="구역 선택">${Z.map(z=>`<button type="button" data-z="${z}">${z}구역</button>`).join('')}</div><div id="zpl"></div><div class="zi" id="zi"></div></section>
 ${budgetStrip()}
 ${NEWS(()=>1).length?`<section id="news"><div class="ti"><h2>재건축 소식</h2><span>${D.stages.asof} 기준 · 제목을 누르면 내용이 나옵니다</span></div>${newsList(NEWS(n=>n.z!='0').slice(0,6),1)}</section>`:''}
 <section id="index"><div class="ti"><h2>압구정 가격지수</h2><span>같은 단지, 같은 평형끼리 비교한 최근 3년 흐름</span></div><div id="hix"><p class="note">계산하는 중…</p></div><div class="btns"><button type="button" data-go="i">가격 흐름 자세히 보기</button></div><p class="note">맨 위 지도의 금액은 구역마다 가장 낮은 매물의 호가이고, 색은 최근 12개월 평균 지분평당가가 높을수록 진합니다. 구역 모양은 서울시 도시계획사업 공간정보(2026년 9월) 기준이며, 한강과 도로, 역은 약도입니다. 정확한 경계는 고시도면으로 확인하세요.</p></section>`;
 const pick=z=>{if(!z)return;HZ=z;document.querySelectorAll('#hz button').forEach(b=>{b.classList.toggle('on',b.dataset.z==z);b.setAttribute('aria-pressed',b.dataset.z==z)});document.querySelectorAll('.zg').forEach(g=>g.classList.toggle('on',M&&g.dataset.z==z));$('#zpl').innerHTML=zonePlans(z);zoneInfo(z)};let M=0;
 $('.map svg').onclick=e=>{const g=e.target.closest('.zg');if(!g)return;M=1;pick(g.dataset.z);$('#sihome').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'})};$('#hz').onclick=e=>{M=1;pick(e.target.dataset.z)};pick(HZ);
 finder();calendar();
 setTimeout(()=>{const b=$('#hix');if(!b)return;const ko=m=>m.slice(0,4)+'년 '+(+m.slice(5))+'월',M=MM(),a=M.roll(M.rec,3),b0=a.find(o=>o.v!=null),ix=o=>o.v==null?null:100*Math.exp(o.v-b0.v),ml=m=>m.slice(2,4)+'.'+m.slice(5),p=a.filter(o=>o.v!=null),l=p[p.length-1],k=p.reduce((x,y)=>y.v>x.v?y:x);
  b.innerHTML=lineChart(a.map(o=>ml(o.m)),[{n:'전체',c:'var(--c2)',v:a.map(ix)}],{tip:i=>`${a[i].m} · ${a[i].v==null?'거래 부족':ix(a[i]).toFixed(1)} (${a[i].n}건)`})+`<p class="note">${ko(b0.m)} = 100. 가장 높았던 때는 ${ko(k.m)} ${ix(k).toFixed(1)}, ${ko(l.m)}은 ${ix(l).toFixed(1)}입니다. 최근 두 달은 신고가 덜 끝나 바뀔 수 있습니다.</p>`;bindTips(b)},30)}
function zoneInfo(z){const o=ZS()[z],a=D.deals.filter(d=>d[0]==z&&d[8]!=2&&d[6]&&d[3]&&!reReport(d)).sort((x,y)=>y[2].localeCompare(x[2])).slice(0,4),K=(t,v)=>`<div><small>${t}</small><b>${v}</b></div>`;
 $('#zi').innerHTML=`<div class="l"><h2>${z}구역 <span>${apt(z)}</span></h2><div class="kpi four">${K('총 세대수',f(o.pl.old))}${K('신규 세대수',o.pl.neu?f(o.pl.neu):'미정')}${K('층 높이',o.pl.fl?o.pl.fl+'층':'미정')}${K('사업단계',o.step)}</div>${(()=>{const m=AK().filter(q=>q.z==z).sort((x,y)=>x.ask-y.ask)[0];return m?`<p class="mn">지금 가장 낮은 호가 <b>${f2(m.ask)}억</b> <small>${m.nm} ${m.py}평${m.src=='일반'?' · 일반 매물':' · 집주인 매물'}</small></p>`:''})()}${(()=>{const p=YP().find(p=>p[0]==z);return p?`<p class="mn">가장 최근 매매약정 <b>${f2(p[6])}억</b> <small>${p[1]} ${p[3]}평 · ${md(p[2])} 약정</small></p>`:''})()}<div class="btns"><button type="button" data-go="${z}" data-at="s3">매매 기록 보기</button><button type="button" data-go="${z}" data-at="s2">내 집 순위와 예상 평형</button><button type="button" data-go="${z}" data-at="s4">총 투자금액 계산</button></div></div>
 <div class="r"><h3>${z}구역 최근 거래</h3><ul class="rc">${a.map((d,i)=>`<li><button type="button" data-i="${i}"><span><b>${d[1]} ${d[3]}평</b> <small>${sd8(d[2])}</small></span><b class="p">${f2(d[6])}억</b></button></li>`).join('')}</ul></div>`;
 $('#zi .rc').onclick=e=>{const b=e.target.closest('[data-i]');if(b){const d=a[b.dataset.i];openDeals(z,d[1],d[3])}}}
// 단지·평형을 골라 그 구역의 매매 데이타 조회로 바로 이동
function openDeals(z,nm,py){if(isPlan(slug(nm,py)))return openPlan(nm,py);dealOpen({z,c:nm,p:String(py),m:'36'})}
function openZoneDeals(z,nm,py){PRE={nm,py};go(z,'s3')} // 동·대지지분까지 고르는 구역 화면
/* 검색 : 단지·평형마다 최근 거래 한 건 */
const FIND=()=>D._fd||(D._fd=(()=>{const g={};D.deals.forEach(d=>{if(d[8]==2||!d[6]||!d[3]||!Z.includes(d[0]))return;const k=d[1]+'|'+d[3],o=g[k]=g[k]||{z:d[0],nm:d[1],py:d[3],n:0,l:null};o.n++;if(!reReport(d)&&(!o.l||d[2]>o.l[2]))o.l=d});return Object.values(g).filter(o=>o.l).sort((a,b)=>b.l[2].localeCompare(a.l[2]))})());
function findDeals(q){const w=q.replace(/압구정|아파트|재건축/g,' ').replace(/([1-6])\s*구역/g,' $1구역 ').replace(/(\d+)\s*평/g,' $1평 ').replace(/([가-힣])\s+(\d+(?:차))/g,'$1$2').trim().split(/\s+/).filter(Boolean);if(!w.length)return null;
 return FIND().filter(o=>w.every(t=>/^\d구역$/.test(t)?o.z==t[0]:/^\d+평$/.test(t)?o.py==parseInt(t):/^\d+$/.test(t)?o.py==+t:t.startsWith('구현대')?o.nm.startsWith(t.slice(1)):o.nm.includes(t))).sort((a,b)=>b.nm.startsWith(w[0])-a.nm.startsWith(w[0])).slice(0,6)}
function finder(){const q=$('#q'),h=$('#hits');let r=[];const show=()=>{const x=findDeals(q.value);r=x||[];h.hidden=!x;h.innerHTML=r.map((o,i)=>`<button type="button" data-i="${i}"><span><b>${o.nm} ${o.py}평</b><small>${o.z}구역 · ${sd8(o.l[2])} 계약 · 거래 ${f(o.n)}건${(()=>{const k=AK().find(q=>q.k==o.nm+'|'+o.py);return k?' · 최저매물호가 '+f2(k.ask)+'억':''})()}</small></span><b class="p">${f2(o.l[6])}억</b></button>`).join('')||'<p>찾기를 누르면 매매검색에서 찾아봅니다.</p>'},pick=o=>o&&openDeals(o.z,o.nm,o.py);
 q.oninput=q.onfocus=show;$('#qf').onsubmit=e=>{e.preventDefault();show();if(r[0])pick(r[0]);else if(q.value.trim()){dSearch(q.value);go('deal')}};h.onclick=e=>{const b=e.target.closest('[data-i]');if(b)pick(r[b.dataset.i])};q.onkeydown=e=>{if(e.key=='Escape')h.hidden=true;if(e.key=='ArrowDown'&&!h.hidden){const b=h.querySelector('button');if(b){e.preventDefault();b.focus()}}}}
document.addEventListener('pointerdown',e=>{const h=document.querySelector('#hits');if(h&&!(e.target.closest&&e.target.closest('.find')))h.hidden=true});
/* 달력 */
const SHORT={o:'신고',p:'토허',y:'약정',c:'해제'},KO=['o','p','y','c'];
function calendar(foc){
 const E=events(BR.z);const now=TODAY();if(!BR.m){BR.d=now;BR.m=now.slice(0,7)}
 const y=+BR.m.slice(0,4),m=+BR.m.slice(5),first=new Date(Date.UTC(y,m-1,1)).getUTCDay(),last=new Date(Date.UTC(y,m,0)).getUTCDate(),pm=IN.addM(BR.m,-1),ks=BR.k?[BR.k]:KO,sum=(ym,k)=>Object.keys(E).filter(d=>d.startsWith(ym)).reduce((s,d)=>s+E[d][k].length,0);
 const sub=k=>k=='o'&&BR.m==OPEN0?'국토부에 올라온 날 기준':k=='o'&&BR.m<OPEN0?'계약일 기준, 전월 '+sum(pm,k):k=='y'&&pm<OPEN0?'2026.12부터 기록':'전월 전체 '+sum(pm,k)+'건';
 let cells='<span class="day off"></span>'.repeat(first);
 for(let d=1;d<=last;d++){const dt=`${BR.m}-${String(d).padStart(2,'0')}`,e=E[dt],g=e?ks.filter(k=>e[k].length):[],n=g.reduce((s,k)=>s+e[k].length,0);
  cells+=`<button type="button" class="day h${!n?0:n<3?1:n<9?2:3}${dt==BR.d?' sel':''}${dt==now?' now':''}" data-d="${dt}" aria-pressed="${dt==BR.d}" aria-label="${m}월 ${d}일${dt==now?' 오늘':''} ${n}건"><b>${d}</b>${dt==now?'<em>오늘</em>':''}${g.map(k=>`<i class="many">${SHORT[k]} ${e[k].length}</i>`).join('')}${n?`<i class="few">${n}건</i>`:''}</button>`}
 const ms=Z.filter(z=>BR.z=='all'||z==BR.z).flatMap(z=>((D.stages.zones[z]||{}).schedule||[]).filter(r=>r[1].startsWith(BR.m.replace('-','.'))).map(r=>`${z}구역 ${r[2]} (${r[1]} 예정)`));
 $('#brief').innerHTML=`<div class="wrap"><div class="cl"><div class="bt"><h2>오늘의 압구정</h2><span class="calnav"><button type="button" data-n="-1" aria-label="이전 달">‹</button>${y}년 ${m}월<button type="button" data-n="1" aria-label="다음 달">›</button></span></div>
 ${zoneBar('bz',BR.z,'전체')}<div class="kd">${KO.map(k=>`<button type="button" data-k="${k}" class="${BR.k==k?'on':''}" aria-pressed="${BR.k==k}"><span>${KIND[k][0]}</span><b>${sum(BR.m,k)}건</b><small>${sub(k)}</small></button>`).join('')}</div>
 <div class="cal">${[...WD].map(w=>`<span class="wd">${w}</span>`).join('')}${cells}</div>
 <div class="ti" style="margin:12px 0 0"><span>날짜를 누르면 그날 내용이, 위 네 칸을 누르면 그 종류만 나옵니다</span><div class="lgd">적음<i style="background:var(--l1)"></i><i style="background:var(--l2)"></i><i style="background:var(--l3)"></i>많음</div></div>
 ${ms.length?`<p class="note"><b>이달 재건축 일정</b><br>${ms.join('<br>')}</p>`:''}<p class="note">신규신고는 2026년 12월부터 국토부 자료에 새로 올라온 날, 그 이전 달은 올라온 날 기록이 없어 계약일 기준으로 표시합니다.</p></div><div id="dayBox"></div></div>`;
 $('#bz').onclick=e=>{const z=e.target.dataset.z;if(z){BR.z=z;calendar(`#bz [data-z="${z}"]`)}};
 $('.kd').onclick=e=>{const b=e.target.closest('[data-k]');if(b){BR.k=BR.k==b.dataset.k?'':b.dataset.k;calendar(`.kd [data-k="${b.dataset.k}"]`)}};
 $('.calnav').onclick=e=>{const n=+e.target.dataset.n;if(n){BR.m=IN.addM(BR.m,n);const ds=Object.keys(E).filter(d=>d.startsWith(BR.m)).sort();BR.d=BR.m==now.slice(0,7)?now:ds[ds.length-1]||BR.m+'-01';calendar(`.calnav [data-n="${n}"]`)}};
 $('.cal').onclick=e=>{const b=e.target.closest('[data-d]');if(!b)return;BR.d=b.dataset.d;document.querySelectorAll('.day.sel').forEach(x=>{x.classList.remove('sel');x.setAttribute('aria-pressed',false)});b.classList.add('sel');b.setAttribute('aria-pressed',true);dayBox(E);if($('#dayBox').getBoundingClientRect().top>innerHeight-260)$('#dayBox').scrollIntoView({behavior:'smooth',block:'start'})};
 if(foc&&$(foc))$(foc).focus({preventScroll:true});dayBox(E)}
function dayBox(E){
 // 오늘 올라온 기록이 아직 없으면 그 사실을 알리고 가장 최근 기록을 이어서 보여 준다
 const td=TODAY(),cn=d=>(BR.k?[BR.k]:KO).reduce((s,k)=>s+((E[d]||{})[k]||[]).length,0),lt=BR.d==td&&!cn(td)?Object.keys(E).filter(d=>d<td&&cn(d)).sort().pop():null,day=lt||BR.d,td0=new Date(td+'T00:00:00Z');
 const e0=E[day]||{o:[],p:[],c:[],y:[]},e=BR.k?{o:[],p:[],c:[],y:[],[BR.k]:e0[BR.k]}:e0,cnt=KO.reduce((s,k)=>s+e[k].length,0),dt=new Date(day+'T00:00:00Z'),title=`${dt.getUTCMonth()+1}월 ${dt.getUTCDate()}일 (${WD[dt.getUTCDay()]})`,txt=[];
 const dl=d=>{const rr=reReport(d),p=rr?{b:null,high:false}:prevDeal(d),v=p.b?+(d[6]-p.b[6]).toFixed(2):null;return{p,v,rr,nm:`${ZN[d[0]]} ${d[1]} ${d[3]||'-'}평`,fl:`${d[4]!='-'?d[4]+'동 ':''}${d[5]}층`}};
 const row=(d,k)=>{const x=dl(d);txt.push(`- ${x.nm} ${x.fl} ${f2(d[6])}억${k!='c'&&x.v?` (직전 대비 ${x.v>0?'+':'−'}${f2(Math.abs(x.v))}억)`:''}${k!='c'&&x.p.high?' [신고가]':''}${k!='c'&&x.rr?' [해제 후 재신고]':''}${k=='o'?` · 계약일 ${d[2]}`:''}`);
  return`<li><div><b>${x.nm}</b><small>${x.fl} · 계약일 ${d[2]}${d[13]=='직거래'?' · 직거래':''}</small>${d[15]?`<small>${won2(d[15])}</small>`:''}</div><div class="amt${k=='c'?' dead':''}"><b>${f2(d[6])}억</b>${k!='c'&&x.v!=null?`<small>${x.p.high?'<span class="up">신고가</span> ':''}${mvT(x.v)}</small><small>직전 ${x.p.b[1]} ${f2(x.p.b[6])}</small><small>${bsD(x.p.b[2],d[2])} 신고</small>`:k!='c'&&x.rr?'<small>재신고</small>':''}</div></li>`};
 const prow=p=>{txt.push(`- ${ZN[p[0]]} ${p[1]} ${permitLabel(p)}`);return`<li><div><b>${ZN[p[0]]} ${p[1]}</b><small>${esc(p[6]||'')}</small></div><div class="amt"><small class="${p[4]=='no'?'up':''}">${permitLabel(p)}</small></div></li>`};
 const yrow=p=>{const q=p[6]!=null?pledgeBase(p):null,v=q?q.v:null,nm=`${ZN[p[0]]} ${p[1]} ${p[3]||'-'}평`,fl=[p[4]?p[4]+'동':'',p[5]?p[5]+'층':''].filter(Boolean).join(' '),st=p[7]&&p[7]!='약정중'?' · '+p[7]:'',memo=/\d+\s*호/.test(p[13]||'')?'':p[13]; // 호수는 표시하지 않는다
  txt.push(`- ${nm} ${fl?fl+' ':''}${f2(p[6])}억${q?` (직전 ${bsT(q.b).replace(/ \(.*/,'')} 대비 ${v>0?'+':v<0?'−':''}${f2(Math.abs(v))}억)`:''} · 약정일 ${p[2]}${st}`);
  return`<li><div><b>${nm}</b><small>${fl?fl+' · ':''}약정일 ${p[2]}${esc(st)}</small>${memo?`<small>${esc(memo)}</small>`:''}</div><div class="amt"><b>${f2(p[6])}억</b>${v!=null?`<small>${mvT(v)}</small><small>직전 ${q.b.nm} ${f2(q.b.amt)}</small><small>${q.b.d} ${q.b.k}</small>`:''}</div></li>`};
 // 구역 순(1→6, 기타), 같은 구역은 최근 날짜 순, 같은 날은 단지·평형 순
 const zo=r=>'123456'.includes(r[0])?+r[0]:9,srt=a=>[...a].sort((x,y)=>zo(x)-zo(y)||y[2].localeCompare(x[2])||String(x[1]).localeCompare(y[1],'ko',{numeric:true})||(+x[3]||0)-(+y[3]||0));
 const blk=(k,t,fn)=>{if(!e[k].length)return'';txt.push(`\n■ ${t} ${e[k].length}건`);return`<div><h4>${KIND[k][0]} <span class="nu">${e[k].length}건</span></h4><ul class="dl">${srt(e[k]).map(r=>fn(r,k)).join('')}</ul>${k=='y'?`<p class="note">※ ${PNOTE}</p>`:''}</div>`};
 const h=blk('o','신규신고',row)+blk('p','토지허가',prow)+blk('y','매매약정',yrow)+blk('c','매매해제',row)+(e.y.length&&txt.push('\n※ '+PNOTE)?'':'');
 $('#dayBox').innerHTML=`${lt?`<div class="dh"><h3>오늘 ${td0.getUTCMonth()+1}월 ${td0.getUTCDate()}일 (${WD[td0.getUTCDay()]})</h3><span>0건</span></div><p class="tdn">오늘 올라온 ${BR.k?KIND[BR.k][0]+' ':''}기록은 아직 없습니다.<br>가장 최근 기록을 보여 드립니다.</p>`:''}<div class="dh"><h3>${title}</h3><span>${cnt?KO.filter(k=>e[k].length).map(k=>SHORT[k]+' '+e[k].length).join(' · '):'0건'}</span></div>${h?`<div class="ds" tabindex="0" aria-label="그날의 기록 목록">${h}</div>${ADMIN?'<button type="button" id="cp" class="main">오늘의 압구정 글 복사</button>':''}<p class="note last">금액 아래 숫자는 ${bsN()}의 직전 매매와 비교한 차이(억)입니다. 약정은 그 전의 약정과 실거래신고 중 더 최근 것과 비교합니다. 해제 후 다시 신고된 거래는 등락을 표시하지 않고 비교 대상에서도 뺐습니다. 층과 향 차이는 반영하지 않습니다.</p>`:`<p class="note">${BR.k?'이날은 '+KIND[BR.k][0]+' 기록이 없습니다.':'이날은 기록된 내용이 없습니다.'}</p>`}`;
 if(h&&ADMIN)$('#cp').onclick=ev=>copyText(`[오늘의 압구정] ${day.slice(0,4)}년 ${title}${BR.z=='all'?'':' · '+BR.z+'구역'}\n${txt.join('\n')}\n\n${FOOT}`,ev.target)}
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
// 매매약정 화면 : 약정이 있는 단지·평형의 실거래신고(실선)와 약정(점선)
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
    if(g.length){const fr=ok.filter(d=>d[2]<=g[0][2]).pop();s+=`<polyline fill="none" stroke="${c}" stroke-width="2" stroke-dasharray="5 5" points="${pl2((fr?[pt(fr)]:[]).concat(g.map(pt)))}"/>`+g.map(d=>{const t=pt(d);return`<path d="M${t[0]} ${t[1]-6}l6 6-6 6-6-6z" fill="var(--card)" stroke="${c}" stroke-width="2"/>`}).join('');const e=g[g.length-1];ends.push({y:pt(e)[1],t:pys[k]+'평 약정 '+f2(e[6])+'억',c,p:1})}
    if(ok.length){const e=ok[ok.length-1];ends.push({y:pt(e)[1],t:pys[k]+'평 '+f2(e[6])+'억',c})}
    hit+=l.concat(g).map(d=>{const t=pt(d),isP=g.includes(d);return`<circle class="ph" cx="${t[0].toFixed(1)}" cy="${t[1].toFixed(1)}" r="${np>150?6:10}" data-tip="${isP?'매매약정 ':'실거래신고 '}${f2(d[6])}억\n${nf(d)}\n${isP?'약정일':'계약일'} ${d[2]}${!isP&&reReport(d)?' · 해제 후 재신고':''}"/>`}).join('')});
   ends.sort((a,b)=>a.y-b.y).forEach((e,i)=>{e.ty=i&&e.y-ends[i-1].ty<15?ends[i-1].ty+15:e.y;s+=(e.p?`<path d="M${W-rr+12} ${e.ty-5}l5 5-5 5-5-5z" fill="var(--card)" stroke="${e.c}" stroke-width="2"/>`:`<circle cx="${W-rr+12}" cy="${e.ty}" r="4" fill="${e.c}"/>`)+T(W-rr+21,e.ty+4,e.t,'start','lab')})}
  const mc=Math.max(1,...cnt),by=H+96,bw=Math.min(26,w*.66),pn=M?'전월':'전년';s+=`<line x1="${ll}" x2="${W-rr}" y1="${by}" y2="${by}" class="grid"/>`+T(ll-8,H+20,'거래량','end');
  const step=Math.ceil(ks.length/(W<700?9:18));cnt.forEach((c,i)=>{const h=c/mc*66;if(c)s+=`<rect x="${x(i)-bw/2}" y="${by-h}" width="${bw}" height="${h}" rx="3" fill="${c>pv[i]?'var(--vup)':c<pv[i]?'var(--vdn)':'var(--c0)'}"/>`+T(x(i),by-h-5,c);if((ks.length-1-i)%step==0)s+=T(x(i),by+18,M?ks[i].slice(2).replace('-','.'):ks[i].slice(2)+'년');
   hit+=`<rect class="hit" x="${x(i)-w/2}" y="${H}" width="${w}" height="${by-H}" data-tip="${M?ks[i].replace('-','년 ')+'월':ks[i]+'년'} 거래 ${c}건 (${pn} ${pv[i]}건)"/>`});
  const hasRe=A.flat().some(reReport),key=(d,t)=>`<span><svg class="k" viewBox="0 0 34 12">${d}</svg> ${t}</span>`;
  box.innerHTML=`<div class="chd"><h3>${esc(label)} · 건별 매매가와 거래량</h3><div class="seg sm" id="chp"><button type="button" data-p="m" class="${M?'on':''}">최근 3년</button><button type="button" data-p="y" class="${M?'':'on'}">전체 기간</button></div></div>
  <p class="lg">${key('<path d="M0 6h34"/><circle cx="17" cy="6" r="4" fill="var(--ink)"/>','실거래신고 1건')}${pl.length?key('<path d="M0 6h34" stroke-dasharray="5 4"/><path d="M17 1l5 5-5 5-5-5z" style="fill:var(--card)"/>','매매약정 1건'):''}${hasRe?key('<circle cx="17" cy="6" r="4" fill="var(--card)" stroke="var(--ink)" stroke-width="1.6"/>','해제 후 재신고'):''}</p>
  ${legend([['거래량이 '+pn+'보다 많음','var(--vup)','sq'],[pn+'보다 적음','var(--vdn)','sq'],[pn+'과 같음','var(--c0)','sq']])}<div class="cw t"><svg viewBox="0 0 ${W} ${by+28}" role="img">${s}${hit}</svg></div>
  <p class="note">점 하나가 거래 한 건이며, 계약일 순서로 이었습니다. 점에 마우스를 올리거나 누르면 단지·동·층과 금액이 나옵니다. ${only==2?'':only?'약정이 등록된 단지·평형의 거래만 모았습니다.':'위에서 고른 조건의 거래입니다.'}${pl.length?' 점선은 마지막 실거래신고에서 매매약정으로 이어집니다. '+PNOTE:''}${hasRe?' 해제 후 재신고된 거래는 빈 점으로 표시하고 선으로 잇지 않았습니다.':''} 해제 거래는 뺐습니다. 층과 향에 따라 같은 평형도 금액 차이가 큽니다.${more>0?` 평형이 많아 ${pl.length?'약정이 있는 평형과 ':''}거래가 많은 평형을 합쳐 5개만 점으로 그렸고, 막대는 검색 결과 전체입니다.`:''}${vs.length?'':' 최근 3년에는 거래가 없습니다. 전체 기간을 눌러 보세요.'}${M?' 최근 두 달은 신고가 덜 끝나 거래량이 적게 보일 수 있습니다.':` ${end.slice(0,4)}년은 아직 끝나지 않은 해입니다.`}</p>`;
  bindTips(box);$('#chp').onclick=e=>{const p=e.target.dataset.p;if(p){CHP=p;const c=$('#chy');draw();if(c)box.prepend(c)}}};draw()}

/* ───────── 가격 인사이트 ───────── */
let IV={z:'all',met:'chg'};
function insight(){
 const {M,pl}=IS(),asof=D.asof,z=IV.z,zn=z=='all'?'압구정 전체':z+'구역',inz=a=>a.filter(r=>z=='all'||r[0]==z);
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
 if(yl.length)say.splice(1,0,`아직 신고 전인 <b>매매약정 ${yl.length}건은 최근 실거래신고보다 평균 ${Math.abs(ya*100).toFixed(1)}% ${ya<0?'낮은':'높은'} 금액</b>에 맺어졌습니다.${yl.length<5?' 건수가 적어 참고용입니다.':ya<-.05?' 이대로 신고되면 앞으로 나올 실거래가가 더 낮아질 수 있습니다.':ya>.05?' 이대로 신고되면 앞으로 나올 실거래가가 높아질 수 있습니다.':''}`);
 if(D.asks){const ak=askStat(AK().filter(o=>z=='all'||o.z==z));if(ak.n)say.splice(1,0,`집주인이 확인한 <b>최저매물호가는 최근 실거래신고보다 평균 ${Math.abs(ak.avg*100).toFixed(1)}% ${ak.avg<0?'낮습니다':'높습니다'}.</b> ${askD()} 조사보다 내린 평형이 ${ak.dn}개, 오른 평형이 ${ak.up}개입니다.${ak.n<5?' 비교한 평형이 적어 참고용입니다.':''}`)}
 // 선행지표
 const pm=[];for(let m='2025-11';m<=asof.slice(0,7);m=IN.addM(m,1))pm.push(m);
 const cP=pm.map(m=>plz.rows.filter(r=>r.p[2].startsWith(m)).length),cD=pm.map(m=>inz(D.deals).filter(d=>d[8]!=2&&d[2].startsWith(m)).length);
 const bars=()=>{const W=innerWidth<700?560:1080,H=250,L=34,mx=Math.max(4,...cP,...cD),tk=nice(0,mx),hi=tk[tk.length-1],g=(W-L-8)/pm.length,y=v=>14+(H-44)*(1-v/hi),bw=Math.min(24,g*.34);let s=tk.map(v=>`<line x1="${L}" x2="${W-8}" y1="${y(v)}" y2="${y(v)}" class="grid"/>`+T(L-8,y(v)+4,v,'end')).join('');
  pm.forEach((m,i)=>{const cx=L+g*(i+.5);[[cP[i],-bw-1,'var(--mup)'],[cD[i],1,'var(--mdn)']].forEach(([v,o,c])=>{const h=y(0)-y(v),r=Math.min(4,h);if(v)s+=`<path d="M${cx+o} ${y(0)}v${-(h-r)}q0 ${-r} ${r} ${-r}h${bw-2*r}q${r} 0 ${r} ${r}v${h-r}z" fill="${c}"/>`});s+=T(cx,H-10,mlab(m))+`<rect class="hit" x="${cx-g/2}" y="0" width="${g}" height="${H-28}" data-tip="${m} · 허가 ${cP[i]}건 · 계약 ${cD[i]}건"/>`});return`<div class="cw t"><svg viewBox="0 0 ${W} ${H}" role="img">${s}</svg></div>`};
 $('#m').innerHTML=pageHead('가격 흐름','거래 기록에서 지금 가격의 위치와 흐름을 읽습니다')+zoneBar('iz',z)+`<div class="kpi four">
 <div><small>${zn} 가격 위치</small><b class="${old?'':cls(st.dd)}">${old?'거래 부족':pc(st.dd)}</b><span>${old?'마지막 판단 가능 '+mlab(st.l.m):`고점 ${mlab(st.pk.m)} 대비${late}`}</span></div>
 <div><small>최근 3개월 변화</small><b class="${old?'':cls(st.c3)}">${old||st.c3==null?'거래 부족':pc(st.c3)}</b><span>${old?'최근 3개월 '+zs[zs.length-1].n+'건':`3개월 묶음 ${st.l.n}건 기준${late}`}</span></div>
 <div><small>최근 90일 1년 최저가 거래</small><b>${br.n?`${br.lo}/${br.n}건`:'-'}</b><span>최고가 ${br.hi}건 · 직전 90일 최저 ${bp.lo}/${bp.n}건</span></div>
 <div><small>허가 후 계약 대기</small><b>${wz.length}건</b><span>약 ${Math.round(ex)}건 계약 예상</span></div></div>
 <section class="say"><h2><i>01</i>지금 시장 한눈에<small>데이터가 바뀌면 문장도 바뀝니다</small></h2><ul>${say.map(t=>`<li>${t}</li>`).join('')}</ul><button type="button" id="icp" class="main">요약 글 복사</button></section>
 <section><h2><i>02</i>압구정 가격지수<small>평형·단지·저층 차이를 걷어낸 가격 흐름</small></h2><div class="seg sm" id="rng"><button type="button" data-r="s" class="on">최근 3년 (월)</button><button type="button" data-r="l">2006년부터 (분기)</button></div><div id="ixc"></div></section>
 <section><h2><i>03</i>최저매물호가 신호<small>지금 나온 가격이 최근 신고보다 낮은가 높은가</small></h2><div id="akb">${askSection(z)}</div></section>
 <section><h2><i>04</i>매매약정이 보내는 신호<small>국토부 신고 전에 보이는 가격</small></h2>${yl.length?pledgeChart(yl,ya):'<p class="note">이 구역에는 등록된 약정이 없습니다.</p>'}</section>
 <section><h2><i>05</i>먼저 움직이는 신호<small>허가 → 계약 → 신고</small></h2>
 <div class="flow"><div><small>토지거래허가</small><b>100건</b></div><i>→</i><div><small>계약으로 이어짐 (추정)</small><b>${(Q0.conv*100).toFixed(0)}건</b></div><i>→</i><div><small>허가에서 계약까지</small><b>중간값 ${Q0.lag}일</b></div></div>
 ${legend([['허가','var(--mup)','sq'],['계약','var(--mdn)','sq']])}${bars()}${tv(['월','허가','계약'],pm.map((m,i)=>tr([m,cP[i],cD[i]])))}
 <p class="note">허가가 늘면 계약 건수가 뒤따라 늘어나므로, 국토부 실거래가보다 먼저 거래량을 짐작할 수 있습니다. 같은 구역·단지에서 허가일 뒤 120일 안의 첫 계약을 짝지은 추정이며, 최근 두 달 계약은 신고가 덜 끝나 적게 보입니다.</p></section>
 <section><h2><i>06</i>구역 × 평형 매트릭스<small>칸을 누르면 거래 내역이 나옵니다</small></h2><div class="seg sm" id="met">${[['chg','최근 6개월 변화'],['jp','지분평당가'],['gm','공시가배수'],['n','거래 건수']].map(([k,t])=>`<button type="button" data-k="${k}" class="${k==IV.met?'on':''}">${t}</button>`).join('')}</div><div id="mx"></div><div id="mxd"></div></section>
 <details class="help card"><summary>계산 방법과 정확도 보기</summary><p class="note"><b>가격지수:</b> 어떤 달에 큰 평형이 많이 팔리면 단순 평균은 올라 보입니다. 그래서 같은 단지·같은 평형끼리의 가격 변화만 모아 지수로 만들었고, 1~3층의 가격 차이(평균 ${pc(M.R.lo)})도 뺐습니다. 해제·직거래는 제외했고 월별 값은 최근 3개월을 묶은 평균입니다.<br><b>빠진 것:</b> 향, 한강 조망, 내부 수리, 급매 사정, 매도자 세금은 자료에 없어 반영하지 못합니다. 건수가 적은 구역은 한 건에도 크게 흔들립니다.</p></details>`;
 $('#iz').onclick=e=>{const k=e.target.dataset.z;if(k){IV.z=k;insight()}};
 $('#icp').onclick=e=>copyText(`[압구정 재건축 가격 흐름] ${asof} 기준 · ${zn}\n${say.map(t=>'- '+t.replace(/<[^>]+>/g,'')).join('\n')}\n\n${FOOT}`,e.target);
 const drawIx=r=>{let h;if(r=='s'){const se=[{n:'전체',c:z=='all'?'var(--c2)':'var(--c0)',v:all.map(ix)}];if(z!='all')se.push({n:z+'구역',c:'var(--c2)',v:zs.map(ix)});
   h=lineChart(all.map(o=>mlab(o.m)),se,{tip:i=>`${all[i].m} · 전체 ${ix(all[i]).toFixed(1)} (${all[i].n}건)${z=='all'?'':` · ${z}구역 ${zs[i].v==null?'거래 부족':ix(zs[i]).toFixed(1)} (${zs[i].n}건)`}`})+`<p class="note">${mlab(all[0].m)} 압구정 전체 = 100. ${z=='all'?'':`${z}구역 선이 전체보다 위에 있으면 평소보다 강한 것입니다. `}3개월 거래가 3건 미만이면 선을 끊었습니다.</p>`+tv(['월','전체','건수',...(z=='all'?[]:[z+'구역','건수'])],all.map((o,i)=>tr([o.m,ix(o).toFixed(1),o.n,...(z=='all'?[]:[zs[i].v==null?'-':ix(zs[i]).toFixed(1),zs[i].n])])).reverse())}
  else{const ks=Object.keys(M.L.P).sort(),e=M.L.P[ks[0]],v=ks.map(k=>100*Math.exp(M.L.P[k]-e)),n={};M.L.use.forEach(d=>{const k=IN.qtr(d[2]);n[k]=(n[k]||0)+1});h=lineChart(ks.map(k=>k.slice(0,4)),[{n:'전체',c:'var(--c2)',v}],{every:8,tip:i=>`${ks[i].replace('Q','년 ')}분기 · ${v[i].toFixed(0)} (${n[ks[i]]}건)`})+`<p class="note">${ks[0].replace('Q','년 ')}분기 = 100, 압구정 전체 기준입니다. 지난 20년 동안 크게 내렸던 때와 지금을 비교해 보세요.</p>`+tv(['분기','지수','건수'],ks.map((k,i)=>tr([k,v[i].toFixed(1),n[k]])).reverse())}
  $('#ixc').innerHTML=h;bindTips($('#ixc'))};drawIx('s');
 $('#rng').onclick=e=>{const r=e.target.dataset.r;if(r){[...$('#rng').children].forEach(b=>b.classList.toggle('on',b==e.target));drawIx(r)}};
 $('#akb').onclick=e=>{const p=e.target.dataset.p;if(p!=null){AKB=p;$('#akb').innerHTML=askSection(z);const n=$(`#akp [data-p="${p}"]`);if(n)n.focus({preventScroll:true});return}const b=e.target.closest('[data-more]');if(b){$('#akb').innerHTML=askSection(z,b.dataset.more=='1');if(b.dataset.more=='0')$('#akb').scrollIntoView({block:'center'})}};
 matrix(M);$('#met').onclick=e=>{const k=e.target.dataset.k;if(k){IV.met=k;[...$('#met').children].forEach(b=>b.classList.toggle('on',b==e.target));matrix(M)}};
 bindTips($('#m'))}
// 약정가(막대)와 최근 실거래신고(세로 선)의 차이
function pledgeChart(yl,ya){const a=yl.slice().sort((x,y)=>x.g-y.g),lo=Math.min(-.05,...a.map(o=>o.g))*1.12,hi=Math.max(.05,...a.map(o=>o.g))*1.12,X=v=>(v-lo)/(hi-lo)*100;
 return`<div class="tiles"><div class="tile">약정 건수<b>${a.length}건</b><small>해지·취소 제외</small></div><div class="tile">최근 신고 대비 평균<b class="${cls(ya)}">${pc(ya)}</b><small>가장 낮은 약정 ${pc(a[0].g)}</small></div><div class="tile">약정 공시가배수 평균<b>${f2(IN.mean(a.map(o=>o.p[9]).filter(Boolean)))}배</b><small>매매가 ÷ 공시가</small></div></div>
 <div class="pg">${a.map(o=>`<div><span><b>${o.p[1]} ${o.p[3]}평</b> <small>${o.p[4]?o.p[4]+'동 ':''}${o.p[5]?o.p[5]+'층':''} · ${o.p[2].slice(5).replace('-','/')}</small></span><div class="pb"><i class="ax" style="left:${X(0)}%"></i><i class="bd" style="left:${Math.min(X(o.g),X(0))}%;width:${Math.abs(X(o.g)-X(0))}%;background:${o.g<0?'var(--mdn)':'var(--mup)'}"></i></div><span class="r"><b>${f2(o.p[6])}억</b> <small>신고 ${f2(o.e)} · <span class="${cls(o.g)}">${pc(o.g)}</span></small></span></div>`).join('')}</div>
 <p class="note">점선이 같은 단지·평형의 최근 실거래신고(1년 안)이고, 막대가 왼쪽으로 길수록 그보다 낮게 약정한 것입니다. <b>${PNOTE}</b> 해지될 수도 있고, 세입자 승계나 잔금 조건, 급한 사정 때문에 낮아졌을 수도 있습니다. 직접 등록한 약정만 모은 것이라 시장 전체를 대표하지는 않습니다.</p>`}
function matrix(M){
 const B=[[0,30,'30평 미만'],[30,40,'30평대'],[40,50,'40평대'],[50,60,'50평대'],[60,70,'60평대'],[70,999,'70평 이상']],a=D.asof,h1=IN.shift(a,-182),h2=IN.shift(a,-365),k=IV.met;
 const cell=(z,b)=>{const o=M.rec.filter(r=>r.z==z&&r.d[3]>=b[0]&&r.d[3]<b[1]),n6=o.filter(r=>r.d[2]>h1),p6=o.filter(r=>r.d[2]>h2&&r.d[2]<=h1),y=o.filter(r=>r.d[2]>h2);
  if(k=='chg')return{v:n6.length&&p6.length?Math.exp(IN.mean(n6.map(r=>r.a))-IN.mean(p6.map(r=>r.a)))-1:null,n:n6.length+'/'+p6.length,weak:n6.length<2||p6.length<2,r:y};
  if(k=='n')return{v:y.length||null,n:'',r:y};const q=(k=='jp'?y.map(r=>r.d[9]?r.d[6]/r.d[9]:null):y.map(r=>r.d[7]?r.d[6]/r.d[7]:null)).filter(Boolean);return{v:IN.mean(q),n:q.length,weak:q.length<2,r:y}};
 const G=Z.map(z=>B.map(b=>cell(z,b))),vs=G.flat().filter(c=>c.v!=null).map(c=>c.v),lo=Math.min(...vs),hi=Math.max(...vs),ab=Math.max(...vs.map(Math.abs));
 const bg=v=>k=='chg'?`color-mix(in srgb,${v>0?'var(--pos)':'var(--neg)'} ${Math.round(8+Math.abs(v)/ab*42)}%,var(--card))`:`color-mix(in srgb,var(--c2) ${Math.round(6+(v-lo)/((hi-lo)||1)*44)}%,var(--card))`,fm=v=>k=='chg'?pc(v):k=='n'?v+'건':k=='jp'?f2(v)+'억':f2(v)+'배';
 $('#mx').innerHTML=`<div class="cw"><div class="mx"><span></span>${B.map(b=>`<b>${b[2]}</b>`).join('')}${Z.map((z,i)=>`<b class="${IV.z==z?'hi':''}">${z}구역</b>`+G[i].map((c,j)=>c.v==null?`<span class="em${hasPy(z,B[j][0],B[j][1])?'':' np'}">${!hasPy(z,B[j][0],B[j][1])?'평형 없음':c.r&&c.r.length?'비교 부족':'거래 없음'}</span>`:`<button type="button" data-c="${i},${j}" style="background:${bg(c.v)}" class="${c.weak?'weak':''}"><strong>${fm(c.v)}</strong><small>${c.n===''?'':k=='chg'?c.n+'건':c.n+'건'}</small></button>`).join('')).join('')}</div></div>
 <p class="note">${{chg:'최근 6개월과 그 앞 6개월의 품질보정 가격 차이입니다. 작은 숫자는 두 기간의 거래 건수(최근/이전)입니다.',jp:'최근 12개월 대지지분 평당가 평균입니다. 진할수록 비쌉니다.',gm:'최근 12개월 매매가 ÷ 공시가(26.1.1) 평균입니다. 진할수록 공시가보다 비싸게 거래됩니다.',n:'최근 12개월 거래 건수입니다. 진할수록 사고팔기 쉬운 구간입니다.'}[k]} 흐린 글씨는 거래가 1건뿐이라 참고만 하세요. "평형 없음"은 그 구역에 해당 평형 세대가 없다는 뜻이고, "거래 없음"은 평형은 있지만 최근 12개월 거래가 없다는 뜻입니다.</p>`;$('#mxd').innerHTML='';
 $('#mx').onclick=e=>{const b=e.target.closest('[data-c]');if(!b)return;const[i,j]=b.dataset.c.split(',').map(Number),r=G[i][j].r.map(x=>x.d).sort((x,y)=>y[2].localeCompare(x[2]));$('#mxd').innerHTML=`<h3>${Z[i]}구역 ${B[j][2]} · 최근 12개월 ${r.length}건</h3>`+table(['계약일','단지','평형','동','층','매매가(억)','지분평당가','공시가배수'],r.map(d=>tr([d[2],d[1],d[3],d[4],d[5],`<b>${d[6].toFixed(2)}</b>`,f2(d[10]),d[7]?f2(d[6]/d[7]):'-'])))}}
/* ───────── 재건축 진행상황 · 소식 ───────── */
const hx=x=>String(x??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;'),zst=z=>(D.stages.zones[z].brief||{}).status;
const nd=d=>d.replace(/^20/,'').replace(/-/g,'.'),NEWS=f=>(D.news||[]).filter(n=>!n.h&&f(n));
const newsList=(a,tag)=>`<ul class="nw">${a.map(n=>`<li><details><summary><span class="m"><time>${nd(n.d)}</time>${tag?`<em>${n.z=='0'?'공통':n.z+'구역'}</em>`:''}<i>${hx(n.c)}</i></span><b>${hx(n.t)}</b></summary><p>${hx(n.x)}</p><p class="src">${n.s?'출처: '+hx(n.s):''}${n.u?` <a href="${hx(n.u)}" target="_blank" rel="noopener">원문 보기</a>`:''}${tag&&n.z!='0'?` <button type="button" class="lk" data-go="${n.z}" data-at="s1">${n.z}구역 진행상황 보기</button>`:''}</p></details></li>`).join('')}</ul>`;
function stageHead(z){const o=D.stages.zones[z],b=o.brief||{};return`<div class="now3"><div><small>지금</small><b>${hx(b.status||D.stages.steps[Math.max(0,o.now-1)])}</b><p>${hx(o.memo)}</p></div><div><small>다음 목표</small><b class="t">${hx(b.next||'일정 미정')}</b></div>${o.check?`<div><small>매수 전 확인할 점</small><p>${hx(o.check)}</p><button type="button" class="lk" data-go="check">조합원 자격 확인하기</button></div>`:''}</div>${b.parts?`<div class="pts">${b.parts.map(p=>`<div><b>${hx(p[0])}</b><small>${hx(p[1])}</small><strong>${hx(p[2])}</strong><span>${hx(p[3])}</span></div>`).join('')}</div>`:''}`}
function stageBody(z){const b=D.stages.zones[z].brief||{},a=NEWS(n=>n.z==z),c=NEWS(n=>n.z=='0');if(!b.hist&&!a.length)return'';
 return`<div class="pr"><div><h3>지나온 길과 남은 일정</h3><ol class="hs">${(b.hist||[]).map(r=>`<li class="${r[2]?'f':''}"><time>${hx(r[0]).replace('~','~<wbr>')}</time><span>${hx(r[1])}${r[2]?' <em>목표</em>':''}</span></li>`).join('')}</ol></div><div id="nws" data-z="${z}"><h3>재건축 소식</h3><div class="seg sm"><button type="button" class="on" data-n="z" aria-pressed="true">${z}구역 ${a.length}건</button><button type="button" data-n="c" aria-pressed="false">압구정 공통 ${c.length}건</button></div><div id="nwl"></div></div></div>`}
function bindNews(z){const w=$('#nws');if(!w)return;let k='z',full=false;const draw=()=>{const a=NEWS(n=>n.z==(k=='z'?z:'0'));$('#nwl').innerHTML=(a.length?newsList(full?a:a.slice(0,5)):'<p class="note">등록된 소식이 없습니다.</p>')+(a.length>5?`<button type="button" class="more">${full?'5건만 보기':`나머지 ${a.length-5}건 더 보기`}</button>`:'')};
 w.onclick=e=>{const n=e.target.dataset.n;if(n){k=n;full=false;w.querySelectorAll('[data-n]').forEach(b=>{b.classList.toggle('on',b.dataset.n==n);b.setAttribute('aria-pressed',b.dataset.n==n)});draw()}else if(e.target.classList.contains('more')){full=!full;draw()}};draw()}
/* ───────── 최저매물호가 (네이버페이 부동산 전수조사, 단지·평형별 최저값만 담음) ───────── */
// D.asks.rows : [구역,단지,평형,대지지분평,일반 최저,일반 변동,집주인 최저,집주인 변동]  변동은 직전 조사 대비, 'n'=신규
const ABASE=()=>D._ab!==undefined?D._ab:(D._ab=(D.askHist||[]).find(x=>x[0]<D.asks.date&&x[0]>=IN.shift(D.asks.date,-7))||null); // 최근 7일 안의 가장 이른 조사
const askD=()=>ABASE()?md(ABASE()[0]):'직전';
const lowOf=(...a)=>{const x=a.filter(n=>n!=null);return x.length?Math.min(...x):null};
const askC=(k,gen,own)=>{const b=ABASE();if(!b||!b[1])return null;const p=b[1][k]?lowOf(...b[1][k]):null,n=lowOf(gen,own);return n==null?null:p==null?'n':+(n-p).toFixed(2)}; // 집주인과 일반을 합친 최저값의 변동
const AK=()=>D._ak||(D._ak=!D.asks?[]:D.asks.rows.map(r=>{const[z,nm,py,land,gen,gc0,own,oc0]=r,k=nm+'|'+py,oc=askC(k,gen,own),gc=oc,q=MM().all.filter(d=>IN.key(d)==k),ld=lastDeal(nm,py),e=ld?ld[6]:null,ask=own??gen,
 last=q.filter(d=>!reReport(d)).pop()||q[q.length-1]||null,y=(D.pledges||[]).filter(p=>p[1]==nm&&p[3]==py&&p[6]&&!/해지|취소/.test(p[7])).sort((a,b)=>b[2].localeCompare(a[2])),yp=y.length?y:null;
 return{z,nm,py,k,land,gen,gc,own,oc,ask,src:own!=null?'집주인':'일반',e,weak:false,g:e?ask/e-1:null,jp:land?ask/land:null,last,yp,y:y.map(p=>p[6])}}));
const yakCell=o=>{if(!o.yp)return'-';const v=[...new Set(o.y)].sort((a,b)=>a-b),d=o.yp[0][2].slice(5).replace('-','/');return`<b>${f2(v[0])}${v.length>1?'~'+f2(v[v.length-1]):''}</b><br><small>${o.yp.length>1?`${o.yp.length}건 · 최근 `:''}${d}</small>`};
const COST=.035+.0077; // 취득세 3.5%(1주택) + 중개보수 0.7%+부가세 : 총 투자금액 계산과 같은 기준
const mv=v=>v==='n'?'<span class="np">신규</span>':v==null?'-':v?mvT(v):'<span class="np">그대로</span>';
const askDay=()=>D.asks.date.replace(/-/g,'.'),askSrc=()=>{const o=Math.round((Date.parse(D.asof)-Date.parse(D.asks.date))/864e5);return`${askDay()} 네이버페이 부동산 매매 광고를 조사한 단지·평형별 최저값입니다.${o>6?` <b>조사한 지 ${o}일이 지나 지금과 다를 수 있습니다.</b>`:''} 이미 팔렸거나 조건이 다른 매물일 수 있으니 실제 매물은 상담으로 확인하세요.`};
const CHN=()=>`최저값 변동은 집주인 매물과 일반 매물을 합친 최저값을 ${askD()} 조사와 비교한 차이입니다.`;
const HOUSE='집주인 호가는 네이버의 집주인 확인 표시가 있는 매물의 최저가이고, 집주인 매물이 없으면 일반 매물의 최저가를 씁니다.';
const askStat=a=>{const s=a.filter(o=>o.own!=null&&o.g!=null&&!o.weak),d=a.filter(o=>typeof o.oc=='number');return{n:s.length,avg:s.length?IN.mean(s.map(o=>o.g)):null,dn:d.filter(o=>o.oc<0).length,up:d.filter(o=>o.oc>0).length}};
// 막대 = 최저매물호가와 최근 실거래신고의 차이, ○ 일반 호가, ◇ 최근 매매약정
let AKB='';
function askSection(z,full){
 if(!D.asks)return'<p class="note">최저매물호가 자료가 없습니다.</p>';
 const all=AK().filter(o=>z=='all'||o.z==z),inb=o=>{const[p,q]=AKB?AKB.split('-').map(Number):[0,999];return o.py>=p&&o.py<=q},a=all.filter(o=>o.g!=null&&inb(o)).sort((x,y)=>x.py-y.py||x.z-y.z||x.g-y.g),no=all.filter(o=>o.g==null),s=askStat(all),show=full||AKB?a:a.slice(0,10);
 const pts=o=>[o.g,o.gen!=null?o.gen/o.e-1:0,...o.y.map(v=>v/o.e-1)],v=a.flatMap(pts),lo=Math.min(-.05,...v)*1.06,hi=Math.max(.05,...v)*1.06,X=v=>((v-lo)/(hi-lo)*100).toFixed(2);
 return`<div class="tiles"><div class="tile">집주인 최저매물호가 평균 위치<b class="${cls(s.avg)}">${pc(s.avg)}</b><small>최근 실거래신고 대비 · ${s.n}개 평형</small></div><div class="tile">${askD()} 조사보다 내린 평형<b>${s.dn}개</b><small>집주인과 일반을 합친 최저값 기준</small></div><div class="tile">${askD()} 조사보다 오른 평형<b>${s.up}개</b><small>집주인과 일반을 합친 최저값 기준</small></div></div>
 <div class="seg sm" id="akp" role="group" aria-label="평형대">${PYB.map(([k,t])=>`<button type="button" data-p="${k}" class="${k==AKB?'on':''}" aria-pressed="${k==AKB}">${t}</button>`).join('')}</div>
 <p class="lg ak"><span><i class="sq" style="background:var(--mdn)"></i>최근 신고보다 낮은 호가</span><span><i class="sq" style="background:var(--mup)"></i>최근 신고보다 높은 호가</span><span><i class="o"></i>일반 매물 최저매물호가</span><span><i class="y"></i>최근 매매약정</span></p>
 <div class="pg ask">${show.map(o=>`<div><span><button type="button" class="nmb" data-deal="${o.z}|${o.nm}|${o.py}">${o.nm} ${o.py}평</button> <small>${o.z}구역${o.src=='일반'?' · 일반 매물':''}${o.weak?' · 거래 적음':''}</small></span><div class="pb"><i class="ax" style="left:${X(0)}%"></i><i class="bd" style="left:${Math.min(X(o.g),X(0))}%;width:${Math.abs(X(o.g)-X(0))}%;background:${o.g<0?'var(--mdn)':'var(--mup)'}"></i>${o.own!=null&&o.gen!=null?`<i class="o" style="left:${X(o.gen/o.e-1)}%" title="일반 매물 최저 ${f2(o.gen)}억"></i>`:''}${o.y.map(v=>`<i class="y" style="left:${X(v/o.e-1)}%" title="매매약정 ${f2(v)}억"></i>`).join('')}</div><span class="r"><b>${f2(o.ask)}억</b> <small>신고 ${f2(o.e)} · <span class="${cls(o.g)}">${pc(o.g)}</span></small></span></div>`).join('')}</div>
 ${a.length?'':'<p class="note">이 평형대에는 시세와 비교할 호가가 없습니다.</p>'}${a.length>10&&!AKB?`<button type="button" class="more" data-more="${full?0:1}">${full?'10개만 보기':`나머지 ${a.length-10}개 평형도 보기`}</button>`:''}
 <p class="note">평형이 작은 순서입니다. 점선이 같은 단지·평형의 최근 실거래신고(1년 안)입니다. 막대가 왼쪽으로 길다고 모두 싼 매물은 아니며 저층, 세입자, 잔금 조건 때문일 수 있습니다. ${HOUSE} ${askSrc()}${no.length?`<br>최근 1년 신고가 없어 비교하지 못한 평형: ${no.map(o=>`${o.nm} ${o.py}평 ${f2(o.ask)}억`).join(', ')}`:''}</p>
 ${tv(['구역','단지','평형','집주인 최저','일반 최저','최근 실거래신고','최근 신고 대비','지분평당가'],all.slice().sort((x,y)=>x.py-y.py||x.z-y.z).map(o=>tr([o.z,o.nm,o.py,o.own==null?'-':f2(o.own),o.gen==null?'-':f2(o.gen),o.e?f2(o.e):'-',o.g==null?'-':pc(o.g),o.jp?o.jp.toFixed(2):'-'])))}`}
/* 구역별 현황 : 최저매물호가 표 */
function askTable(z){const a=AK().filter(o=>o.z==z);if(!a.length)return'<p class="note">최저매물호가 자료가 없습니다.</p>';
 return`<p class="note">금액 단위는 억입니다. 집주인 매물과 일반 매물은 각각의 최저매물호가입니다. 신고 대비는 1년 안의 마지막 실거래신고와 비교한 값이고, ${CHN()} ${HOUSE} ${askSrc()}${a.some(o=>o.yp)?`<br><b>${PNOTE}</b>`:''}</p>`+'<p class="unit">금액 단위: 억</p><div class="at">'+table(['단지명','평형','집주인 매물','일반 매물','최저값 변동','매매약정','신고 대비','지분평당가','최근 신고','계약일','투자금액'],a.map(o=>tr([`<b>${o.nm}</b>`,o.py,o.own==null?'-':f2(o.own),o.gen==null?'-':f2(o.gen),mv(o.oc),yakCell(o),o.g==null?'-':`<span class="${cls(o.g)}">${pc(o.g)}</span>`,o.jp?o.jp.toFixed(2):'-',o.last?f2(o.last[6]):'-',o.last?sd8(o.last[2]):'-',`<button type="button" class="lk" data-calc="${o.z}|${o.nm}|${o.py}">계산하기</button>`])))+'</div>'}
/* 총 투자금액 : 최저매물호가를 매매가에 넣기 */
const Z3P={'현대3차33':'61-64','현대14차32':'203-206','현대5차35':'71-72','현대10차35':'202','현대13차36':'208-211','현대1차43':'31-33','현대4차44':'51-56','현대6차48':'73-87','현대7차48':'73-87','현대10차50':'201','현대6차52':'75-86','현대7차52':'75-86','현대2차53':'24-25','현대1차54':'20-23','현대2차54':'20-23','현대1차65':'12-13','현대2차65':'10-11','현대6차65':'79-85','현대7차65':'79-85','현대7차80':'76','현대빌라트73':'v1','대림빌라트76':'v2'};
const prevIdx=(c,o)=>{const ns=s=>String(s).replace(/\s/g,'');let i=o.z=='3'?c.prev.findIndex(p=>p.id==Z3P[o.nm+o.py]):c.prev.findIndex(p=>ns(p.g)==o.nm&&parseInt(p.row)==o.py);if(i<0&&o.z!='3')i=c.prev.findIndex(p=>ns(p.g)==o.nm&&Math.abs(parseInt(p.row)-o.py)==1);return i};
const askPick=z=>{const a=AK().filter(o=>o.z==z);return a.length?`<label class="wide">최저매물호가에서 고르기<select id="askp"><option value="">직접 입력</option>${a.map((o,i)=>`<option value="${i}">${o.nm} ${o.py}평 ${f2(o.ask)}억${o.src=='일반'?' (일반)':''}</option>`).join('')}</select></label>`:''};
let ASKP=null;
function askCalc(z,c){const s=$('#askp');if(!s)return;const a=AK().filter(o=>o.z==z),set=()=>{const o=a[s.value];let t='';if(o){if(c){const i=prevIdx(c,o);if(i>=0){$('#prev').value=i;$('#prev').onchange({keep:1})}else{$('#val').value='';t='이 평형은 종전자산 자료가 없습니다. 추정 종전자산을 직접 입력해 주세요.'}}$('#price').value=o.ask;$('#price').oninput()}$('#askn').textContent=t};
 s.onchange=set;if(ASKP){const i=a.findIndex(o=>o.k==ASKP);ASKP=null;if(i>=0){s.value=i;set()}}}
function openCalc(z,nm,py){ASKP=nm+'|'+py;go(z,'s4')}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-deal],[data-calc]');if(!t)return;const[z,nm,py]=(t.dataset.deal||t.dataset.calc).split('|');t.dataset.deal?openDeals(z,nm,+py):openCalc(z,nm,+py)});
/* 첫 화면 : 내 예산으로 찾기 */
let BG={b:50,z:'',py:'',cost:true};
const PYB=[['','전체'],['0-29','20평대'],['30-39','30평대'],['40-49','40평대'],['50-59','50평대'],['60-999','60평 이상']];
const budgetHTML=()=>!D.asks?'':`<section id="budget"><div class="ti"><h2>내 예산으로 찾기</h2><span>${askDay()} 조사한 최저매물호가 기준</span></div>
 <div class="bg"><div class="bi"><label for="bv">매수 예산</label><div class="bx"><input id="bv" type="number" inputmode="decimal" min="0" step="1" value="${BG.b}"><span>억</span></div><div class="seg sm" id="bq" role="group" aria-label="예산 바로 고르기">${[40,50,60,70,80,100].map(v=>`<button type="button" data-v="${v}">${v}억</button>`).join('')}</div>
 <div class="b2"><label>구역<select id="bz2">${opt([['','전체'],...Z.map(z=>[z,z+'구역'])],BG.z)}</select></label><label>평형대<select id="bp2">${opt(PYB,BG.py)}</select></label></div><label class="inl"><input type="checkbox" id="bc"${BG.cost?' checked':''}> 취득세와 중개보수까지 예산에 포함</label><p class="note" id="bn"></p><a class="sms" id="bs">이 조건으로 문자 상담하기</a></div><div id="br" aria-live="polite"></div></div>
 <p class="note">취득세 3.5%(1주택 기준)와 중개보수 0.7%+부가세로 계산했습니다. 세입자 보증금, 대출, 나중에 낼 분담금은 넣지 않았습니다. ${HOUSE} ${askSrc()}</p></section>`;
function budget(){if(!$('#budget'))return;const row=(o,tot)=>`<li><div><b class="t">${o.nm} ${o.py}평</b><small>${o.z}구역${o.src=='일반'?' · 일반 매물':''}${o.g==null?'':` · 최근 신고 대비 <span class="${cls(o.g)}">${pc(o.g)}</span>`}${o.jp?` · 지분평당 ${o.jp.toFixed(2)}억`:''}</small></div><div class="p"><b>${f2(o.ask)}억</b><small>비용 포함 ${f2(tot)}억</small></div><div class="a"><button type="button" data-deal="${o.z}|${o.nm}|${o.py}">자세히</button><button type="button" data-calc="${o.z}|${o.nm}|${o.py}">투자금액</button></div></li>`;
 let more=false;const run=()=>{const k=BG.cost?1+COST:1,[a,b]=BG.py?BG.py.split('-').map(Number):[0,999],q=AK().filter(o=>o.py>=a&&o.py<=b&&(!BG.z||o.z==BG.z)),B=BG.b,ok=o=>Math.round(o.ask*k*10)/10<=B,fit=q.filter(ok).sort((x,y)=>y.ask-x.ask),near=q.filter(o=>!ok(o)).sort((x,y)=>x.ask-y.ask),nr=near.filter(o=>o.ask*k<=B*1.06).slice(0,3),R=o=>row(o,o.ask*(1+COST));
  document.querySelectorAll('#bq button').forEach(x=>x.classList.toggle('on',+x.dataset.v==B));
  $('#bn').innerHTML=B>0?`매매가 <b>${f2(B/k)}억</b>까지 볼 수 있습니다.`:'예산을 입력하세요.';
  $('#bs').href='sms:01021320815?&body='+encodeURIComponent(`압구정 매수 상담 문의드립니다.\n예산 ${f(B)}억${BG.cost?' (취득세·중개보수 포함)':''}, ${BG.z?BG.z+'구역':'구역 무관'}, ${PYB.find(p=>p[0]==BG.py)[1]=='전체'?'평형 무관':PYB.find(p=>p[0]==BG.py)[1]}`);
  $('#br').innerHTML=(fit.length?`<h3>살 수 있는 평형 <span class="nu">${fit.length}개</span></h3><ul class="bl">${(more?fit:fit.slice(0,6)).map(R).join('')}</ul>${fit.length>6?`<button type="button" class="more" id="bm">${more?'6개만 보기':`나머지 ${fit.length-6}개 더 보기`}</button>`:''}`:`<h3>이 조건에 맞는 호가가 없습니다</h3>${!q.length?`<p class="note">${BG.z}구역에는 이 평형대의 호가가 없습니다. 구역이나 평형대를 바꿔 보세요.</p>`:''}${near[0]?`<p class="note">가장 가까운 평형은 ${near[0].nm} ${near[0].py}평으로, ${BG.cost?'비용까지 ':''}${f2(near[0].ask*k)}억이 필요합니다.</p>`:''}`)+(nr.length?`<h3>조금 더 보태면</h3><ul class="bl">${nr.map(R).join('')}</ul>`:'');
  if($('#bm'))$('#bm').onclick=()=>{more=!more;run()}};
 $('#bv').oninput=e=>{BG.b=parseFloat(e.target.value)||0;more=false;run()};$('#bq').onclick=e=>{const v=e.target.dataset.v;if(v){BG.b=+v;$('#bv').value=v;more=false;run()}};$('#bp2').onchange=e=>{BG.py=e.target.value;more=false;run()};$('#bz2').onchange=e=>{BG.z=e.target.value;const L=PYB.filter(p=>!p[0]||!BG.z||hasPy(BG.z,+p[0].split('-')[0],+p[0].split('-')[1]+1));if(!L.some(p=>p[0]==BG.py))BG.py='';$('#bp2').innerHTML=opt(L,BG.py);more=false;run()};$('#bc').onchange=e=>{BG.cost=e.target.checked;run()};run()}
/* ───────── 부동산세금 · 지위승계 체크 ───────── */
function legacyTab(key){
 const tax=key=='tax';$('#m').innerHTML=pageHead(tax?'세금 계산':'조합원 자격',tax?'취득세, 보유세, 양도세, 입주권, 대체주택, 재초환 (2026.12.2 국회 통과 개정 세법 반영)':'조합원 지위승계(도정법 §39), 5년 재당첨 제한(§72)')+(tax?'':'<div class="vbar" id="vb" hidden></div>')+`<section class="fr"><p class="ld">불러오는 중…</p><iframe id="fr" class="em" title="${tax?'부동산세금 계산기':'지위승계 체크리스트'}" src="legacy.html?v=90#${key}"></iframe></section>`;
 $('#fr').onload=()=>{$('.fr').classList.add('ok');if(tax)return;const d=$('#fr').contentDocument,v=d.querySelector('#vText'),s=d.querySelector('#verdict');if(!v)return;
  const up=()=>{const b=$('#vb');if(!b)return;const re5=d.querySelector('.cksub-t.on');b.hidden=re5&&re5.dataset.ctab!='succ';b.className='vbar '+s.className;b.textContent='현재 판정 · '+v.textContent};up();new MutationObserver(up).observe(d.querySelector('#checkView'),{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class']})}}

/* ───────── 카톡 문의 ─────────
   kakao.js 에 카카오톡 채널(또는 오픈채팅) 주소를 넣으면 친구 추가와 1:1 문의 버튼이 카카오톡으로 바로 연결된다 */
const KT='압구정인사이드',KT_URL=(()=>{const u=String(window.KAKAO_URL||'').trim().replace(/^http:/,'https:');return/^https:\/\/(pf|open)\.kakao\.com\/[\w\-\/]+$/.test(u)?u.replace(/\/(chat|friend)?\/?$/,''):''})(),KT_CH=/^https:\/\/pf\./.test(KT_URL);
const ktIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5c-5.2 0-9.3 3.3-9.3 7.4 0 2.6 1.7 4.9 4.3 6.2l-.8 3.6 4.1-2.6c.6.1 1.1.1 1.7.1 5.2 0 9.3-3.3 9.3-7.3S17.200 3.500 12 3.500z" fill="currentColor"/></svg>';
const ktA=(u,t,c,i)=>`<a class="${c}" href="${u}" target="_blank" rel="noopener">${i||''}${t}</a>`;
const ktMain=()=>KT_CH?ktA(KT_URL+'/friend','카톡 친구 추가','kb',ktIcon)+ktA(KT_URL+'/chat','바로 1:1 문의','kb2'):KT_URL?ktA(KT_URL,'카톡으로 바로 문의','kb',ktIcon):`<button type="button" class="kb" data-kt="name">카톡 이름 복사</button>`;
const ktMsgB=()=>KT_URL?'<button type="button" class="lk ktm" data-kt="msg">문의 글 복사해서 붙여넣기</button>':'<button type="button" class="kb2" data-kt="msg">문의 글 복사</button>';
const ktHow=KT_URL?'버튼을 누르면 카카오톡으로 연결됩니다.':`카카오톡 검색창에 <b>${KT}</b>를 입력하세요.`;
// 보고 있던 화면에 맞춰 문의 글을 채워 준다
function ktMsg(){const dl=tab=='deal'&&typeof DQ!='undefined',z=Z.includes(tab)?tab:dl&&DQ.z!='all'?DQ.z:'',c=dl&&DQ.c?DQ.c.replace('*','')+(DQ.p&&!DQ.p.includes('-')?' '+DQ.p+'평':''):'',p=dl&&!c&&DQ.p?dPyT(DQ.p):'';
 return`압구정 매수 상담 문의드립니다.\n- 관심 구역: ${z?z+'구역':''}\n- 관심 단지·평형: ${c||p}\n- 예산: \n- 입주 또는 투자: `}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-kt]');if(t){copyText(t.dataset.kt=='name'?KT:ktMsg(),t);return}
 const f=$('#ktf');if(!f||!$('#ktp'))return;if(e.target.closest('#ktb')){const o=f.classList.toggle('open');$('#ktb').setAttribute('aria-expanded',o);$('#ktp').hidden=!o}else if(e.target.closest('#ktx')||!e.target.closest('#ktf')){f.classList.remove('open');$('#ktb').setAttribute('aria-expanded',false);$('#ktp').hidden=true}});
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&$('#ktp')&&!$('#ktp').hidden){$('#ktp').hidden=true;$('#ktf').classList.remove('open');$('#ktb').setAttribute('aria-expanded',false);$('#ktb').focus()}});
(()=>{const b=document.createElement('div');b.id='ktf';
 // 오픈채팅 주소면 떠 있는 버튼을 누르는 즉시 대화방으로 간다
 b.innerHTML=KT_URL&&!KT_CH?`<a id="ktb" href="${KT_URL}" target="_blank" rel="noopener" aria-label="카톡상담, 오픈채팅방 열기">${ktIcon}<span>카톡상담</span></a>`:`<div id="ktp" role="dialog" aria-label="카톡 문의 안내" hidden><button type="button" id="ktx" aria-label="닫기">×</button><small>카톡 문의</small><strong>${KT}</strong><p>${ktHow}</p>${ktMain()}${ktMsgB()}<a href="tel:01021320815">전화 상담 010-2132-0815</a></div><button type="button" id="ktb" aria-expanded="false" aria-controls="ktp">${ktIcon}<span>카톡상담</span></button>`;b.insertAdjacentHTML('afterbegin','<a id="ktt" href="tel:01021320815" aria-label="전화상담 010-2132-0815" title="010-2132-0815"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.800c1.400 2.800 3.800 5.100 6.600 6.600l2.200-2.200c.3-.3.7-.4 1-.2 1.100.4 2.300.6 3.600.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.600 21 3 13.400 3 4c0-.6.4-1 1-1h3.500c.6 0 1 .4 1 1 0 1.200.2 2.400.6 3.600.1.3 0 .7-.2 1z" fill="currentColor"/></svg><span>전화상담</span></a>');document.body.append(b)})();

// 전화상담 : 휴대폰은 바로 전화 걸기, 마우스를 쓰는 PC에서는 번호를 보여 준다
(()=>{const t=document.querySelector('#ktt');if(t)t.addEventListener('click',e=>{if(matchMedia('(hover:hover) and (pointer:fine)').matches&&!t.dataset.on){e.preventDefault();t.dataset.on=1;t.querySelector('span').textContent='010-2132-0815'}})})();
