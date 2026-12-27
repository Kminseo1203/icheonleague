// 이천 리그 애니메이션. app.js 맨 위에 import './animations.js'; 를 넣으면 적용됩니다.
const view=document.querySelector('#view');
if(view&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
const style=document.createElement('style');
style.textContent=`
.rv{opacity:0;translate:0 24px}
.rv.in{opacity:1;translate:0 0;transition:opacity .5s ease,translate .5s cubic-bezier(.2,.8,.2,1)}
.in .data-table tbody tr,.in .board li{animation:slide-in .4s ease backwards;animation-delay:calc(var(--i)*45ms)}
.in .cards article{animation:card-in .5s cubic-bezier(.2,.8,.2,1) backwards;animation-delay:calc(var(--i)*90ms)}
@keyframes slide-in{from{opacity:0;transform:translateX(-18px)}}
@keyframes card-in{from{opacity:0;transform:translateY(30px) scale(.94)}}
.cards article{transition:transform .25s ease,box-shadow .25s ease}
.cards article:hover{transform:translateY(-6px);box-shadow:0 12px 24px rgba(0,0,0,.15)}
.cards article img{transition:transform .35s ease}
.cards article:hover img{transform:rotate(-6deg) scale(1.08)}
.data-table tbody tr,.board li:not(.head){transition:background-color .2s}
.data-table tbody tr:hover,.board li:not(.head):hover{background-color:rgba(127,127,127,.1)}
.btn,.tab{transition:transform .15s ease,filter .15s ease}
.btn:hover,.tab:hover{transform:translateY(-2px);filter:brightness(1.08)}
.btn:active,.tab:active{transform:scale(.95)}
.nav-link{position:relative}
.nav-link::after{content:"";position:absolute;left:0;right:0;bottom:0;height:2px;background:currentColor;transform:scaleX(0);transition:transform .25s ease}
.nav-link:hover::after,.nav-link.active::after{transform:scaleX(1)}
.brand img{transition:transform .6s ease}
.brand:hover img{transform:rotate(360deg)}
.welcome{animation:fade-in .3s ease}
.welcome>div{animation:pop .5s cubic-bezier(.3,1.5,.5,1)}
.welcome img{animation:bounce .9s ease infinite alternate}
@keyframes fade-in{from{opacity:0}}
@keyframes pop{from{opacity:0;transform:scale(.7)}}
@keyframes bounce{to{transform:translateY(-10px)}}
`;
document.head.append(style);

// 화면에 보이는 구역부터 차례로 나타나게 합니다.
const io=new IntersectionObserver(list=>list.forEach(e=>{
  if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}
}));
const reveal=()=>view.querySelectorAll('.section:not(.rv)').forEach(s=>{
  s.querySelectorAll('tbody tr,.board li,.cards article').forEach((el,i)=>el.style.setProperty('--i',Math.min(i,12)));
  s.classList.add('rv');io.observe(s);
});
new MutationObserver(reveal).observe(view,{childList:true,subtree:true});
reveal();
}
