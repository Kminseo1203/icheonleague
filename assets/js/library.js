// 규정·자료실 (KBO 자료실 형식). PDF를 바꾸면 전자북 쪽 이미지와 pages 값도 함께 고칩니다.
export const BOOKS=[
 {id:'ops',cat:'운영',pages:6,desc:'참가 구단, 대회 방식, 경기 일정, 구장 사용 등 리그 운영에 필요한 사항 수록'},
 {id:'game',cat:'경기',pages:8,desc:'구장과 용구, 로스터, 이닝과 승패, 투구 제한, 안전 등 경기 진행에 필요한 사항 수록'},
 {id:'ump',cat:'심판',pages:4,desc:'심판과 기록원의 구성, 판정과 항의, 합의권 등 수록'},
 {id:'award',cat:'시상',pages:4,desc:'슈퍼 글러브, 인피니티 어워드, MVP의 자격과 선정 방법 수록'}];
let tab='간행물';
const title=b=>`2027 이천 리그 ${b.cat} 규정`;
const item=b=>`<li><img data-cover="${b.id}" ${covers[b.id]?`src="${covers[b.id]}"`:''} alt="${title(b)} 표지"><div class="lib-info"><h3><a href="ebook.html?book=${b.id}">${title(b)}</a></h3><p>${b.desc}</p>
<div class="lib-btns"><a href="assets/rules/${b.id}.pdf" download="${title(b)}.pdf">PDF 다운 ▸</a><a href="ebook.html?book=${b.id}">E-BOOK &gt;</a></div></div></li>`;
const list=a=>`<ul class="lib-list">${a.map(item).join('')}</ul>`;
function inner(){
  const body=tab==='간행물'?`<p class="lib-note">분류별 최신 간행물만 표출됩니다.</p>${list(BOOKS)}`
   :tab==='분류별'?BOOKS.map(b=>`<h4>${b.cat}</h4>${list([b])}`).join('')
   :`<h4>2027</h4>${list(BOOKS)}`;
  return `<aside><h2>게시판</h2><a href="news.html">뉴스</a><a href="community.html">커뮤니티</a><a class="on" href="rules.html">규정 · 자료실</a></aside>
  <div><p class="lib-path">⌂ &gt; 게시판 &gt; 규정 · 자료실</p><h1>규정 · 자료실</h1>
  <div class="lib-tabs">${['간행물','분류별','연도별'].map(t=>`<button data-lib="${t}" class="${t===tab?'on':''}">${t}</button>`).join('')}</div>${body}</div>`;
}
const CSS=`.lib{display:grid;grid-template-columns:150px minmax(0,1fr);gap:60px;background:#fff;color:#222;padding:32px 24px;margin:24px auto;max-width:1100px}
.lib aside h2{font-size:20px;margin:0 0 20px;padding-bottom:20px;border-bottom:4px solid #000;color:#222}
.lib aside a{display:block;padding:8px 0;color:#777;text-decoration:none}.lib aside a.on{color:#000;font-weight:700}
.lib-path{text-align:right;color:#888;font-size:12px;margin:0}
.lib h1{font-size:28px;margin:0 0 40px;padding:0 12px 20px;border-bottom:6px solid #000;color:#222}
.lib-tabs{display:flex;justify-content:center}.lib-tabs button{width:126px;height:40px;border:1px solid #bbb;background:#fff;color:#222;font:700 16px inherit;font-family:inherit;cursor:pointer}
.lib-tabs button.on{background:#000;border-color:#000;color:#fff}
.lib-note{text-align:center;font-weight:700;margin:22px 0}.lib h4{margin:28px 0 8px;font-size:17px}
.lib-list{list-style:none;margin:0;padding:0}.lib .lib-list li{display:flex;gap:30px;padding:20px 0;border-top:1px solid #222}
.lib-list img{width:144px;height:204px;object-fit:cover;flex:none}.lib-info{display:flex;flex-direction:column;flex:1;min-width:0}
.lib-info h3{margin:0 0 14px;font-size:16px}.lib-info h3 a{color:#2a6bc4;text-decoration:none}.lib-info p{font-size:13px;line-height:1.7;margin:0;word-break:keep-all}
.lib-btns{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:4px;margin-top:auto;padding-top:12px}.lib-btns a{border:1px solid #999;border-radius:2px;padding:6px 14px;color:#222;font-size:13px;text-decoration:none}
@media(max-width:700px){.lib{grid-template-columns:1fr;gap:16px;padding:20px 14px}.lib aside{display:none}.lib .lib-list li{gap:14px}.lib-list img{width:90px;height:127px}}`;
export function rulesView(){
  if(!document.getElementById('lib-css'))document.head.insertAdjacentHTML('beforeend',`<style id="lib-css">${CSS}</style>`);
  return `<div class="lib">${inner()}</div>`;
}
document.addEventListener('click',e=>{const t=e.target.closest('[data-lib]');if(t){tab=t.dataset.lib;document.querySelector('.lib').innerHTML=inner()}});

// 표지는 PDF 첫 쪽을 읽어 그립니다. (한 번 그린 표지는 다시 씁니다)
const PDFJS='https://cdn.jsdelivr.net/npm/pdfjs-dist@4.7.76/build/';
const covers={},jobs={};
async function cover(id){
  const pdfjs=await import(PDFJS+'pdf.min.mjs');
  pdfjs.GlobalWorkerOptions.workerSrc=PDFJS+'pdf.worker.min.mjs';
  const pdf=await pdfjs.getDocument(`assets/rules/${id}.pdf`).promise;
  const page=await pdf.getPage(1),v=page.getViewport({scale:320/page.getViewport({scale:1}).width});
  const c=document.createElement('canvas');c.width=v.width;c.height=v.height;
  await page.render({canvasContext:c.getContext('2d'),viewport:v}).promise;
  return covers[id]=c.toDataURL('image/jpeg',.85);
}
function paint(){
  document.querySelectorAll('img[data-cover]:not([src])').forEach(async img=>{
    const id=img.dataset.cover;
    try{img.src=await(jobs[id]??=cover(id))}catch(e){console.error(e);delete jobs[id]}
  });
}
new MutationObserver(paint).observe(document.documentElement,{childList:true,subtree:true});
