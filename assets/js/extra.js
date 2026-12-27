// 일반 관리자 관리(홈) + 라인업(참가 구단). app.js 맨 위에 import './extra.js';
import {ready,fs,au,db,auth,ADMIN} from './firebase.js';

const page=document.body.dataset.page;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const TEAMS={sinryong:'신룡즈',geungyeol:'근결 야구단',songjeong:'송정중',hyoyang:'효양중'};
const POS=['투수','포수','1루수','2루수','3루수','유격수','좌익수','중견수','우익수','지명타자'];
const box=document.createElement('div');
document.querySelector('#view').after(box);
let main=false,admin=false;

const sec=(t,b)=>`<section class="section"><div class="section-head"><h2>${t}</h2></div>${b}</section>`;
const table=(head,rows)=>`<div class="table-wrap"><table class="data-table"><thead><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.join('')||`<tr><td colspan="${head.length}">아직 등록된 내용이 없습니다.</td></tr>`}</tbody></table></div>`;

async function lineups(){
  const data={};
  await Promise.all(Object.keys(TEAMS).map(async k=>data[k]=(await fs.getDoc(fs.doc(db,'site','lineup_'+k))).data()));
  const view=Object.entries(TEAMS).map(([k,n])=>{const d=data[k];
    return `<h3>${n}</h3>`+table(['타순','포지션','이름'],(d?.list||[]).map((p,i)=>`<tr><td>${i+1}</td><td>${esc(p.pos)}</td><td>${esc(p.name)}</td></tr>`))+(d?.bench?`<p>후보: ${esc(d.bench)}</p>`:'');}).join('');
  const form=!admin?'':`<form class="edit" id="lineup">
    <select name="team" aria-label="구단">${Object.entries(TEAMS).map(([k,n])=>`<option value="${k}">${n}</option>`).join('')}</select>
    ${Array.from({length:9},(_,i)=>`<div>${i+1}번 <select name="pos${i}" aria-label="${i+1}번 포지션">${POS.map((p,j)=>`<option${i===j?' selected':''}>${p}</option>`).join('')}</select> <input name="name${i}" placeholder="이름" aria-label="${i+1}번 이름" maxlength="20" required></div>`).join('')}
    <input name="bench" placeholder="후보 선수 (쉼표로 구분)" aria-label="후보 선수" maxlength="200">
    <button class="btn btn-sm">라인업 저장</button></form>`;
  box.innerHTML=sec('라인업',view+form);
  const f=box.querySelector('#lineup');if(!f)return;
  // 구단을 고르면 저장된 라인업을 불러옵니다.
  const fill=()=>{const d=data[f.team.value];
    for(let i=0;i<9;i++){f['pos'+i].value=d?.list?.[i]?.pos||POS[i];f['name'+i].value=d?.list?.[i]?.name||''}
    f.bench.value=d?.bench||''};
  f.team.onchange=fill;fill();
  f.onsubmit=async e=>{e.preventDefault();
    const list=Array.from({length:9},(_,i)=>({pos:f['pos'+i].value,name:f['name'+i].value.trim()}));
    if(new Set(list.map(p=>p.pos)).size<9)return alert('포지션이 겹칩니다.');
    try{await fs.setDoc(fs.doc(db,'site','lineup_'+f.team.value),{list,bench:f.bench.value.trim()});await draw()}
    catch(err){alert('저장하지 못했습니다. 권한을 확인하세요.')}};
}

async function admins(){
  if(!main){box.innerHTML='';return}
  const list=(await fs.getDocs(fs.collection(db,'admins'))).docs.map(d=>d.id);
  box.innerHTML=sec('일반 관리자',table(['이메일',''],list.map(m=>`<tr><td>${esc(m)}</td><td><button class="btn btn-ghost btn-sm" data-remove="${esc(m)}">해제</button></td></tr>`))
    +'<form class="edit" id="adm"><input name="email" type="email" placeholder="Google 이메일" aria-label="Google 이메일" required><button class="btn btn-sm">관리자 등록</button></form>');
  box.querySelector('#adm').onsubmit=async e=>{e.preventDefault();
    const email=e.target.email.value.trim().toLowerCase();
    try{await fs.setDoc(fs.doc(db,'admins',email),{createdAt:fs.serverTimestamp()});await draw()}
    catch(err){alert('등록하지 못했습니다. 권한을 확인하세요.')}};
  box.querySelectorAll('[data-remove]').forEach(b=>b.onclick=async()=>{
    if(!confirm('관리자를 해제할까요?'))return;
    try{await fs.deleteDoc(fs.doc(db,'admins',b.dataset.remove));await draw()}
    catch(err){alert('해제하지 못했습니다.')}});
}

async function draw(){
  try{if(page==='teams')await lineups();else if(page==='index')await admins()}
  catch(e){console.error(e);box.innerHTML='<p class="notice">불러오지 못했습니다. 보안 규칙을 확인하세요.</p>'}
}

if(ready)au.onAuthStateChanged(auth,async u=>{
  const ok=!!u&&u.emailVerified;
  main=ok&&u.email===ADMIN;
  admin=main||(ok&&await fs.getDoc(fs.doc(db,'admins',u.email)).then(s=>s.exists(),()=>false));
  draw();
});
