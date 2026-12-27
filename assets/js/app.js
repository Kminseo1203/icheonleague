import {ready,fs,au,db,auth,ADMIN} from './firebase.js';
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const REF='https://seoyeongjun658-boop.github.io/Icheon-League2027/';
const TEAMS=[['신룡즈','증포 & 사동 연합','연두색 조끼','sinryong'],['근결 야구단','이천중 근결 동아리','학교 체육복 (남색)','geungyeol'],['송정중','송정중','미결정','songjeong'],['효양중','효양중 티볼부','미결정','hyoyang']];
const names=TEAMS.map(t=>t[0]);
const S=[['사전 준비','합동 스프링캠프 (효양 피처 부족 대책 결정)','1월 16일'],
...[['1라운드','슈퍼리그 1차전 (송정 vs 신룡)','2월 20일'],['1라운드','메가리그 1차전 (이천 vs 효양)','2월 21일'],['1라운드','메가리그 2차전','2월 27일'],['1라운드','슈퍼리그 2차전','2월 28일']]];
for(const [n,d] of [['패자부활전 1','3월 13일'],['플레이오프 1','3월 14일'],['패자부활전 2','3월 20일'],['플레이오프 2','3월 21일'],['패자부활전 3','3월 27일'],['플레이오프 3','3월 28일']])S.push(['2라운드',n+'차전',d]);
['4월 10일','4월 17일','4월 24일'].forEach((d,i)=>S.push(['3라운드',`와일드카드 ${i+1}차전`,d]));
['5월 3일','5월 9일','5월 15일','5월 22일','5월 29일'].forEach((d,i)=>S.push(['결승 (5전 3선승)',`이천 시리즈 ${i+1}차전`,d]));
const SLOTS=['슈퍼 게임: 송정중 vs 신룡즈','메가 게임: 근결 야구단 vs 효양중','플레이오프','패자 부활전','와일드카드','이천 시리즈'];
const AWARDS=['슈퍼 글러브 투수','슈퍼 글러브 포수','슈퍼 글러브 내야수 1','슈퍼 글러브 내야수 2','슈퍼 글러브 내야수 3','슈퍼 글러브 내야수 4','슈퍼 글러브 외야수 1','슈퍼 글러브 외야수 2','슈퍼 글러브 외야수 3','타율상','출루상','홈런상','최동원상','리그 MVP'];
const page=document.body.dataset.page;
const NAV=[['index','홈'],['schedule','리그 일정'],['bracket','대진표'],['teams','참가 구단'],['rules','규정'],['awards','시상'],['news','뉴스'],['community','커뮤니티']];
let user=null,admin=false;

const table=(head,rows)=>`<div class="table-wrap"><table class="data-table"><thead><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${head.length}">아직 등록된 내용이 없습니다.</td></tr>`}</tbody></table></div>`;
const sec=(title,body)=>`<section class="section"><div class="section-head"><h2>${title}</h2></div>${body}</section>`;
const sel=(n,list)=>`<select name="${n}">${list.map(v=>`<option>${v}</option>`).join('')}</select>`;
const input=(n,label,type='text',max=80)=>`<input name="${n}" type="${type}" placeholder="${label}" aria-label="${label}" maxlength="${max}" ${type==='number'?'min="0"':''} required>`;
const form=(id,fields,label='저장')=>`<form class="edit" id="${id}">${fields}<button class="btn btn-sm">${label}</button></form>`;
const all=async n=>ready?(await fs.getDocs(fs.query(fs.collection(db,n),fs.orderBy('createdAt','desc'),fs.limit(200)))).docs.map(d=>({id:d.id,...d.data()})):[];
const one=async id=>ready?(await fs.getDoc(fs.doc(db,'site',id))).data()||{}:{};
const del=(c,id)=>admin?`<button class="btn btn-ghost btn-sm" data-del="${esc(c)}/${esc(id)}">삭제</button>`:'';
function submit(id,fn){const f=$('#'+id);if(!f)return;f.onsubmit=async e=>{e.preventDefault();const b=f.querySelector('button');b.disabled=true;
  try{await fn(Object.fromEntries(new FormData(f)));await render()}catch(err){alert('저장하지 못했습니다. 권한 또는 입력값(글은 30분에 1번)을 확인하세요.');b.disabled=false}};}
const add=(c,d)=>fs.addDoc(fs.collection(db,c),{...d,createdAt:fs.serverTimestamp()});

async function standings(){
  const games=await all('games');
  const rows=names.map(n=>({n,w:0,d:0,l:0}));
  for(const g of games){if(!['썸머리그','윈터리그'].includes(g.league))continue;
    const h=rows.find(r=>r.n===g.home),a=rows.find(r=>r.n===g.away);if(!h||!a)continue;
    if(g.hs===g.as){h.d++;a.d++}else{const [x,y]=g.hs>g.as?[h,a]:[a,h];x.w++;y.l++}}
  const pct=r=>r.w/(r.w+r.l||1);rows.sort((a,b)=>pct(b)-pct(a)||b.w-a.w);
  return {games,html:table(['순위','구단','승','무','패','승률'],rows.map((r,i)=>[i+1,r.n,r.w,r.d,r.l,pct(r).toFixed(3)]))};
}
const scores=g=>table(['날짜','리그','원정','점수','홈',''],g.map(x=>[esc(x.date),esc(x.league),esc(x.away),`${esc(x.as)} : ${esc(x.hs)}`,esc(x.home),del('games',x.id)]));
const schedule=()=>table(['단계','매치업','일자'],S.map(r=>r));

const views={
 async index(){const {games,html}=await standings();
  return `<div class="home-grid">${sec('리그 순위',html)}${sec('주요 일정',table(['단계','매치업','일자'],S.slice(0,5)))}</div>`+sec('최근 경기',scores(games.slice(0,5)));},
 async schedule(){const {games}=await standings();
  return sec('썸머리그 일정',schedule()+'<p>윈터리그 일정은 추후 확정 예정입니다.</p>')+sec('경기 결과',(admin?form('game',sel('league',['썸머리그','윈터리그','이천 시리즈','친선경기'])+input('date','날짜','date')+sel('away',names)+input('as','원정 점수','number')+sel('home',names)+input('hs','홈 점수','number'),'점수 등록'):'')+scores(games));},
 async bracket(){let out='';for(const [id,t] of [['summer','썸머리그'],['winter','윈터리그']]){const b=await one('bracket_'+id);
  out+=sec(t+' 대진표',table(['경기','팀 A','점수','팀 B','승리'],SLOTS.map((s,i)=>{const m=b['m'+i]||{};return[id==='winter'&&i<2?s.split(':')[0]:s,esc(m.a||'미정'),esc(m.score||'-'),esc(m.b||'미정'),esc(m.win||'미정')]}))+(admin?form('br_'+id,sel('slot',SLOTS.map(s=>s.split(':')[0]))+sel('a',['미정',...names])+input('score','점수 (예: 2:1)','text',10)+sel('b',['미정',...names])+sel('win',['미정',...names])):''));}return out;},
 async teams(){return sec('참가 4개 구단',`<div class="cards">${TEAMS.map(t=>`<article><img src="${['hyoyang','geungyeol'].includes(t[3])?'assets/img/':REF}${t[3]}.png" alt="${t[0]} 로고"><h3>${t[0]}</h3><p>${t[1]}</p><p>유니폼: ${t[2]}</p></article>`).join('')}</div>`);},
 async rules(){const L=(t,a)=>sec(t,`<ul>${a.map(x=>`<li>${x}</li>`).join('')}</ul>`);
  return L('대회 방식',['더블 엘리미네이션/스텝래더 혼합 토너먼트','1라운드: 송정중 vs 신룡즈, 이천중 vs 효양중 (각 2경기)','플레이오프: 1라운드 승자끼리, 패자 부활전: 패자끼리 (3경기)','와일드카드: 플레이오프 패자 vs 패자 부활전 승자 (3경기)','이천 시리즈: 플레이오프 승자 vs 와일드카드 승자 (5전 3선승)'])
  +L('경기 규칙',['장소: 복하천 야구장 (리틀 규격), 마운드-홈 12m','공인구: BMC 연식구, 나무·카본·알루미늄 배트 허용','정규 5이닝, 연장 최대 2이닝','선발 투수 승리 요건: 3이닝 이상','한 이닝 볼넷 4개 허용 시 이닝 종료 (잔루 승계 없음)','도루 허용'])
  +L('운영',['심판: 경기가 없는 2팀에서 각 2~3명','트레이드 허용, 팀당 최대 3회','회비: 팀당 10,000원 (총 40,000원). 공, 점수판, 납작 콘, 로진 구매'])
  +L('시상',['슈퍼 글러브 9명: 부문 3위 이내 선수를 후보로 투표','야수(20타석): 안타, 홈런, 사사구, 도루','투수(20이닝): 탈삼진, 최소 실점, 최소 볼넷, 이닝','인피니티 어워드: 타율상, 출루상, 홈런상, 최동원상 (타자 20타석, 투수 20이닝)','MVP: 위 수상자 중 전체 투표 1위, 동률이면 재투표']);},
 async awards(){const a=await one('awards');return sec('수상 현황',table(['부문','수상자','소속'],AWARDS.map((n,i)=>[n,esc(a['a'+i]?.who||'미확정'),esc(a['a'+i]?.team||'-')]))+(admin?form('award',sel('award',AWARDS)+input('who','수상자 (초기화: 미확정)','text',20)+sel('team',['-',...names])):''));},
 async news(){const n=await all('news');return sec('리그 소식',(admin?form('nw',input('title','제목')+input('body','내용','text',2000),'뉴스 올리기'):'')+table(['제목','내용',''],n.map(x=>[esc(x.title),esc(x.body),del('news',x.id)])));},
 async community(){const p=await all('posts');return sec('응원 게시판',(user?form('post',input('text','150자 이내, 30분에 1번','text',150),'등록'):'<p>Google 로그인 후 글을 쓸 수 있습니다.</p>')+table(['작성자','내용',''],p.map(x=>[esc(x.name),esc(x.text),del('posts',x.id)])));}
};

async function render(){
  const v=$('#view');
  try{v.innerHTML=(ready?'':'<p class="notice">Firebase 설정 전입니다. 로그인과 등록 기능은 꺼져 있습니다.</p>')+await views[page]()}
  catch(e){console.error(e);v.innerHTML='<p class="notice">불러오지 못했습니다. Firebase 설정과 보안 규칙을 확인하세요.</p>';return}
  submit('game',d=>add('games',{...d,hs:Number(d.hs),as:Number(d.as)}));
  submit('nw',d=>add('news',d));
  submit('award',d=>fs.setDoc(fs.doc(db,'site','awards'),{['a'+AWARDS.indexOf(d.award)]:{who:d.who,team:d.team}},{merge:true}));
  for(const id of ['summer','winter'])submit('br_'+id,({slot,...m})=>fs.setDoc(fs.doc(db,'site','bracket_'+id),{['m'+SLOTS.findIndex(s=>s.split(':')[0]===slot)]:m},{merge:true}));
  submit('post',async d=>{const ref=fs.doc(fs.collection(db,'posts')),b=fs.writeBatch(db);
    b.set(ref,{text:d.text,name:(user.displayName||'회원').slice(0,30),uid:user.uid,createdAt:fs.serverTimestamp()});
    b.set(fs.doc(db,'users',user.uid),{last:fs.serverTimestamp(),post:ref.id});await b.commit()});
}
$('#site-header').innerHTML=`<div class="topbar"><div class="container"><a href="https://www.instagram.com/2000.league/">인스타그램 @2000.league</a><button id="login">Google 로그인</button></div></div><header class="site-header"><div class="container header-inner"><a class="brand" href="index.html"><img src="assets/img/logo.svg" width="36" alt=""><span class="brand-text"><strong>이천 리그</strong><small>ICHEON LEAGUE</small></span></a><nav class="site-nav">${NAV.map(([k,l])=>`<a class="nav-link${k===page?' active':''}" href="${k}.html">${l}</a>`).join('')}</nav></div></header>`;
$('#site-footer').innerHTML='<footer class="site-footer"><div class="container">© ICHEON LEAGUE</div></footer>';
$('#login').onclick=async()=>{if(!ready)return alert('Firebase 설정 후 사용할 수 있습니다.');
  try{user?await au.signOut(auth):await au.signInWithPopup(auth,new au.GoogleAuthProvider())}catch(e){alert('로그인하지 못했습니다.')}};
document.addEventListener('click',async e=>{const d=e.target.dataset?.del;if(d&&confirm('삭제할까요?')){await fs.deleteDoc(fs.doc(db,...d.split('/')));render()}});
if(ready)au.onAuthStateChanged(auth,u=>{user=u;admin=!!u&&u.emailVerified&&u.email===ADMIN;$('#login').textContent=u?(admin?'최고관리자 로그아웃':'로그아웃'):'Google 로그인';render()});else render();
