// 심판 페이지(관리자 전용)와 홈의 실시간 중계판. app.js에서 import './umpire.js';
import {ready,fs,au,db,auth,ADMIN} from './firebase.js';
const page=document.body.dataset.page, view=document.querySelector('#view');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const TEAMS=['신룡즈','근결 야구단','송정중','효양중'];
if(ready&&['umpire','index'].includes(page)){
  const box=document.createElement('div');box.className=view.className;view.before(box);
  const live=fs.doc(db,'site','live');
  let g=null,admin=false,history=[],err='';
  document.head.insertAdjacentHTML('beforeend',`<style>
.score{background:#0b1f4d;color:#fff;border-radius:8px;padding:20px;margin:24px 0;text-align:center}
.score .teams{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:12px;font-weight:700}
.score .pts{font-size:48px;font-variant-numeric:tabular-nums}
.score .dots{display:flex;justify-content:center;gap:20px;margin-top:10px;font-weight:700}
.score i{display:inline-block;width:14px;height:14px;border-radius:50%;background:#33456f;margin-left:4px}
.score .B i.on{background:#3ecf6b}.score .S i.on{background:#ffc83d}.score .O i.on{background:#ff4d5e}
.pad{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin-bottom:32px}
.pad button,.setup button,.setup select{min-height:56px;font:700 17px system-ui,sans-serif;border-radius:8px;border:1px solid #c9d0df;background:#fff;color:#111a2e;cursor:pointer;touch-action:manipulation}
.setup{display:flex;flex-wrap:wrap;gap:10px;margin:24px 0}.setup>*{padding:0 16px}</style>`);

  const dots=(k,n,max)=>`<span class="${k}">${k} ${Array.from({length:max},(_,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}</span>`;
  const board=()=>`<div class="score"><p>LIVE · ${g.inning}회${g.top?'초':'말'}</p><div class="teams"><span>${esc(g.away)}</span><span class="pts">${g.as} : ${g.hs}</span><span>${esc(g.home)}</span></div>
    <div class="dots">${dots('B',g.b,3)}${dots('S',g.s,2)}${dots('O',g.o,2)}</div><p>이번 이닝 볼넷 ${g.walks}/4</p></div>`;
  const opts=sel=>TEAMS.map(t=>`<option${t===sel?' selected':''}>${t}</option>`).join('');
  const ACTS=[['ball','볼'],['strike','스트라이크'],['foul','파울'],['out','아웃'],['next','타석 종료 (안타·사구)'],['as+','원정 +1점'],['hs+','홈 +1점'],['as-','원정 -1점'],['hs-','홈 -1점'],['half','공수 교대'],['undo','되돌리기'],['end','경기 종료']];

  function draw(){
    if(page==='index'){box.innerHTML=g?.on?board():'';return}
    if(!admin){box.innerHTML='<p class="notice">관리자만 사용할 수 있습니다. 관리자 계정으로 로그인하세요.</p>';return}
    box.innerHTML=(err?`<p class="notice">${err}</p>`:'')+(g?.on
      ?board()+`<div class="pad">${ACTS.map(([a,l])=>`<button data-u="${a}">${l}</button>`).join('')}</div>`
      :`<form class="setup"><select name="league">${['썸머리그','윈터리그','이천 시리즈','친선경기'].map(x=>`<option>${x}</option>`).join('')}</select>
        <select name="away" aria-label="원정 팀">${opts(TEAMS[0])}</select><select name="home" aria-label="홈 팀">${opts(TEAMS[1])}</select><button>경기 시작</button></form>`);
  }
  const save=async next=>{try{err='';await fs.setDoc(live,next)}catch(e){err='저장하지 못했습니다. 권한과 인터넷 연결을 확인하세요.';draw()}};
  const change=()=>{g.half=0;g.top=!g.top;if(g.top)g.inning++;g.b=g.s=g.o=g.walks=0};
  const out=()=>{g.b=g.s=0;if(++g.o>=3)change()};

  box.addEventListener('submit',e=>{e.preventDefault();const f=e.target.elements;
    if(f.away.value===f.home.value)return alert('서로 다른 팀을 고르세요.');
    history=[];save({on:true,league:f.league.value,away:f.away.value,home:f.home.value,as:0,hs:0,inning:1,top:true,b:0,s:0,o:0,walks:0})});
  box.addEventListener('click',async e=>{
    const a=e.target.dataset.u;if(!a||!g)return;
    if(a==='undo'){const p=history.pop();if(p)save(p);return}
    if(a==='end'){
      if(!confirm('경기를 끝내고 결과를 기록할까요?'))return;
      const {league,away,home}=g,date=new Date().toLocaleDateString('sv-SE');
      try{const b=fs.writeBatch(db);
        b.set(fs.doc(fs.collection(db,'games')),{league,away,home,date,as:g.as,hs:g.hs,createdAt:fs.serverTimestamp()});
        b.set(live,{on:false});await b.commit();history=[]}
      catch(x){alert('기록하지 못했습니다.')}
      return}
    history.push({...g});g={...g};
    if(a==='ball'&&++g.b>=4){g.b=g.s=0;if(++g.walks>=4)change()}
    if(a==='strike'&&++g.s>=3)out();
    if(a==='foul'&&g.s<2)g.s++;
    if(a==='out')out();
    if(a==='next')g.b=g.s=0;
    if(a==='half')change();
    if(a[0]==='a'||a.startsWith('hs')){const k=a.slice(0,2);g[k]=Math.max(0,g[k]+(a[2]==='+'?1:-1))}
    delete g.half;
    save(g);
  });
  fs.onSnapshot(live,s=>{g=s.data()||null;draw()},()=>{});
  au.onAuthStateChanged(auth,async u=>{
    const email=u?.email?.toLowerCase();
    admin=!!u?.emailVerified&&(email===ADMIN||await fs.getDoc(fs.doc(db,'admins',email)).then(s=>s.exists(),()=>false));
    draw();
  });
}
