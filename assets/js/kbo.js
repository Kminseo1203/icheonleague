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
