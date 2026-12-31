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

.sch{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:18px;align-items:start}
.sch-card{background:#fff;border:1px solid #e2e6ef;border-radius:6px;overflow:hidden}
.sch-card h3{margin:0;padding:13px 18px;background:#0b1f4d;color:#fff;font-size:15px;border-bottom:3px solid #d71f35}
.sch-card ul{list-style:none;margin:0;padding:0}
.sch-card li{display:flex;align-items:center;gap:16px;padding:12px 18px;border-top:1px solid #eef0f5}
.sch-card li:first-child{border-top:0}
.sch-card time{flex:0 0 52px;text-align:center;font-size:12px;color:#6b7690;border-right:1px solid #e2e6ef;padding-right:14px}
.sch-card time b{display:block;font-size:24px;line-height:1.15;color:#0b1f4d;font-variant-numeric:tabular-nums}
.sch-card li strong{display:block;font-size:15px}
.sch-card li span{font-size:13px;color:#6b7690}
.sch-card em{color:#d71f35;font-weight:700;margin:0 3px}
.sch-card.final{border-color:#d71f35}
.sch-card.final h3{background:#d71f35}

.next{display:grid;grid-template-columns:1fr auto auto;align-items:center;gap:32px;background:#fff;border:1px solid #e2e6ef;border-top:4px solid #0b1f4d;border-radius:6px;padding:26px 32px;margin:32px 0 8px}
.next p{margin:0;font-size:13px;color:#6b7690;font-weight:500}
.next h2{margin:6px 0;font-size:clamp(22px,3.4vw,32px);color:#0b1f4d}
.next em{font-style:normal;color:#d71f35;font-size:.7em;margin:0 10px}
.next .dday{font-size:38px;font-weight:700;color:#d71f35;font-variant-numeric:tabular-nums}
.next a{padding:12px 18px;background:#0b1f4d;color:#fff;text-decoration:none;border-radius:4px;font-weight:700;font-size:14px}
.section-head{border-bottom:1px solid #dfe3ec;padding-bottom:10px;margin-bottom:16px}
.home-grid .data-table tbody tr:first-child td{font-weight:700}
.table-wrap{box-shadow:none!important;border:1px solid #e2e6ef}
@media(max-width:700px){.next{grid-template-columns:1fr;gap:14px;padding:22px}.next a{text-align:center}}
</style>`);
// 모든 페이지의 파비콘
document.querySelectorAll('link[rel~="icon"]').forEach(l=>l.remove());
document.head.insertAdjacentHTML('beforeend','<link rel="icon" type="image/png" href="assets/img/logo.png"><link rel="apple-touch-icon" href="assets/img/logo.png">');
