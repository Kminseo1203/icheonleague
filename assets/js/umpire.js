// 심판 페이지(관리자 전용)와 홈의 실시간 중계판. app.js에서 import './umpire.js';
import {ready,fs,au,db,auth,ADMIN} from './firebase.js';
const page=document.body.dataset.page, view=document.querySelector('#view');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const TEAMS=['신룡즈','이천 근결 야구단','송정 스카이즈'];
const seq=(name,n,away,home)=>Array.from({length:n},(_,i)=>({name:name.startsWith('정규리그')?name:`${name} ${i+1}차전`,away,home}));
const MATCHES=[...seq('정규리그 1경기',1,'송정 스카이즈','신룡즈'),...seq('정규리그 2경기',1,'신룡즈','이천 근결 야구단'),...seq('정규리그 3경기',1,'이천 근결 야구단','송정 스카이즈'),...seq('정규리그 4경기',1,'송정 스카이즈','신룡즈'),...seq('정규리그 5경기',1,'신룡즈','이천 근결 야구단'),...seq('정규리그 6경기',1,'이천 근결 야구단','송정 스카이즈'),...seq('플레이오프',1),...seq('이천 시리즈',3),{name:'친선경기'}];
if(ready&&['umpire','index'].includes(page)){
  const box=document.createElement('div');box.className=view.className+' ump'+(page==='umpire'?' wide':'');view.before(box);
  const live=fs.doc(db,'site','live');
  let g=null,admin=false,history=[],err='';
  document.head.insertAdjacentHTML('beforeend',`<style>
.ump{max-width:720px;margin-left:auto!important;margin-right:auto!important}
.score{background:#0a1430;color:#fff;border-radius:16px;overflow:hidden;margin:24px 0 16px}
.score .bar{display:flex;justify-content:space-between;padding:12px 20px;background:#111f45;font-size:13px;font-weight:700}
.score .bar b{color:#ff5a6a}
.score .row{display:flex;justify-content:space-between;align-items:center;padding:12px 24px;border-bottom:1px solid #1d2c58;border-left:5px solid transparent;font-size:20px;font-weight:700}
.score .row.bat{border-left-color:#ffc83d;background:#0f1c40}
.score .row small{margin-right:10px;font-size:12px;color:#8fa0c8}
.score .row strong{font-size:40px;line-height:1.1;font-variant-numeric:tabular-nums}
.score .dots{display:flex;flex-wrap:wrap;justify-content:center;gap:24px;padding:16px;font-weight:700}
.score i{display:inline-block;width:16px;height:16px;border-radius:50%;background:#2a3a68;margin-left:6px;vertical-align:-2px}
.score .B i.on{background:#3ecf6b}.score .S i.on{background:#ffc83d}.score .O i.on{background:#ff4d5e}
.panel{background:#fff;border:1px solid #e2e6ef;border-radius:16px;padding:18px;margin-bottom:14px}
.panel h3{margin:0 0 12px;font-size:13px;color:#6b7690}
.pad{display:grid;grid-template-columns:repeat(6,1fr);gap:10px}
.pad button,.setup button,.setup select{min-width:0;min-height:52px;font:700 16px 'IBM Plex Sans KR',system-ui,sans-serif;border-radius:10px;border:1px solid #d5dae6;background:#fff;color:#111a2e;cursor:pointer;touch-action:manipulation}
.pad button{grid-column:span 2}
.pad button:active{transform:scale(.97)}
.pad .big{grid-column:span 3;min-height:84px;font-size:21px;border:0;color:#fff}
.pad .ball{background:#157a3e}.pad .strike{background:#9a6400}.pad .danger{color:#d71f35;border-color:#d71f35}
.pad.two button{grid-column:span 3}
.pad.two .plus{background:#0b1f4d;border-color:#0b1f4d;color:#fff;min-height:64px}
.setup{display:grid;gap:14px;margin:24px 0}
.setup label{display:grid;gap:6px;font-size:13px;font-weight:700;color:#4e5968}
.setup select{width:100%;padding:0 12px}
.setup button{background:#0b1f4d;border-color:#0b1f4d;color:#fff}
@media(max-width:420px){.pad button:not(.big){grid-column:span 3}.score .row{padding:10px 16px;font-size:17px}}

.score table{width:100%;border-collapse:collapse;text-align:center;font-variant-numeric:tabular-nums}
.score th,.score td{padding:9px 4px;border-bottom:1px solid #1d2c58;color:#fff;background:transparent}
.score th{font-size:12px;color:#8fa0c8}
.score td:first-child,.score th:first-child{text-align:left;padding-left:14px;font-weight:700;white-space:nowrap}
.score td.now{background:#23376e}.score td.r{font-size:22px;font-weight:700;color:#ffc83d}
.score tr.bat td:first-child{box-shadow:inset 5px 0 #ffc83d}
.field{display:flex;align-items:center;justify-content:center;gap:36px;padding:16px;flex-wrap:wrap}
.score .field .dots{display:grid;gap:10px;padding:0}
.diamond{position:relative;width:110px;height:80px}
.diamond u{position:absolute;width:30px;height:30px;transform:rotate(45deg);background:#2a3a68;border:2px solid #52679f;box-sizing:border-box}
.diamond u.on{background:#ffc83d;border-color:#ffe39a}
.diamond u:nth-child(1){right:4px;top:44px}.diamond u:nth-child(2){left:40px;top:8px}.diamond u:nth-child(3){left:4px;top:44px}
.pad button.sel{background:#ffc83d;border-color:#ffc83d}
.ump.wide{max-width:1120px}
.cols{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:18px;align-items:start;margin-top:24px}
.cols>div:first-child{position:sticky;top:12px}.cols .score{margin:0}
.cols .panel{margin-bottom:10px;padding:14px}
.pad button{min-height:48px}.pad .big{min-height:64px}
.pad button:hover{border-color:#0b1f4d}
.pad .ball{background:#16804a}.pad .strike{background:#f2b705;color:#1d1600}
.pad .hr{background:#d71f35;border-color:#d71f35;color:#fff}
@media(max-width:860px){.cols{grid-template-columns:1fr}.cols>div:first-child{position:static}}
</style>`);

  const dots=(k,n,max)=>`<span class="${k}">${k} ${Array.from({length:max},(_,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}</span>`;
  const fix=d=>d&&{...d,bases:d.bases||[0,0,0],la:d.la||[],lh:d.lh||[]};
  const board=()=>{const n=Math.max(7,g.inning),cols=[...Array(n).keys()];
    const row=(team,line,total,bat)=>`<tr class="${bat?'bat':''}"><td>${esc(team)}</td>${cols.map(i=>`<td class="${bat&&i===g.inning-1?'now':''}">${i<g.inning-1||(i===g.inning-1&&(bat||!g.top||line===g.la))?line[i]||0:''}</td>`).join('')}<td class="r">${total}</td></tr>`;
    return `<div class="score"><div class="bar"><b>● LIVE</b><span>${esc(g.game||g.league)}</span><span>${g.inning}회${g.top?'초':'말'}</span></div>
    <div style="overflow-x:auto"><table><tr><th>팀</th>${cols.map(i=>`<th>${i+1}</th>`).join('')}<th>R</th></tr>${row(g.away,g.la,g.as,g.top)}${row(g.home,g.lh,g.hs,!g.top)}</table></div>
    <div class="field"><div class="diamond" role="img" aria-label="주자: ${g.bases.map((x,i)=>x?i+1+'루 ':'').join('')||'없음'}">${g.bases.map(x=>`<u class="${x?'on':''}"></u>`).join('')}</div>
    <div class="dots">${dots('B',g.b,3)}${dots('S',g.s,2)}${dots('O',g.o,2)}</div><span>볼넷 ${g.walks}/4</span></div></div>`};
  const opts=sel=>TEAMS.map(t=>`<option${t===sel?' selected':''}>${t}</option>`).join('');
  const b=(a,l,c='')=>`<button type="button" class="${c}" data-u="${a}">${l}</button>`;
  const panel=(t,body,two='')=>`<div class="panel"><h3>${t}</h3><div class="pad${two}">${body}</div></div>`;
  const pad=()=>panel('투구',b('ball','볼','big ball')+b('strike','스트라이크','big strike')+b('foul','파울')+b('out','아웃','danger')+b('hbp','사구'))
    +panel('타격',b('h1','1루타')+b('h2','2루타')+b('h3','3루타')+b('h4','홈런','hr')+b('next','타석 종료'))
    +panel('주자 (누르면 켜기/끄기)',g.bases.map((x,i)=>b('b'+i,`${i+1}루`,x?'sel':'')).join(''))
    +panel('점수 직접 수정',b('as+',`${esc(g.away)} +1`,'plus')+b('hs+',`${esc(g.home)} +1`,'plus')+b('as-','원정 −1')+b('hs-','홈 −1'),' two')
    +panel('경기 진행',b('undo','되돌리기')+b('half','공수 교대')+b('end','경기 종료','danger'));
  function draw(){
    if(page==='index'){box.innerHTML=g?.on?board():'';return}
    if(!admin){box.innerHTML='<p class="notice">관리자만 사용할 수 있습니다. 관리자 계정으로 로그인하세요.</p>';return}
    box.innerHTML=(err?`<p class="notice">${err}</p>`:'')+(g?.on
      ?`<div class="cols"><div>${board()}</div><div>${pad()}</div></div>`
      :`<form class="panel setup"><label>경기 선택<select name="match">${MATCHES.map((m,i)=>`<option value="${i}">${m.name}</option>`).join('')}</select></label>
        <label>시즌<select name="league"><option>썸머리그</option><option>윈터리그</option></select></label>
        <label>원정 팀<select name="away">${opts(MATCHES[0].away)}</select></label><label>홈 팀<select name="home">${opts(MATCHES[0].home)}</select></label><button>경기 시작</button></form>`);
    const f=box.querySelector('.setup');
    if(f)f.elements.match.onchange=e=>{const m=MATCHES[e.target.value];if(m.away){f.elements.away.value=m.away;f.elements.home.value=m.home}};
  }
  const save=async next=>{try{err='';await fs.setDoc(live,next)}catch(e){err='저장하지 못했습니다. 권한과 인터넷 연결을 확인하세요.';draw()}};
  const change=()=>{g.top=!g.top;if(g.top)g.inning++;g.b=g.s=g.o=g.walks=0;g.bases=[0,0,0]};
  const out=()=>{g.b=g.s=0;if(++g.o>=3)change()};
  const score=(k,n)=>{const line=k==='as'?g.la:g.lh;let i=g.inning-1;
    if(n<0){if(!g[k])return;while(i>0&&!line[i])i--}
    for(let j=0;j<i;j++)line[j]=line[j]||0;
    line[i]=(line[i]||0)+n;g[k]+=n};
  const runs=n=>{if(n)score(g.top?'as':'hs',n)};
  const walk=()=>{g.b=g.s=0;const [x,y,z]=g.bases;if(x&&y&&z)runs(1);g.bases=[1,x||y?1:0,(x&&y)||z?1:0]};
  const hit=n=>{g.b=g.s=0;const next=[0,0,0];let r=0;
    [1,...g.bases].forEach((on,i)=>{if(on){if(i+n>3)r++;else next[i+n-1]=1}});g.bases=next;runs(r)};
  box.addEventListener('submit',e=>{e.preventDefault();const f=e.target.elements;
    if(f.away.value===f.home.value)return alert('서로 다른 팀을 고르세요.');
    history=[];save({on:true,game:MATCHES[f.match.value].name,league:f.league.value,away:f.away.value,home:f.home.value,as:0,hs:0,la:[],lh:[],bases:[0,0,0],inning:1,top:true,b:0,s:0,o:0,walks:0})});
  box.addEventListener('click',async e=>{
    const a=e.target.dataset.u;if(!a||!g)return;
    if(a==='undo'){const p=history.pop();if(p)save(p);return}
    if(a==='end'){
      if(!confirm('경기를 끝내고 결과를 기록할까요?'))return;
      const {league,away,home}=g,game=g.game||'',date=new Date().toLocaleDateString('sv-SE');
      try{const b=fs.writeBatch(db);
        b.set(fs.doc(fs.collection(db,'games')),{league,game,away,home,date,as:g.as,hs:g.hs,createdAt:fs.serverTimestamp()});
        b.set(live,{on:false});await b.commit();history=[]}
      catch(x){alert('기록하지 못했습니다.')}
      return}
    history.push(structuredClone(g));g=structuredClone(g);
    if(a==='ball'&&++g.b>=4){walk();if(++g.walks>=4)change()}
    else if(a==='strike'&&++g.s>=3)out();
    else if(a==='foul'&&g.s<2)g.s++;
    else if(a==='out')out();
    else if(a==='hbp')walk();
    else if(a==='next')g.b=g.s=0;
    else if(a==='half')change();
    else if(/^h[1-4]$/.test(a))hit(+a[1]);
    else if(/^b[0-2]$/.test(a))g.bases[a[1]]=g.bases[a[1]]?0:1;
    else if(a==='as+'||a==='as-'||a==='hs+'||a==='hs-')score(a.slice(0,2),a[2]==='+'?1:-1);
    save(g);
  });
  fs.onSnapshot(live,s=>{g=fix(s.data())||null;draw()},()=>{});
  au.onAuthStateChanged(auth,async u=>{
    const email=u?.email?.toLowerCase();
    admin=!!u?.emailVerified&&(email===ADMIN||await fs.getDoc(fs.doc(db,'admins',email)).then(s=>s.exists(),()=>false));
    draw();
  });
}
