import {rulesView} from './library.js';
import './animations.js';
import './theme.js';
import './extra.js';
import './umpire.js';
import './kbo.js';
import {ready,fs,au,db,auth,ADMIN} from './firebase.js';
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const REF='https://seoyeongjun658-boop.github.io/Icheon-League2027/';
const TEAMS=[['신룡즈','증포·사동·효양 연합 야구부','연두색 조끼','sinryong'],['이천 근결 야구단','이천중 야구부','학교 체육복 (남색)','geungyeol'],['송정 스카이즈','송정중 야구부','검정색','songjeong']];
const names=TEAMS.map(t=>t[0]);
const S=[['사전 준비','합동 스프링캠프','1월 16일'],
['정규리그','1경기 (송정 vs 신룡)','2월 20일'],
['정규리그','2경기 (신룡 vs 이천)','2월 27일'],
['정규리그','3경기 (이천 vs 송정)','3월 6일'],
['정규리그','4경기 (송정 vs 신룡)','3월 13일'],
['정규리그','5경기 (신룡 vs 이천)','3월 20일'],
['정규리그','6경기 (이천 vs 송정)','3월 27일'],
['플레이오프','플레이오프 (2위 vs 3위)','4월 3일']];
['4월 10일','4월 17일','5월 8일'].forEach((d,i)=>S.push(['결승 (3전 2선승)',`이천 시리즈 ${i+1}차전`,d]));
const SLOTS=['플레이오프: 2위 vs 3위','이천 시리즈'];
const AWARDS=['슈퍼 글러브 투수','슈퍼 글러브 포수','슈퍼 글러브 내야수 1','슈퍼 글러브 내야수 2','슈퍼 글러브 내야수 3','슈퍼 글러브 내야수 4','슈퍼 글러브 외야수 1','슈퍼 글러브 외야수 2','슈퍼 글러브 외야수 3','타율상','출루상','홈런상','최동원상','리그 MVP'];
const page=document.body.dataset.page;
const NAV=[['index','홈'],['schedule','리그 일정'],['bracket','대진표'],['teams','참가 구단'],['rules','규정'],['awards','시상'],['news','뉴스'],['community','커뮤니티']];
let user=null,admin=false,openId='',writing=false,pageNo=1;

const table=(head,rows)=>`<div class="table-wrap"><table class="data-table"><thead><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${head.length}">아직 등록된 내용이 없습니다.</td></tr>`}</tbody></table></div>`;
const sec=(title,body)=>`<section class="section"><div class="section-head"><h2>${title}</h2></div>${body}</section>`;
const sel=(n,list)=>`<select name="${n}">${list.map(v=>`<option>${v}</option>`).join('')}</select>`;
const input=(n,label,type='text',max=80)=>`<input name="${n}" type="${type}" placeholder="${label}" aria-label="${label}" maxlength="${max}" ${type==='number'?'min="0"':''} required>`;
const form=(id,fields,label='저장')=>`<form class="edit" id="${id}">${fields}<button class="btn btn-sm">${label}</button></form>`;
const all=async n=>ready?(await fs.getDocs(fs.query(fs.collection(db,n),fs.orderBy('createdAt','desc'),fs.limit(200)))).docs.map(d=>({id:d.id,...d.data()})):[];
const one=async id=>ready?(await fs.getDoc(fs.doc(db,'site',id))).data()||{}:{};
const del=(c,id)=>admin?`<button class="btn btn-ghost btn-sm" data-del="${esc(c)}/${esc(id)}">삭제</button>`:'';
function submit(id,fn){const f=$('#'+id);if(!f)return;f.onsubmit=async e=>{e.preventDefault();const b=f.querySelector('button');b.disabled=true;
  try{await fn(Object.fromEntries(new FormData(f)));await render()}catch(err){alert('저장하지 못했습니다. 입력값을 확인하세요. 글은 30분에 1번 쓸 수 있습니다.');b.disabled=false}};}
const add=(c,d)=>fs.addDoc(fs.collection(db,c),{...d,createdAt:fs.serverTimestamp()});

async function standings(){
  const games=await all('games');
  const rows=names.map(n=>({n,w:0,d:0,l:0}));
  for(const g of games){if(!['썸머리그','윈터리그'].includes(g.league)||/플레이오프|이천 시리즈|친선/.test(g.game||''))continue;
    const h=rows.find(r=>r.n===g.home),a=rows.find(r=>r.n===g.away);if(!h||!a)continue;
    if(g.hs===g.as){h.d++;a.d++}else{const [x,y]=g.hs>g.as?[h,a]:[a,h];x.w++;y.l++}}
  // 동률: 맞대결 승률 → 맞대결 득실차 → 전체 최소 실점 (그래도 같으면 추첨)
  const league=games.filter(g=>['썸머리그','윈터리그'].includes(g.league)&&!/플레이오프|이천 시리즈|친선/.test(g.game||''));
  const pct=r=>r.w/(r.w+r.l||1),tie={};
  for(const r of rows){const same=rows.filter(o=>pct(o)===pct(r)).map(o=>o.n);let w=0,l=0,diff=0,lost=0;
    for(const g of league){const home=g.home===r.n;if(!home&&g.away!==r.n)continue;
      const my=home?g.hs:g.as,op=home?g.as:g.hs;lost+=op;
      if(same.includes(home?g.away:g.home)){diff+=my-op;if(my>op)w++;else if(my<op)l++}}
    tie[r.n]=[w/(w+l||1),diff,-lost]}
  rows.sort((a,b)=>pct(b)-pct(a)||tie[b.n][0]-tie[a.n][0]||tie[b.n][1]-tie[a.n][1]||tie[b.n][2]-tie[a.n][2]);
  return {games,html:table(['순위','구단','승','무','패','승률'],rows.map((r,i)=>[i+1,r.n,r.w,r.d,r.l,pct(r).toFixed(3)]))};
}
const scores=g=>table(['날짜','리그','원정','점수','홈',''],g.map(x=>[esc(x.date),esc(x.game?`${x.league} ${x.game}`:x.league),esc(x.away),`${esc(x.as)} : ${esc(x.hs)}`,esc(x.home),del('games',x.id)]));
// 단계별 카드 일정표
const schedule=()=>`<div class="sch">${[...new Set(S.map(r=>r[0]))].map(stage=>`<div class="sch-card${stage.startsWith('결승')?' final':''}"><h3>${stage}</h3><ul>${
  S.filter(r=>r[0]===stage).map(([,name,date])=>{const [,m,d]=date.match(/(\d+)월 (\d+)일/),[,title,sub]=name.match(/^(.*?)(?: \((.*)\))?$/);
    return `<li><time><b>${d}</b>${m}월</time><div><strong>${title}</strong>${sub?`<span>${sub.replace(' vs ',' <em>VS</em> ')}</span>`:''}</div></li>`}).join('')
}</ul></div>`).join('')}</div>`;

// 2027 시즌 기준으로 가장 가까운 경기를 보여 줍니다.
function nextGame(){
  const today=new Date();today.setHours(0,0,0,0);
  for(const [stage,name,date] of S){
    if(stage==='사전 준비')continue;
    const [,m,d]=date.match(/(\d+)월 (\d+)일/),day=new Date(2027,m-1,d),left=Math.round((day-today)/864e5);
    if(left<0)continue;
    const [,title,sub]=name.match(/^(.*?)(?: \((.*)\))?$/),teams=sub?.split(' vs ');
    return `<div class="next"><div><p>다음 경기 · ${stage}</p><h2>${teams?`${teams[0]} <em>VS</em> ${teams[1]}`:title}</h2><p>${teams?title+' · ':''}${date} · 복하천 야구장</p></div>
      <div class="dday">${left?'D-'+left:'D-DAY'}</div><a href="schedule.html">전체 일정</a></div>`;
  }
  return '';
}

// 대진표 그림: 2위·3위 → 플레이오프 → 이천 시리즈 ← 1위
const bracketCss=`<style>
.br-wrap{overflow-x:auto;border-top:1px solid #000;border-bottom:1px solid #ccc;padding:20px 0}
.br{display:grid;grid-template-columns:170px 40px 170px 40px 170px;grid-template-rows:24px repeat(3,64px);width:max-content;margin:0 auto;align-items:center;font-size:14px;color:#222}
.br h4{grid-row:1;margin:0;text-align:center;font-size:13px;color:#777}
.br-team{border:1px solid #ccc;background:#fff;padding:11px 8px;text-align:center}
.br-team.win{background:#000;border-color:#000;color:#fff;font-weight:700}
.br-team small{display:block;font-size:11px;color:#999}
.br-join{align-self:stretch;position:relative}
.br-join::before{content:'';position:absolute;left:0;width:50%;top:var(--t);bottom:var(--b);border:2px solid #222;border-left:0}
.br-join::after{content:'';position:absolute;left:50%;right:0;top:var(--m);border-top:2px solid #222}
.br-edit{margin-top:12px}.br-edit summary{display:inline-block;list-style:none;cursor:pointer}
</style>`;
function tree(po,fin){
  const box=(m,side,seed,col,row)=>{const n=m[side],known=n&&n!=='미정';
    return `<div class="br-team${known&&m.win===n?' win':''}" style="grid-column:${col};grid-row:${row}">${known?esc(n):seed}${known?`<small>${seed}</small>`:''}</div>`};
  const head=(t,m,col)=>`<h4 style="grid-column:${col}">${t}${m?.score&&m.score!=='-'?' · '+esc(m.score):''}</h4>`;
  const champ=fin.win&&fin.win!=='미정';
  return `<div class="br-wrap"><div class="br">${head('플레이오프',po,1)}${head('이천 시리즈',fin,3)}${head('우승',null,5)}
  ${box(po,'a','정규리그 2위',1,2)}${box(po,'b','정규리그 3위',1,3)}
  <div class="br-join" style="grid-column:2;grid-row:2/4;--t:32px;--b:32px;--m:50%"></div>
  ${box(fin,'a','플레이오프 승자',3,'2/4')}${box(fin,'b','정규리그 1위',3,4)}
  <div class="br-join" style="grid-column:4;grid-row:2/5;--t:64px;--b:32px;--m:calc(50% + 16px)"></div>
  <div class="br-team${champ?' win':''}" style="grid-column:5;grid-row:2/5;transform:translateY(16px)">${champ?'🏆 '+esc(fin.win):'우승팀'}</div></div></div>`;
}

// 정규리그 6경기. 결과는 심판 기록(경기 이름)이나 등록한 날짜로 찾습니다.
function regular(games){
  const full={'송정':'송정 스카이즈','신룡':'신룡즈','이천':'이천 근결 야구단'};
  return table(['경기','날짜','원정','점수','홈'],S.filter(r=>r[0]==='정규리그').map(([,name,date],i)=>{
    const [,a,h]=name.match(/\((\S+) vs (\S+)\)/),[,m,d]=date.match(/(\d+)월 (\d+)일/);
    const iso=`2027-${m.padStart(2,'0')}-${d.padStart(2,'0')}`,away=full[a],home=full[h];
    const g=games.find(g=>g.league==='썸머리그'&&(g.game===`정규리그 ${i+1}경기`||g.date===iso)&&[g.home,g.away].includes(away)&&[g.home,g.away].includes(home));
    return [`${i+1}경기`,date,g?esc(g.away):away,g?`${esc(g.as)} : ${esc(g.hs)}`:'VS',g?esc(g.home):home];
  }));
}

const views={
 async umpire(){return ''}, // 심판 화면은 umpire.js에서 그립니다.
 async admin(){return ''}, // 관리 화면은 extra.js에서 그립니다.
 async index(){const {games,html}=await standings();
  return `<div class="home-grid">${sec('리그 순위',html)}${sec('주요 일정',table(['단계','매치업','일자'],S.slice(0,5)))}</div>`+sec('최근 경기',scores(games.slice(0,5)));},
 async schedule(){const {games}=await standings();
  return sec('썸머리그 일정',schedule()+'<p>윈터리그 일정은 추후 확정 예정입니다.</p>')+sec('경기 결과',(admin?form('game',sel('league',['썸머리그','윈터리그','이천 시리즈','친선경기'])+input('date','날짜','date')+sel('away',names)+input('as','원정 점수','number')+sel('home',names)+input('hs','홈 점수','number'),'점수 등록'):'')+scores(games));},
 async bracket(){const {games,html}=await standings();let out=bracketCss+sec('정규리그 대진',regular(games))+sec('정규리그 순위',html);for(const [id,t] of [['summer','썸머리그'],['winter','윈터리그']]){const d=await one('bracket_'+id);
  out+=sec(t+' 대진표',tree(d.m0||{},d.m1||{})+(admin?`<details class="br-edit"><summary class="btn btn-sm">결과 입력</summary>`+form('br_'+id,sel('slot',SLOTS.map(s=>s.split(':')[0]))+sel('a',['미정',...names])+input('score','점수 (예: 2:1)','text',10)+sel('b',['미정',...names])+sel('win',['미정',...names]))+`<button type="button" class="btn btn-ghost btn-sm" data-reset="${id}">결과 지우기</button></details>`:''));}return out;},
 async teams(){return sec('참가 3개 구단',`<div class="cards">${TEAMS.map(t=>`<article><img src="${['hyoyang','geungyeol','songjeong'].includes(t[3])?'assets/img/':REF}${t[3]}.png" alt="${t[0]} 로고"><h3>${t[0]}</h3><p>${t[1]}</p><p>유니폼: ${t[2]}</p></article>`).join('')}</div>`);},
 async rules(){return rulesView()},
 async awards(){const a=await one('awards');return sec('수상 현황',table(['부문','수상자','소속'],AWARDS.map((n,i)=>[n,esc(a['a'+i]?.who||'미확정'),esc(a['a'+i]?.team||'-')]))+(admin?form('award',sel('award',AWARDS)+input('who','수상자 (초기화: 미확정)','text',20)+sel('team',['-',...names])):''));},
 async news(){return ''}, // 뉴스 게시판은 extra.js에서 그립니다.
 async community(){const p=await all('posts');
  const day=t=>t?.toDate?t.toDate().toLocaleDateString('ko-KR'):'';
  const cur=p.find(x=>x.id===openId);
  if(cur)return sec('응원 게시판',`<article class="post-view"><h3>${esc(cur.title||'제목 없음')}</h3><p class="meta">${esc(cur.name)} · ${day(cur.createdAt)}</p><div class="body">${esc(cur.text)}</div></article><div class="board-bar"><button class="btn btn-sm" data-open="">목록</button>${admin||user?.uid===cur.uid?`<button class="btn btn-ghost btn-sm" data-del="posts/${esc(cur.id)}">삭제</button>`:''}</div>`);
  if(writing&&user)return sec('글쓰기',form('post',(admin?'':input('name','닉네임 (실명 금지)','text',12))+input('title','제목','text',60)+'<textarea name="text" placeholder="내용 (1000자 이내)" aria-label="내용" maxlength="1000" rows="10" required></textarea>','등록')+'<p>실명, 전화번호, 학교·반 등 개인정보는 쓰지 마세요. 글은 30분에 1번 쓸 수 있습니다.</p><button class="btn btn-ghost btn-sm" data-write="0">취소</button>');
  const size=10,pages=Math.max(1,Math.ceil(p.length/size));pageNo=Math.min(pageNo,pages);
  const rows=p.slice((pageNo-1)*size,pageNo*size).map((x,i)=>`<li><span class="no">${p.length-(pageNo-1)*size-i}</span><button class="title" data-open="${esc(x.id)}">${esc(x.title||x.text)}</button><span class="who">${esc(x.name)}</span><span class="date">${day(x.createdAt)}</span></li>`).join('');
  return sec('응원 게시판',`<div class="board-bar"><span>총 ${p.length}건</span><button class="btn btn-sm" data-write="1">글쓰기</button></div><ul class="board"><li class="head"><span class="no">번호</span><span class="title">제목</span><span class="who">작성자</span><span class="date">날짜</span></li>${rows||'<li class="empty">아직 등록된 글이 없습니다.</li>'}</ul><div class="board-pages">${Array.from({length:pages},(_,i)=>`<button class="tab${i+1===pageNo?' active':''}" data-page-no="${i+1}">${i+1}</button>`).join('')}</div>`);}
};

async function render(){
  const v=$('#view');
  try{v.innerHTML=(ready?'':'<p class="notice">Firebase 설정 전입니다. 로그인과 등록 기능은 꺼져 있습니다.</p>')+await views[page]()}
  catch(e){console.error(e);v.innerHTML='<p class="notice">불러오지 못했습니다. Firebase 설정과 보안 규칙을 확인하세요.</p>';return}
  submit('game',d=>add('games',{...d,hs:Number(d.hs),as:Number(d.as)}));
  submit('award',d=>fs.setDoc(fs.doc(db,'site','awards'),{['a'+AWARDS.indexOf(d.award)]:{who:d.who,team:d.team}},{merge:true}));
  for(const id of ['summer','winter'])submit('br_'+id,({slot,...m})=>fs.setDoc(fs.doc(db,'site','bracket_'+id),{['m'+SLOTS.findIndex(s=>s.split(':')[0]===slot)]:m},{merge:true}));
  document.querySelectorAll('[data-reset]').forEach(b=>b.onclick=async()=>{
    if(!confirm('이 대진표의 결과를 모두 지울까요?'))return;
    try{await fs.setDoc(fs.doc(db,'site','bracket_'+b.dataset.reset),{});await render()}catch(e){alert('지우지 못했습니다.')}});
  submit('post',async d=>{const ref=fs.doc(fs.collection(db,'posts')),b=fs.writeBatch(db);
    b.set(ref,{title:d.title,text:d.text,name:admin?'운영진':d.name.trim(),uid:user.uid,createdAt:fs.serverTimestamp()});
    if(!admin)b.set(fs.doc(db,'users',user.uid),{last:fs.serverTimestamp(),post:ref.id});
    await b.commit();writing=false;pageNo=1});
}
$('#site-header').innerHTML=`<div class="topbar"><div class="container"><a href="https://www.instagram.com/2000.league/">인스타그램 @2000.league</a><button id="login">Google 로그인</button></div></div><header class="site-header"><div class="container header-inner"><a class="brand" href="index.html"><img src="assets/img/logo.png" width="36" alt=""><span class="brand-text"><strong>이천 리그</strong><small>ICHEON LEAGUE</small></span></a><nav class="site-nav">${NAV.map(([k,l])=>`<a class="nav-link${k===page?' active':''}" href="${k}.html">${l}</a>`).join('')}</nav></div></header>`;
$('#site-footer').innerHTML='<footer class="site-footer"><div class="container">© ICHEON LEAGUE</div></footer>';
if($('#upcoming'))$('#upcoming').innerHTML=nextGame();
// 내용이 짧아도 푸터가 화면 맨 아래에 붙게 합니다.
document.head.insertAdjacentHTML('beforeend',`<style>body{min-height:100vh;min-height:100dvh;margin:0!important;padding-bottom:0!important}
#site-footer{position:sticky;top:100vh;top:100dvh;margin:0}
#site-footer .site-footer{margin-bottom:0;padding-top:22px;padding-bottom:22px}</style>`);
$('#login').onclick=async()=>{if(!ready)return alert('Firebase 설정 후 사용할 수 있습니다.');
  if(!user)return privacy();
  try{await au.signOut(auth)}catch(e){alert('로그아웃하지 못했습니다.')}};

function privacy(){
  if(!$('#pv-style'))document.head.insertAdjacentHTML('beforeend',`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+KR:wght@400;500;700&display=swap"><style id="pv-style">
.pv{position:fixed;inset:0;margin:auto;box-sizing:border-box;width:min(560px,calc(100% - 32px));height:fit-content;max-height:min(760px,calc(100dvh - 32px));padding:0;border:0;border-radius:16px;overflow:hidden;background:#fff;color:#191f28;font-family:'IBM Plex Sans KR',system-ui,sans-serif;text-align:left;box-shadow:0 24px 64px rgba(2,12,27,.28)}
.pv[open]{display:flex;flex-direction:column}
.pv::backdrop{background:rgba(15,23,42,.6)}
.pv header{padding:26px 28px 18px;border-bottom:1px solid #e5e8eb}
.pv h2{margin:0 0 6px;font-size:21px;line-height:1.35}
.pv header p{margin:0;color:#6b7684;font-size:14px;line-height:1.6;word-break:keep-all}
.pv .body{overflow:auto;min-height:0;padding:4px 28px}
.pv dl{margin:0}
.pv dl div{display:grid;grid-template-columns:96px 1fr;gap:16px;padding:14px 0;border-bottom:1px solid #f2f4f6;font-size:14px;line-height:1.7}
.pv dt{font-weight:700}
.pv dd{margin:0;color:#4e5968;word-break:keep-all;overflow-wrap:anywhere}
.pv footer{padding:18px 28px 24px;border-top:1px solid #e5e8eb;background:#f9fafb}
.pv label{display:flex;align-items:center;gap:10px;margin-bottom:10px;font-size:14px;font-weight:500;cursor:pointer}
.pv input{width:18px;height:18px;margin:0;accent-color:#1b64da}
.pv .acts{display:flex;gap:8px;margin-top:16px}
.pv button{font:700 15px 'IBM Plex Sans KR',system-ui,sans-serif;padding:13px 18px;border-radius:10px;border:1px solid #d1d6db;background:#fff;color:#4e5968;cursor:pointer}
.pv button.ok{flex:1;border-color:#1b64da;background:#1b64da;color:#fff}
.pv button.ok:disabled{border-color:#e5e8eb;background:#e5e8eb;color:#8b95a1;cursor:not-allowed}
@media(max-width:480px){.pv dl div{grid-template-columns:1fr;gap:4px}.pv header,.pv footer,.pv .body{padding-left:20px;padding-right:20px}}

.pv fieldset{display:grid;grid-template-columns:1.4fr 1fr 1fr;gap:8px;margin:16px 0 0;padding:0;border:0}
.pv legend{padding:0;margin-bottom:8px;font-size:14px;font-weight:700}
.pv select{width:100%;min-width:0;height:46px;padding:0 12px;border:1px solid #d1d6db;border-radius:10px;background:#fff;color:#191f28;font:500 15px 'IBM Plex Sans KR',system-ui,sans-serif;cursor:pointer}
.pv select:focus-visible{outline:2px solid #1b64da;outline-offset:1px;border-color:#1b64da}
</style>`);
  const d=document.createElement('dialog');d.className='pv';
  const rows=[['수집 항목','Google 계정의 이름, 이메일, 프로필 정보, 사용자 식별번호, 접속 IP, 가입일, 최근 접속일. 가입 정보와 IP는 최고 관리자만 볼 수 있습니다. 접속 IP는 부정 이용 차단 확인에도 쓰입니다.'],
    ['이용 목적','게시판 글쓰기, 관리자 권한 확인, 가입 현황 관리, 부정 이용 확인. 생년월일은 나이 확인에만 쓰고 저장하지 않습니다.'],['보관 기간','삭제를 요청하거나 사이트 운영이 끝날 때까지'],['외부 서비스','Google Firebase (국외 서버일 수 있음), IP 확인용 ipify(api.ipify.org)'],
    ['이용자의 권리',`동의를 거부할 수 있으며 이 경우 로그인할 수 없습니다. 열람, 정정, 삭제는 ${ADMIN} 으로 요청해 주세요.`]];
  d.innerHTML=`<header><h2>개인정보 처리방침</h2><p>만 14세 이상만 로그인할 수 있습니다. 읽기는 로그인 없이 가능합니다.</p></header>
  <div class="body"><dl>${rows.map(([t,v])=>`<div><dt>${t}</dt><dd>${v}</dd></div>`).join('')}</dl></div>
  <footer><label><input type="checkbox" class="c">개인정보 수집·이용에 동의합니다. (필수)</label>
  <fieldset><legend>생년월일</legend>${[['y','연도','년',Array.from({length:80},(_,i)=>new Date().getFullYear()-i)],['m','월','월',Array.from({length:12},(_,i)=>i+1)],['d','일','일',Array.from({length:31},(_,i)=>i+1)]].map(([k,t,u,a])=>`<select class="${k}" aria-label="${t}"><option value="">${t}</option>${a.map(v=>`<option value="${v}">${v}${u}</option>`).join('')}</select>`).join('')}</fieldset>
  <div class="acts"><button class="no">취소</button><button class="ok" disabled>동의하고 Google 로그인</button></div></footer>`;
  const ok=d.querySelector('.ok'),agree=d.querySelector('.c'),[y,m,day]=['.y','.m','.d'].map(x=>d.querySelector(x));
  const birth=()=>{const t=new Date(y.value,m.value-1,day.value); // 2월 30일 같은 없는 날짜는 제외
    return y.value&&m.value&&day.value&&t.getDate()===+day.value?t:null};
  [agree,y,m,day].forEach(el=>el.onchange=()=>ok.disabled=!(agree.checked&&birth()));
  d.querySelector('.no').onclick=()=>d.close();
  d.onclose=()=>d.remove();
  ok.onclick=async()=>{
    const limit=new Date();limit.setFullYear(limit.getFullYear()-14);
    let blocked=false;try{blocked=!!localStorage.getItem('il_u14')}catch{}
    if(blocked||birth()>limit){try{localStorage.setItem('il_u14','1')}catch{}
      d.close();return alert('만 14세 미만은 가입할 수 없습니다. 글 읽기는 그대로 이용할 수 있어요.')}
    try{localStorage.setItem('il_consent2','1')}catch{}
    const login=au.signInWithPopup(auth,new au.GoogleAuthProvider());d.close();
    try{welcome((await login).user)}catch(e){alert('로그인하지 못했습니다.')}};
  document.body.append(d);d.showModal();
}
function welcome(u){const o=document.createElement('div');o.className='welcome';o.setAttribute('role','dialog');
  o.innerHTML=`<div><img src="assets/img/logo.png" alt=""><h2>환영합니다</h2><p>${esc(u.displayName||'회원')} 님, 이천 리그에 오신 것을 환영합니다.</p><button class="btn">시작하기</button></div>`;
  o.querySelector('button').onclick=()=>o.remove();document.body.append(o);}
document.addEventListener('click',async e=>{
  const t=e.target.closest('[data-open],[data-write],[data-page-no]');
  if(t?.dataset.write==='1'&&ready&&!user)return privacy();
  if(t){const d=t.dataset;if('open'in d)openId=d.open;if('write'in d)writing=d.write==='1';if(d.pageNo)pageNo=Number(d.pageNo);return render()}const d=e.target.dataset?.del;if(d&&confirm('삭제할까요?')){try{await fs.deleteDoc(fs.doc(db,...d.split('/')));openId='';render()}catch(err){alert('삭제하지 못했습니다.')}}});
// 접속 IP를 한 번만 조회해 재사용합니다.
let myIp='';
async function getIp(){
  if(myIp)return myIp;
  try{myIp=await fetch('https://api.ipify.org?format=json').then(r=>r.json()).then(j=>j.ip)}catch{myIp=''}
  return myIp;
}
// 차단된 사람에게는 이 화면만 보이게 합니다.
function blockScreen(){
  if($('#blocked'))return;
  document.head.insertAdjacentHTML('beforeend',`<style>
#blocked{position:fixed;inset:0;z-index:99999;display:grid;place-items:center;background:#0b1f4d;color:#fff;text-align:center;padding:24px;font-family:'IBM Plex Sans KR',system-ui,sans-serif}
#blocked img{width:64px;height:64px;object-fit:contain;background:#fff;border-radius:14px;padding:6px;margin-bottom:22px}
#blocked h2{margin:0 0 10px;font-size:clamp(20px,4vw,28px);border-top:4px solid #d71f35;padding-top:18px}
#blocked p{margin:0;color:#aab4d1;font-size:14px}
body.il-banned>:not(#blocked){display:none!important}</style>`);
  document.body.insertAdjacentHTML('beforeend','<div id="blocked"><div><img src="assets/img/logo.png" alt="이천 리그"><h2>해당 사이트에 대한 접근 권한이 없습니다.</h2><p>문의가 필요하면 최고 관리자에게 연락하세요.</p></div></div>');
  document.body.classList.add('il-banned');
}
// 접속 IP가 차단 목록에 있으면 로그인 여부와 상관없이 막습니다.
if(ready)getIp().then(async ip=>{
  if(!ip)return;
  try{if((await fs.getDoc(fs.doc(db,'ipbans',ip))).exists())blockScreen()}catch(e){console.error(e)}
});
// 동의하고 로그인한 사람의 가입 정보를 기록합니다.
async function record(u){
  try{const ref=fs.doc(db,'members',u.email.toLowerCase());
    const ip=await getIp();
    const old=(await fs.getDoc(ref)).data();
    await fs.setDoc(ref,{name:(u.displayName||'회원').slice(0,30),ip,joinedAt:old?.joinedAt||fs.serverTimestamp(),lastAt:fs.serverTimestamp()});
  }catch(e){console.error(e)}
}
async function isAdmin(u){
  const email=u.email.toLowerCase();
  return u.emailVerified&&(email===ADMIN||(await fs.getDoc(fs.doc(db,'admins',email))).exists());
}
if(ready)au.onAuthStateChanged(auth,async u=>{
  let ok=false;
  if(u?.isAnonymous){await au.signOut(auth);return}
  if(u)try{ok=await isAdmin(u)}catch(e){console.error(e)}
  if(u){let agreed=false;try{agreed=!!localStorage.getItem('il_consent2')}catch{}
    if(!agreed){await au.signOut(auth);return} // 바뀐 처리방침에 다시 동의받습니다.
    const em=u.email.toLowerCase();
    if(em!==ADMIN){try{
      const [eb,ib]=await Promise.all([fs.getDoc(fs.doc(db,'bans',em)),getIp().then(ip=>ip?fs.getDoc(fs.doc(db,'ipbans',ip)):null)]);
      if(eb.exists()||ib?.exists()){await au.signOut(auth);blockScreen();return}
    }catch(e){console.error(e)}}
    record(u)}
  user=u;admin=ok;const email=u?.email?.toLowerCase();
  const nav=$('.site-nav');$('#admin-link')?.remove();
  if(email===ADMIN)nav.insertAdjacentHTML('beforeend',`<a id="admin-link" class="nav-link${page==='admin'?' active':''}" href="admin.html">관리</a>`);
  $('#ump-link')?.remove();
  if(ok)nav.insertAdjacentHTML('beforeend',`<a id="ump-link" class="nav-link${page==='umpire'?' active':''}" href="umpire.html">심판</a>`);
  $('#login').textContent=u?`${u.displayName||'회원'} 님 · 로그아웃`:'Google 로그인';render()});
else render();
