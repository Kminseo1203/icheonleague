// 프로리그 스타일 테마. app.js에서 import './theme.js';
document.head.insertAdjacentHTML('beforeend',`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+KR:wght@400;500;700&display=swap"><style>
body{font-family:'IBM Plex Sans KR',system-ui,sans-serif!important;background:#f1f3f7!important;color:#111a2e}
.topbar{background:#06132f!important;color:#cdd6ea}
.topbar a,.topbar button{color:#cdd6ea!important}
.site-header{background:#0b1f4d!important;border-bottom:4px solid #d71f35!important}
.site-header .brand img{width:44px;height:44px;object-fit:contain;box-sizing:border-box;background:#fff;border-radius:8px;padding:3px}
.brand-text strong,.brand-text small{color:#fff!important}
.brand-text strong{font-style:italic;font-weight:700}
.site-nav{display:flex;gap:2px;overflow-x:auto}
.site-nav .nav-link{color:#c3cde6!important;background:transparent!important;border-radius:0!important;font-weight:700;white-space:nowrap;padding:12px 14px}
.site-nav .nav-link:hover,.site-nav .nav-link.active{color:#fff!important;background:#d71f35!important}
.section-head h2{font-size:22px;font-weight:700;border-left:6px solid #d71f35;padding-left:12px;line-height:1.2}
.table-wrap{border-radius:4px!important;border-top:3px solid #0b1f4d!important;background:#fff;overflow-x:auto}
.data-table th{background:#0b1f4d!important;color:#fff!important;font-weight:700;font-size:13px}
.data-table tbody tr:nth-child(even){background:#f6f8fc}
.data-table td{font-variant-numeric:tabular-nums}
.data-table tbody tr:hover{background:#fdecef!important}
.btn:not(.btn-ghost){background:#0b1f4d!important;border-color:#0b1f4d!important;color:#fff!important;border-radius:4px!important}
.tab{border-radius:4px!important;font-weight:700}
.tab.active{background:#d71f35!important;border-color:#d71f35!important;color:#fff!important}
.cards article{background:#fff;border-radius:4px!important;border-top:5px solid #d71f35!important}
.news-card,.news-empty,.news-view,.news-form{border-radius:4px!important}
.site-footer{background:#06132f!important;color:#9fabc9}
.hero{background:linear-gradient(115deg,#0b1f4d 0 68%,#d71f35 68% 71%,#fff 71% 72%,#d71f35 72%);color:#fff;padding:40px 32px;border-radius:4px;margin:24px 0}
.hero p{margin:0;font-weight:500;color:#c3cde6}
.hero strong{display:block;font-size:clamp(28px,5vw,48px);font-style:italic;line-height:1.15;margin:4px 0 12px}
@media(max-width:600px){.hero{padding:28px 20px;background:#0b1f4d;border-bottom:6px solid #d71f35}}
</style>`);
