// app.js 맨 위에 import './extra.js';  (관리 페이지: 관리자·가입·밴 / 구단: 명단·라인업 / 뉴스)
import {ready,fs,au,db,auth,ADMIN} from './firebase.js';

const page=document.body.dataset.page, view=document.querySelector('#view');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const TEAMS={sinryong:'신룡즈',geungyeol:'근결 야구단',songjeong:'송정중',hyoyang:'효양중'};
const POS=['투수','포수','1루수','2루수','3루수','유격수','좌익수','중견수','우익수','지명타자'];
const CATS=['리그 소식','경기 결과','인터뷰','공지'];
const box=document.createElement('div');box.className=view.className;view.after(box);
if(page==='news')view.style.display='none';
let user=null,main=false,admin=false,myIp='',cat='전체';

const style=document.createElement('style');
style.textContent=`
body>#blocked{position:fixed;inset:0;z-index:99999;display:grid;place-items:center;background:#111;color:#fff;text-align:center;padding:24px}
body.banned>*:not(#blocked){display:none!important}
.news-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:20px}
.news-card{color:inherit;text-decoration:none;display:block}
.news-card.lead{grid-column:1/-1}
.news-card img{width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:8px}
.news-card.lead img{max-height:420px}
.news-view{max-width:760px;margin:auto}
.news-view img{max-width:100%}
.news-view .body{white-space:pre-wrap;line-height:1.8}
.edit textarea{width:100%}`;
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
  const [ads,mem,bans,ips]=await Promise.all(['admins','members','bans','ipbans'].map(c=>list(c)));
  box.innerHTML=sec('일반 관리자',table(['이메일',''],ads.map(a=>[esc(a.id),btn('del-admins',a.id,'해제')]))
      +'<form class="edit" id="adm"><input name="email" type="email" placeholder="Google 이메일" required><button class="btn btn-sm">관리자 등록</button></form>')
    +sec(`가입 현황 (${mem.length}명)`,table(['이름','이메일','가입일','최근 접속','IP',''],mem.map(m=>[esc(m.name),esc(m.id),day(m.joinedAt),day(m.lastAt),esc(m.ip||'-'),
      m.id===ADMIN?'':btn('ban',m.id,'이메일 밴')+(m.ip?btn('ipban',m.ip,'IP 밴'):'')])))
    +sec('차단 목록',table(['구분','대상',''],[...bans.map(b=>['이메일',esc(b.id),btn('del-bans',b.id,'밴 해제')]),...ips.map(b=>['IP',esc(b.id),btn('del-ipbans',b.id,'밴 해제')])])
      +'<form class="edit" id="banf"><input name="target" placeholder="차단할 이메일 또는 IP" required><button class="btn btn-sm">차단</button></form>');
  onSubmit('#adm',f=>fs.setDoc(ref('admins',f.email.value.trim().toLowerCase()),{createdAt:fs.serverTimestamp()}));
  onSubmit('#banf',f=>{const t=f.elements.target.value.trim().toLowerCase();return ban(t.includes('@')?'bans':'ipbans',t)});
}
function ban(c,id){
  if(id===ADMIN||(c==='ipbans'&&id===myIp))throw new Error('본인(최고 관리자)은 차단할 수 없습니다.');
  return fs.setDoc(ref(c,id),{createdAt:fs.serverTimestamp()});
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
  box.innerHTML=sec('뉴스',`<p>${['전체',...CATS].map(c=>`<button class="tab${c===cat?' active':''}" data-act="cat" data-id="${c}">${c}</button>`).join(' ')}</p>
    <div class="news-grid">${items.map((n,i)=>`<a class="news-card${i?'':' lead'}" href="#${esc(n.id)}">${pic(n)}<h3>${esc(n.title)}</h3>${meta(n)}</a>`).join('')||'<p>아직 기사가 없습니다.</p>'}</div>`
    +(admin?`<form class="edit" id="nw2"><select name="cat">${opts(CATS)}</select><input name="title" placeholder="제목" maxlength="80" required><textarea name="body" rows="8" placeholder="본문" maxlength="5000" required></textarea><input name="file" type="file" accept="image/*" aria-label="이미지"><button class="btn btn-sm">기사 올리기</button></form>`:''));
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
    else{if(!confirm('진행할까요?'))return;
      if(act==='ban')await ban('bans',id);
      else if(act==='ipban')await ban('ipbans',id);
      else await fs.deleteDoc(ref(act.slice(4),id));
      if(act==='del-news')history.replaceState(null,'',location.pathname)}
    await draw();
  }catch(err){alert(err.message)}
});
addEventListener('hashchange',draw);

function block(){
  if(document.querySelector('#blocked'))return;
  const d=document.createElement('div');d.id='blocked';
  d.innerHTML='<h2>해당 사이트에 대한 접근 권한이 없습니다.</h2>';
  document.body.append(d);document.body.classList.add('banned');
}
const read=()=>{try{return localStorage.getItem('il_email')}catch{return null}};

if(ready)au.onAuthStateChanged(auth,async u=>{
  user=u;const ok=!!u&&u.emailVerified,email=u?.email?.toLowerCase();
  main=ok&&email===ADMIN;
  myIp||=await fetch('https://api.ipify.org?format=json').then(r=>r.json()).then(j=>j.ip,()=>'');
  if(!main){
    const last=email||read();
    const hit=await Promise.all([last&&get('bans',last),myIp&&get('ipbans',myIp)]).catch(()=>[]);
    if(email)try{localStorage.setItem('il_email',email)}catch{}
    if(hit.some(Boolean))return block();
  }
  if(ok)try{const old=await get('members',email);
    await fs.setDoc(ref('members',email),{name:(u.displayName||'회원').slice(0,30),ip:myIp,joinedAt:old?.joinedAt||fs.serverTimestamp(),lastAt:fs.serverTimestamp()});
  }catch(e){console.error(e)}
  admin=main||(ok&&!!await get('admins',email).catch(()=>null));
  draw();
});else if(page==='news')view.style.display='';
if(ready&&page==='news')draw();
