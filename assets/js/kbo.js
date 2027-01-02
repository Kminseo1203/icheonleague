// KBO 홈페이지 느낌의 공통 디자인. app.js에서 import './kbo.js';
// 되돌리려면 그 import 줄만 지우면 됩니다.
const page=document.body.dataset.page;
const GROUPS=[
  ['일정 · 기록',[['schedule','리그 일정'],['bracket','대진표'],['awards','시상']]],
  ['구단',[['teams','참가 구단']]],
  ['게시판',[['news','뉴스'],['community','커뮤니티'],['rules','규정 · 자료실']]]];
const group=GROUPS.find(g=>g[1].some(([k])=>k===page));

document.head.insertAdjacentHTML('beforeend',`<style>
body.kbo-on{background:#fff!important;color:#222}
body.kbo-on .table-wrap{border:0!important;border-top:1px solid #000!important;border-bottom:1px solid #ccc!important;border-radius:0!important;box-shadow:none!important}
body.kbo-on .data-table th{background:#f4f4f4!important;color:#222!important;border-bottom:1px solid #ccc}
body.kbo-on .data-table tbody tr{background:#fff}
body.kbo-on .data-table tbody tr:hover{background:#f7f9fc!important}
body.kbo-on .section-head{border:0;padding:0;margin-bottom:12px}
body.kbo-on .section-head h2{border:0;padding:0;color:#000;font-size:18px}
body.kbo-on .btn:not(.btn-ghost){background:#000!important;border-color:#000!important;border-radius:2px!important}
body.kbo-on .btn-ghost{border:1px solid #999;border-radius:2px;background:#fff;color:#222}
body.kbo-on .tab{border-radius:0!important;border-color:#bbb;color:#222;min-width:44px}
body.kbo-on .tab.active{background:#000!important;border-color:#000!important;color:#fff!important}
body.kbo-on .cards article,body.kbo-on .sch-card{border:0;border-top:2px solid #000;border-bottom:1px solid #ccc;border-radius:0;box-shadow:none}
.kbo{display:grid;grid-template-columns:150px minmax(0,1fr);gap:60px;max-width:1100px;margin:0 auto;padding:32px 24px}
.kbo aside h2{font-size:20px;margin:0 0 20px;padding-bottom:20px;border-bottom:4px solid #000;color:#000}
.kbo aside a{display:block;padding:8px 0;color:#777;text-decoration:none}.kbo aside a.on{color:#000;font-weight:700}
.kbo-path{text-align:right;color:#888;font-size:12px;margin:0}
.kbo h1{font-size:28px;color:#222;margin:0 0 16px;padding:0 12px 20px;border-bottom:6px solid #000}
.kbo-body>.container{max-width:none;padding:0}
.kbo .section{padding:18px 0}
@media(max-width:700px){.kbo{grid-template-columns:minmax(0,1fr);gap:16px;padding:20px 14px}.kbo aside{display:none}}
</style>`);
document.body.classList.add('kbo-on');

// 홈·심판·관리는 메뉴 없이 색만 바꾸고, 규정은 library.js가 이미 같은 모양입니다.
if(group&&page!=='rules'){
  const title=group[1].find(([k])=>k===page)[1];
  const wrap=document.createElement('div');wrap.className='kbo';
  wrap.innerHTML=`<aside><h2>${group[0]}</h2>${group[1].map(([k,l])=>`<a class="${k===page?'on':''}" href="${k}.html">${l}</a>`).join('')}</aside>
  <div><p class="kbo-path">⌂ &gt; ${group[0]} &gt; ${title}</p><h1>${title}</h1><div class="kbo-body"></div></div>`;
  const head=document.querySelector('#site-header'),foot=document.querySelector('#site-footer'),body=wrap.querySelector('.kbo-body');
  while(head.nextSibling&&head.nextSibling!==foot)body.append(head.nextSibling);
  head.after(wrap);
}

// ── 정리용 스타일: 일정은 한 줄 목록, 구단은 4칸, 라인업은 한 구단씩 ──
document.head.insertAdjacentHTML('beforeend',`<style>
body.kbo-on .sch{display:block;border-top:2px solid #000}
body.kbo-on .sch-card,body.kbo-on .sch-card.final{display:grid;grid-template-columns:150px minmax(0,1fr);border:0;border-bottom:1px solid #ccc;background:#fff}
body.kbo-on .sch-card h3,body.kbo-on .sch-card.final h3{display:flex;align-items:center;justify-content:center;background:#f7f7f7;color:#000;border:0;text-align:center;padding:10px;font-size:14px}
body.kbo-on .sch-card li{gap:20px;padding:11px 20px;min-height:32px}
body.kbo-on .sch-card time{flex:0 0 74px;display:flex;flex-direction:row-reverse;justify-content:flex-end;border:0;padding:0;font-size:14px;color:#222}
body.kbo-on .sch-card time b{font-size:14px;color:#222;margin-left:4px}
body.kbo-on .sch-card time b::after{content:'일'}
body.kbo-on .sch-card li div{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 14px}

body.kbo-on .cards{grid-template-columns:repeat(4,minmax(0,1fr));gap:0;border-top:2px solid #000;border-bottom:1px solid #ccc}
body.kbo-on .cards article{border:0!important;padding:24px 8px;transform:none;box-shadow:none}
body.kbo-on .cards article img{width:88px;height:88px;transform:none}

body.kbo-on .kbo-tabs{display:flex;margin-bottom:14px}
body.kbo-on .kbo-tabs .tab{flex:1;padding:10px 4px;margin-left:-1px}
body.kbo-on .data-table{min-width:0}
body.kbo-on .data-table :is(th,td){padding:10px 8px}

body.kbo-on .edit{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:14px 0}
body.kbo-on .edit :is(input,select){box-sizing:border-box;height:40px;border:1px solid #ccc;border-radius:2px;padding:0 10px;background:#fff}
body.kbo-on #lineup{display:grid;grid-template-columns:minmax(0,1fr);max-width:440px}
body.kbo-on #lineup>div{display:grid;grid-template-columns:40px 120px minmax(0,1fr);gap:8px;align-items:center}
body.kbo-on .kbo-tabbed form select[name=team]{display:none}

@media(max-width:700px){
body.kbo-on .sch-card,body.kbo-on .sch-card.final{grid-template-columns:minmax(0,1fr)}
body.kbo-on .cards{grid-template-columns:repeat(2,minmax(0,1fr))}}
</style>`);

// 구단별 표(팀 명단·라인업)는 탭으로 한 구단씩 보여 줍니다.
const NAMES=['신룡즈','이천 근결 야구단','송정 스카이즈','효양중'];
let team=NAMES[0];
function pick(){
  document.querySelectorAll('.section.kbo-tabbed').forEach(s=>{
    let show=true;
    for(const el of s.children){
      if(el.matches('.section-head,.kbo-tabs,.kbo-fold,form'))continue;
      if(el.tagName==='H3')show=el.textContent===team;
      el.hidden=!show||el.tagName==='H3';
    }
    s.querySelectorAll('.kbo-tabs button').forEach(b=>b.classList.toggle('active',b.textContent===team));
  });
  // 입력칸도 지금 보고 있는 구단을 따라가고, 저장된 내용을 다시 불러옵니다.
  document.querySelectorAll('.section.kbo-tabbed form select[name=team]').forEach(sel=>{
    sel.selectedIndex=NAMES.indexOf(team);sel.dispatchEvent(new Event('change'))});
}
function tabs(){
  let added=false;
  document.querySelectorAll('.section:not(.kbo-tabbed)').forEach(s=>{
    if([...s.children].filter(e=>e.tagName==='H3'&&NAMES.includes(e.textContent)).length<2)return;
    s.classList.add('kbo-tabbed');added=true;
    const bar=document.createElement('div');bar.className='kbo-tabs';
    for(const n of NAMES){const b=document.createElement('button');b.type='button';b.className='tab';b.textContent=n;b.onclick=()=>{team=n;pick()};bar.append(b)}
    s.querySelector('.section-head').after(bar);
  });
  if(added)pick();
}
if(page==='teams'){new MutationObserver(tabs).observe(document.body,{childList:true,subtree:true});tabs()}

// ── 명단은 줄 단위 입력, 라인업은 명단에서 이름 고르기 ──
// 저장은 extra.js가 하던 그대로(숨긴 칸에 "등번호, 이름, 포지션")입니다.
if(page==='teams'){
  document.head.insertAdjacentHTML('beforeend',`<style>
  body.kbo-on #roster,body.kbo-on #lineup{display:grid;grid-template-columns:minmax(0,1fr);gap:6px;max-width:440px}
  body.kbo-on #roster textarea{display:none}
  body.kbo-on .kbo-row{display:grid;grid-template-columns:64px minmax(0,1fr) 110px 36px;gap:6px}
  body.kbo-on .kbo-row input,body.kbo-on .kbo-row select{width:100%;min-width:0;height:36px}
  body.kbo-on .kbo-row button,body.kbo-on .kbo-add{border:1px solid #ccc;background:#fff;color:#222;cursor:pointer;height:36px}
  body.kbo-on #lineup :is(input,select){height:36px}
  </style>`);
  const POS=['투수','포수','1루수','2루수','3루수','유격수','좌익수','중견수','우익수','지명타자'];
  const read=t=>t.split('\n').filter(x=>x.trim()).map(x=>x.split(',').map(s=>s.trim()));
  function names(){ // 지금 구단 명단을 라인업 이름칸의 선택 목록으로
    const f=document.querySelector('#roster'),l=document.querySelector('#lineup');if(!f||!l)return;
    let list=document.querySelector('#kbo-names');
    if(!list){list=document.createElement('datalist');list.id='kbo-names';document.body.append(list)}
    list.replaceChildren(...read(f.elements.text.value).map(p=>new Option(p[1])));
    l.querySelectorAll('input[name^=name]').forEach(i=>i.setAttribute('list','kbo-names'));
  }
  function editor(f){
    const area=f.elements.text,box=document.createElement('div'),add=document.createElement('button');
    area.required=false;add.type='button';add.className='kbo-add';add.textContent='+ 선수 추가';
    box.style.cssText='display:grid;gap:6px';
    const sync=()=>{area.value=[...box.children].map(r=>[...r.querySelectorAll('input,select')].map(e=>e.value.replace(/,/g,' ').trim()))
      .filter(p=>p[1]).map(p=>p.join(', ')).join('\n');names()};
    const row=([no='',name='',pos='']=[])=>{
      const r=document.createElement('div');r.className='kbo-row';
      r.innerHTML='<input placeholder="번호" inputmode="numeric" maxlength="3" aria-label="등번호"><input placeholder="이름" maxlength="20" aria-label="이름"><select aria-label="포지션"></select><button type="button" aria-label="삭제">×</button>';
      const [n,m]=r.querySelectorAll('input'),s=r.querySelector('select');
      s.append(new Option('포지션',''),...[...new Set([...POS,pos].filter(Boolean))].map(p=>new Option(p)));
      n.value=no;m.value=name;s.value=pos;r.oninput=sync;
      r.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();if(!e.isComposing)box.appendChild(row()).querySelector('input').focus()}};
      r.querySelector('button').onclick=()=>{r.remove();if(!box.children.length)box.append(row());sync()};
      return r;
    };
    const load=()=>{const p=read(area.value);box.replaceChildren(...(p.length?p:[[]]).map(row));names()};
    add.onclick=()=>box.appendChild(row()).querySelector('input').focus();
    f.elements.team.addEventListener('change',load); // extra.js가 숨긴 칸을 채운 다음에 실행됩니다.
    area.before(box,add);load();
  }
  // 라인업에서 명단의 이름을 고르면 포지션도 맞추고, 겹치면 서로 바꿉니다.
  document.addEventListener('change',e=>{
    const m=e.target.name?.match(/^name(\d)$/),l=e.target.form;
    if(!m||l?.id!=='lineup')return;
    const p=read(document.querySelector('#roster')?.elements.text.value||'').find(p=>p[1]===e.target.value);
    if(!p||!POS.includes(p[2]))return;
    const mine=l.elements['pos'+m[1]],other=[...l.querySelectorAll('select[name^=pos]')].find(s=>s!==mine&&s.value===p[2]);
    if(other)other.value=mine.value;
    mine.value=p[2];
  });
  const scan=()=>{const f=document.querySelector('#roster:not([data-kbo])');if(f){f.dataset.kbo=1;editor(f);names()}};
  new MutationObserver(scan).observe(document.body,{childList:true,subtree:true});scan();
}

// 수정 화면은 버튼을 눌렀을 때만 엽니다.
if(page==='teams'){
  const fold=()=>document.querySelectorAll('#roster:not([data-fold]),#lineup:not([data-fold])').forEach(f=>{
    f.dataset.fold=1;
    const label=f.id==='roster'?'명단 수정':'라인업 수정';
    const b=document.createElement('button');
    b.type='button';b.className='btn btn-sm kbo-fold';b.textContent=label;b.style.marginTop='12px';
    f.style.display='none';
    // 화면 스타일보다 우선해야 하므로 style.display로 여닫습니다.
    b.onclick=()=>{const open=f.style.display==='none';f.style.display=open?'':'none';b.textContent=open?'닫기':label};
    f.before(b);
  });
  new MutationObserver(fold).observe(document.body,{childList:true,subtree:true});fold();
}
