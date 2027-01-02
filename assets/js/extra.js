// app.js 맨 위에 import './extra.js';  (관리 페이지: 일반 관리자 / 구단: 명단·라인업 / 뉴스)
import {ready,fs,au,db,auth,ADMIN} from './firebase.js';

const page=document.body.dataset.page, view=document.querySelector('#view');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const TEAMS={sinryong:'신룡즈',geungyeol:'이천 근결 야구단',songjeong:'송정 스카이즈',hyoyang:'효양중'};
const POS=['투수','포수','1루수','2루수','3루수','유격수','좌익수','중견수','우익수','지명타자'];
const CATS=['리그 소식','경기 결과','인터뷰','공지'];
const box=document.createElement('div');box.className=view.className;view.after(box);
if(page==='news')view.style.display='none';
let main=false,admin=false,cat='전체';

const style=document.createElement('style');
style.textContent=`
.news-bar{display:flex;flex-wrap:wrap;gap:8px;padding-bottom:16px;border-bottom:1px solid #e5e8eb;margin-bottom:24px}
.news-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:20px}
.news-card{display:flex;flex-direction:column;color:#191f28;text-decoration:none;background:#fff;border:1px solid #e5e8eb;border-radius:14px;overflow:hidden;transition:border-color .2s}
.news-card:hover,.news-card:focus-visible{border-color:#3182f6}
.news-card img{width:100%;aspect-ratio:16/9;object-fit:cover}
.news-card div{padding:16px 18px}
.news-card h3{margin:0 0 8px;font-size:18px;line-height:1.4}
.news-card .meta{margin:0;color:#6b7684;font-size:13px}
@media(min-width:760px){.news-card.lead{grid-column:1/-1;flex-direction:row;align-items:center}
.news-card.lead img{width:58%}.news-card.lead div{padding:28px}.news-card.lead h3{font-size:28px}}
.news-empty{grid-column:1/-1;text-align:center;padding:64px 16px;background:#fff;border:1px dashed #d1d6db;border-radius:14px;color:#6b7684}
.news-write{margin-bottom:24px}
.news-write summary{display:inline-block;cursor:pointer;list-style:none;background:#3182f6;color:#fff;font-weight:700;font-size:14px;padding:10px 18px;border-radius:10px}
.news-write summary::-webkit-details-marker{display:none}
.news-form{display:grid;gap:14px;max-width:760px;margin-top:12px;background:#fff;border:1px solid #e5e8eb;border-radius:14px;padding:24px}
.news-form label{display:grid;gap:6px;font-weight:700;font-size:14px;color:#333d4b}
.news-form :is(input,select,textarea){box-sizing:border-box;width:100%;font:inherit;font-weight:400;padding:11px 12px;border:1px solid #d1d6db;border-radius:10px;background:#fff;color:#191f28}
.news-form textarea{resize:vertical}
.news-form .btn{justify-self:end}
.news-preview{max-width:240px;border-radius:10px}
.news-view{max-width:760px;margin:auto;background:#fff;border:1px solid #e5e8eb;border-radius:14px;padding:clamp(20px,4vw,40px)}
.news-view img{max-width:100%;border-radius:10px}
.news-view .body{white-space:pre-wrap;line-height:1.8;margin:20px 0}`;
style.textContent+=`
.stats{display:grid;grid-template-columns:repeat(2,minmax(0,220px));gap:14px;margin-top:32px}
.stats div{background:#fff;border:1px solid #e2e6ef;border-top:4px solid #0b1f4d;border-radius:8px;padding:16px 20px}
.stats span{font-size:13px;color:#6b7690}.stats b{display:block;font-size:32px;color:#0b1f4d}
body[data-page=admin] .data-table :is(th,td){text-align:left;padding-left:20px;white-space:nowrap}
body[data-page=admin] .data-table td:last-child{text-align:right;padding-right:20px}
body[data-page=admin] .edit{display:flex;gap:8px;margin-top:12px;max-width:460px}
body[data-page=admin] .edit input{flex:1;min-width:0;padding:11px 14px}`;
document.head.append(style);

const ref=(c,id)=>fs.doc(db,c,id);
const get=async(c,id)=>(await fs.getDoc(ref(c,id))).data();
const list=async(c,...q)=>(await fs.getDocs(q.length?fs.query(fs.collection(db,c),...q):fs.collection(db,c))).docs.map(d=>({id:d.id,...d.data()}));
const day=t=>t?.toDate?t.toDate().toLocaleDateString('ko-KR'):'-';
const sec=(t,b)=>`<section class="section"><div class="section-head"><h2>${t}</h2></div>${b}</section>`;
const table=(h,rows)=>`<div class="table-wrap"><table class="data-table"><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${h.length}">아직 등록된 내용이 없습니다.</td></tr>`}</tbody></table></div>`;
const btn=(act,id,label)=>`<button type="button" class="btn btn-ghost btn-sm" data-act="${act}" data-id="${esc(id)}">${label}</button>`;
const opts=a=>a.map(x=>`<option>${x}</option>`).join('');
const teamSel=`<select name="team">${Object.entries(TEAMS).map(([k,n])=>`<option value="${k}">${n}</option>`).join('')}</select>`;
function onSubmit(sel,fn){const f=box.querySelector(sel);if(!f)return;
  f.onsubmit=async e=>{e.preventDefault();const b=f.querySelector('button');b.disabled=true;
    try{await fn(f);await draw()}catch(err){alert(err.message||'저장하지 못했습니다.');b.disabled=false}};return f}

// ---- 홈: 최고 관리자 전용 ----
async function home(){
  if(!main){box.innerHTML='<p class="notice">최고 관리자만 볼 수 있는 페이지입니다. 관리자 계정으로 로그인하세요.</p>';return}
  const [ads,mem,bans,ipbans]=await Promise.all([list('admins'),list('members'),list('bans'),list('ipbans')]);
  const when=t=>t?.toDate?t.toDate().toLocaleString('ko-KR',{dateStyle:'short',timeStyle:'short'}):'-';
  box.innerHTML=`<div class="stats"><div><span>가입자</span><b>${mem.length}</b></div><div><span>일반 관리자</span><b>${ads.length}</b></div></div>`
    +sec(`가입 현황`,table(['이름','이메일','가입일','최근 접속','IP',''],mem.map(m=>[esc(m.name),esc(m.id),when(m.joinedAt),when(m.lastAt),esc(m.ip||'-'),
      m.id===ADMIN?'':btn('del-members',m.id,'기록 삭제')+btn('ban',m.id,'이메일 차단')+(m.ip?btn('ipban',m.ip,'IP 차단'):'')])))
    +sec('차단 목록',table(['구분','대상',''],[...bans.map(b=>['이메일',esc(b.id),btn('del-bans',b.id,'해제')]),...ipbans.map(b=>['IP',esc(b.id),btn('del-ipbans',b.id,'해제')])])
      +'<form class="edit" id="banf"><input name="target" placeholder="차단할 이메일 또는 IP" required><button class="btn btn-sm">차단</button></form>')
    +sec('일반 관리자',table(['이메일',''],ads.map(a=>[esc(a.id),btn('del-admins',a.id,'해제')]))
    +'<form class="edit" id="adm"><input name="email" type="email" placeholder="Google 이메일" required><button class="btn btn-sm">관리자 등록</button></form>');
  onSubmit('#adm',f=>fs.setDoc(ref('admins',f.email.value.trim().toLowerCase()),{createdAt:fs.serverTimestamp()}));
  onSubmit('#banf',f=>{const t=f.target.value.trim();
    if(t.toLowerCase()===ADMIN)throw new Error('최고 관리자는 차단할 수 없습니다.');
    return fs.setDoc(ref(t.includes('@')?'bans':'ipbans', t.includes('@')?t.toLowerCase():t),{createdAt:fs.serverTimestamp()})});
}

// ---- 참가 구단: 명단과 라인업 ----
async function teams(){
  const keys=Object.keys(TEAMS);
  const rs=await Promise.all(keys.map(k=>get('site','roster_'+k))), ls=await Promise.all(keys.map(k=>get('site','lineup_'+k)));
  box.innerHTML=sec('팀 명단',keys.map((k,i)=>`<h3>${TEAMS[k]}</h3>`+table(['등번호','이름','포지션'],(rs[i]?.players||[]).map(p=>[esc(p.no),esc(p.name),esc(p.pos)]))).join('')
      +(admin?`<form class="edit" id="roster">${teamSel}<textarea name="text" rows="10" placeholder="한 줄에 한 명: 등번호, 이름, 포지션"></textarea><button class="btn btn-sm">명단 저장</button></form>`:''))
    +sec('라인업',keys.map((k,i)=>`<h3>${TEAMS[k]}</h3>`+table(['타순','포지션','이름'],(ls[i]?.list||[]).map((p,n)=>[n+1,esc(p.pos),esc(p.name)]))+(ls[i]?.bench?`<p>후보: ${esc(ls[i].bench)}</p>`:'')).join('')
      +(admin?`<form class="edit" id="lineup">${teamSel}${POS.slice(0,9).map((_,i)=>`<div>${i+1}번 <select name="pos${i}">${opts(POS)}</select> <input name="name${i}" placeholder="이름" maxlength="20" required></div>`).join('')}<input name="bench" placeholder="후보 선수" maxlength="200"><button class="btn btn-sm">라인업 저장</button></form>`:''));
  const r=onSubmit('#roster',f=>{
    const players=f.text.value.split('\n').filter(x=>x.trim()).map(x=>{const [no='',name='',pos='']=x.split(',').map(s=>s.trim());
      if(!name)throw new Error('"등번호, 이름, 포지션" 형식으로 입력하세요.');return {no,name,pos}});
    return fs.setDoc(ref('site','roster_'+f.team.value),{players})});
  const l=onSubmit('#lineup',f=>{
    const li=POS.slice(0,9).map((_,i)=>({pos:f['pos'+i].value,name:f['name'+i].value.trim()}));
    if(new Set(li.map(p=>p.pos)).size<9)throw new Error('포지션이 겹칩니다.');
    return fs.setDoc(ref('site','lineup_'+f.team.value),{list:li,bench:f.bench.value.trim()})});
  if(r){const fill=()=>r.text.value=(rs[keys.indexOf(r.team.value)]?.players||[]).map(p=>[p.no,p.name,p.pos].join(', ')).join('\n');r.team.onchange=fill;fill()}
  if(l){const fill=()=>{const d=ls[keys.indexOf(l.team.value)];POS.slice(0,9).forEach((p,i)=>{l['pos'+i].value=d?.list?.[i]?.pos||p;l['name'+i].value=d?.list?.[i]?.name||''});l.bench.value=d?.bench||''};l.team.onchange=fill;fill()}
}

// ---- 뉴스 ----
async function shrink(file){ // 이미지를 줄여 Firestore에 저장 (문서당 1MB 제한)
  const img=await createImageBitmap(file),s=Math.min(1,1000/Math.max(img.width,img.height)),c=document.createElement('canvas');
  c.width=img.width*s;c.height=img.height*s;c.getContext('2d').drawImage(img,0,0,c.width,c.height);
  const url=c.toDataURL('image/jpeg',.72);
  if(url.length>900000)throw new Error('이미지가 너무 큽니다.');
  return url;
}
const pic=n=>n.image?.startsWith('data:image/')?`<img src="${esc(n.image)}" alt="">`:'';
const meta=n=>`<p class="meta">${esc(n.cat||CATS[0])} | ${day(n.createdAt)}</p>`;
async function news(){
  const id=location.hash.slice(1);
  if(id){const n=await get('news',id);
    box.innerHTML=sec('뉴스',n?`<article class="news-view"><h2>${esc(n.title)}</h2>${meta(n)}${pic(n)}<div class="body">${esc(n.body)}</div><p><a class="btn btn-sm" href="#">목록</a> ${admin?btn('del-news',id,'삭제'):''}</p></article>`:'<p>삭제된 기사입니다. <a href="#">목록</a></p>');return}
  const all=await list('news',fs.orderBy('createdAt','desc'),fs.limit(30));
  const items=all.filter(n=>cat==='전체'||(n.cat||CATS[0])===cat);
  const editor=!admin?'':`<details class="news-write"><summary>새 기사 쓰기</summary><form class="news-form" id="nw2">
    <label>분류<select name="cat">${opts(CATS)}</select></label>
    <label>제목<input name="title" maxlength="80" required></label>
    <label>본문<textarea name="body" rows="10" maxlength="5000" required></textarea></label>
    <label>사진 (선택)<input name="file" type="file" accept="image/*"></label>
    <img class="news-preview" alt="선택한 사진 미리보기" hidden>
    <button class="btn">기사 올리기</button></form></details>`;
  const cards=items.map((n,i)=>`<a class="news-card${!i&&pic(n)?' lead':''}" href="#${esc(n.id)}">${pic(n)}<div><h3>${esc(n.title)}</h3>${meta(n)}</div></a>`).join('');
  box.innerHTML=sec('뉴스',editor+`<div class="news-bar">${['전체',...CATS].map(c=>`<button class="tab${c===cat?' active':''}" data-act="cat" data-id="${c}">${c}</button>`).join('')}</div>
    <div class="news-grid">${cards||'<p class="news-empty">아직 올라온 기사가 없습니다.</p>'}</div>`);
  const file=box.querySelector('#nw2 [name=file]');
  if(file)file.onchange=()=>{const img=box.querySelector('.news-preview'),x=file.files[0];img.hidden=!x;if(x)img.src=URL.createObjectURL(x)};
  onSubmit('#nw2',async f=>{const file=f.file.files[0];
    await fs.addDoc(fs.collection(db,'news'),{cat:f.cat.value,title:f.elements.title.value,body:f.body.value,image:file?await shrink(file):'',createdAt:fs.serverTimestamp()})});
}

async function draw(){
  try{await({admin:home,teams,news}[page]?.())}
  catch(e){console.error(e);box.innerHTML='<p class="notice">불러오지 못했습니다. 보안 규칙을 확인하세요.</p>'}
}
box.addEventListener('click',async e=>{
  const {act,id}=e.target.dataset;if(!act)return;
  try{
    if(act==='cat')cat=id;
    else if(act==='ban'||act==='ipban'){
      if(!confirm(`${act==='ban'?'이메일':'IP'} "${id}"을(를) 차단할까요?`))return;
      await fs.setDoc(ref(act==='ban'?'bans':'ipbans',id),{createdAt:fs.serverTimestamp()});
    }
    else{if(!confirm('진행할까요?'))return;
      await fs.deleteDoc(ref(act.slice(4),id));
      if(act==='del-news')history.replaceState(null,'',location.pathname)}
    await draw();
  }catch(err){alert(err.message)}
});
addEventListener('hashchange',draw);

try{localStorage.removeItem('il_email')}catch{}

if(ready)au.onAuthStateChanged(auth,async u=>{
  const ok=!!u&&u.emailVerified,email=u?.email?.toLowerCase();
  main=ok&&email===ADMIN;
  admin=main||(ok&&!!await get('admins',email).catch(()=>null));
  draw();
});else if(page==='news')view.style.display='';
if(ready&&page==='news')draw();
