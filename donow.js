/* =====================================================================
   Ms. Mack's Daily Do Now
   One game a school day (from Ms. Mack's unit calendar, content in content/donow.js, sealed inside content.js).
   10 games rotate, so a student never plays the same game twice in two weeks.
   Points: 10 per first-try answer, 5 per second try, +20 for finishing, +0-20 game bonus,
   +10 on time (before the next Do Now drops), +2 per on-time streak day (max +10).
   Make-ups (late) earn half points. Replays are practice only.
   Days marked `arch` were taught before the game launched: they are extra catch-up games, so they never count as missed or break a streak.
   Prizes: when a Do Now closes, the top 10 on-time scores in EACH class win that day's skin (`skin` on the day),
   and the top 10 of all classes combined win the sparkling Econ Star skin. The Google Sheet script decides who won.
   Uses the site's helpers (h, esc, G, saveG, gainXP, noteAnswer, award, SFX, cheer, line, graph, table, ...).
   ===================================================================== */
(function(){
'use strict';
const css=`
.dn-hero{position:relative; overflow:hidden; border-radius:18px; padding:20px 22px; color:#fff; background:linear-gradient(125deg,#14213d 0%,#3f7fd6 60%,#6a48c2 100%); box-shadow:0 10px 30px rgba(20,33,61,.25)}
.dn-hero .kick{display:inline-flex; gap:6px; align-items:center; background:#f2b705; color:#14213d; font-weight:800; font-size:13px; letter-spacing:.05em; text-transform:uppercase; padding:3px 10px; border-radius:999px}
.dn-hero h2{font-size:30px; margin:10px 0 4px}
.dn-hero .gi{position:absolute; right:16px; top:8px; font-size:92px; opacity:.9; filter:drop-shadow(0 6px 10px rgba(0,0,0,.25)); animation:dnbob 3s ease-in-out infinite}
.dn-hero p{margin:4px 0; max-width:640px; opacity:.95}
.dn-hero .row{margin-top:12px}
.dn-hero .btn.gold{font-size:19px; padding:12px 26px}
.dn-hero .btn.ghost{color:#fff; border-color:rgba(255,255,255,.5)}
.dn-hero .done{display:inline-flex; gap:8px; align-items:center; background:rgba(255,255,255,.16); border-radius:999px; padding:8px 14px; font-weight:700}
@keyframes dnbob{50%{transform:translateY(-8px) rotate(-4deg)}}
.dn-banner{display:flex; gap:14px; align-items:center; text-decoration:none; color:#fff; border-radius:16px; padding:14px 18px; margin-bottom:14px; background:linear-gradient(125deg,#14213d,#3f7fd6 65%,#6a48c2); box-shadow:0 8px 24px rgba(20,33,61,.22)}
.dn-banner .ic{font-size:44px} .dn-banner b{font-family:var(--display); font-size:21px; display:block} .dn-banner .go{margin-left:auto; background:#f2b705; color:#14213d; font-weight:800; border-radius:999px; padding:9px 18px; white-space:nowrap}
.dn-stats{display:grid; grid-template-columns:repeat(auto-fit,minmax(150px,1fr)); gap:10px; margin-top:14px}
.dn-stat{background:var(--surface); border:1.5px solid var(--line); border-radius:14px; padding:12px 14px}
.dn-stat .n{font-family:var(--display); font-size:28px; font-weight:800} .dn-stat .l{font-size:13px; color:var(--muted)}
.dn-cols{display:grid; grid-template-columns:repeat(auto-fit,minmax(320px,1fr)); gap:14px; margin-top:14px}
.dn-days{display:grid; grid-template-columns:repeat(auto-fill,minmax(180px,1fr)); gap:10px; margin-top:10px}
.dn-day{display:flex; flex-direction:column; gap:2px; text-decoration:none; background:var(--surface); border:1.5px solid var(--line); border-radius:14px; padding:12px; position:relative}
.dn-day .e{font-size:28px} .dn-day b{font-family:var(--display)} .dn-day .st{margin-top:6px; font-size:13px; font-weight:700}
.dn-day.done{border-color:var(--good)} .dn-day.done .st{color:var(--good)}
.dn-day.miss{border-color:var(--half)} .dn-day.miss .st{color:var(--half)}
.dn-day.today{border:2.5px solid #f2b705; box-shadow:0 0 0 4px var(--accent-soft)}
.dn-day.lock{opacity:.55} .dn-day.lock .e{filter:grayscale(1)}
.dn-games{display:grid; grid-template-columns:repeat(auto-fill,minmax(150px,1fr)); gap:8px; margin-top:10px}
.dn-game{display:flex; gap:8px; align-items:center; background:var(--surface-2); border-radius:12px; padding:8px 10px; font-size:14px} .dn-game .e{font-size:24px}
.dn-game.on{background:var(--good-soft)}
.dn-lb{width:100%; border-collapse:collapse} .dn-lb td,.dn-lb th{padding:6px 8px; border-bottom:1px solid var(--line); text-align:left} .dn-lb td.n{text-align:right; font-family:var(--mono); font-weight:700}
.dn-lb tr.mine td{background:var(--accent-soft)}
.dn-team{display:grid; grid-template-columns:80px 1fr 70px; gap:8px; align-items:center; margin:6px 0}
.dn-team .bar{height:18px; border-radius:999px; background:var(--surface-2); overflow:hidden} .dn-team .bar i{display:block; height:100%; background:linear-gradient(90deg,#f2b705,#ff7ac8)}
.dn-team.mine b{color:var(--micro)}
.dn-badges{display:grid; grid-template-columns:repeat(auto-fill,minmax(64px,1fr)); gap:8px; margin-top:8px}
.dn-bdg{display:flex; flex-direction:column; align-items:center; text-align:center; font-size:11px; line-height:1.2; padding:6px 2px; border-radius:10px; background:var(--surface-2)} .dn-bdg .e{font-size:26px} .dn-bdg:not(.on){opacity:.45} .dn-bdg:not(.on) .e{filter:grayscale(1)}
.dn-play{display:grid; grid-template-columns:minmax(280px,420px) 1fr; gap:16px; margin-top:12px; align-items:start}
@media (max-width:820px){ .dn-play{grid-template-columns:1fr} .dn-scene{position:static !important} }
.dn-scene{position:sticky; top:10px; border-radius:16px; overflow:hidden; border:2px solid var(--line); background:var(--surface); min-height:300px}
.dn-scene .hud{display:flex; gap:8px; justify-content:space-between; align-items:center; padding:8px 12px; background:#14213d; color:#fff; font-weight:700}
.dn-scene .hud .big{font-family:var(--display); font-size:22px; color:#f2b705}
.dn-q{background:var(--surface); border:1.5px solid var(--line); border-radius:16px; padding:16px; display:flex; flex-direction:column; gap:12px}
.dn-q svg.graph{max-width:440px}
.dn-zone svg.graph polygon.ar{cursor:pointer; fill-opacity:.12; stroke:var(--muted); stroke-width:1; stroke-dasharray:3 3}
.dn-zone svg.graph polygon.ar:hover{fill-opacity:.3}
.dn-zone svg.graph polygon.ar.chosen{fill:var(--micro) !important; fill-opacity:.45}
.dn-zone svg.graph polygon.ar.ok{fill:var(--good) !important; fill-opacity:.5}
.dn-zone svg.graph polygon.ar.no{fill:var(--bad) !important; fill-opacity:.4}
.dn-zone svg.graph text.al{pointer-events:none}
.dn-letters{display:flex; gap:8px; flex-wrap:wrap} .dn-letters .opt{min-width:84px; justify-content:center}
table.dn-mtx{border-collapse:separate; border-spacing:6px; font-size:15px} table.dn-mtx th{font-weight:700; padding:4px 8px; text-align:center}
table.dn-mtx th.rw{text-align:right}
.dn-cell{width:100%; min-width:110px; padding:14px 10px; border-radius:12px; border:2px solid var(--line); background:var(--surface-2); font-family:var(--mono); font-size:17px; font-weight:700; cursor:pointer}
.dn-cell:hover:not(:disabled){border-color:var(--ink)} .dn-cell.chosen{border-color:var(--micro); background:var(--micro-soft)} .dn-cell.ok{border-color:var(--good); background:var(--good-soft)} .dn-cell.no{border-color:var(--bad); background:var(--bad-soft); text-decoration:line-through}
.dn-tiles{display:grid; grid-template-columns:repeat(4,1fr); gap:8px}
@media (max-width:560px){ .dn-tiles{grid-template-columns:repeat(2,1fr)} }
.dn-tile{min-height:76px; padding:8px; border-radius:12px; border:2px solid var(--line); background:var(--surface); font-size:14px; font-weight:700; cursor:pointer; transition:transform .15s}
.dn-tile.term{background:var(--micro-soft)} .dn-tile.sel{border-color:#f2b705; box-shadow:0 0 0 3px var(--accent-soft); transform:scale(1.03)}
.dn-tile.gone{visibility:hidden} .dn-tile.bad{animation:dnshake .35s; border-color:var(--bad)}
@keyframes dnshake{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}
.dn-pop{position:absolute; left:50%; top:45%; transform:translate(-50%,-50%); font-family:var(--display); font-weight:800; font-size:26px; color:#f2b705; text-shadow:0 2px 0 #14213d,0 0 12px rgba(0,0,0,.4); pointer-events:none; animation:dnpop 1.6s ease-out forwards; white-space:nowrap; z-index:5}
.dn-pop.bad{color:#ff7084}
@keyframes dnpop{0%{opacity:0; transform:translate(-50%,-20%) scale(.6)}15%{opacity:1; transform:translate(-50%,-50%) scale(1.15)}100%{opacity:0; transform:translate(-50%,-160%) scale(1)}}
.dn-choices{display:grid; grid-template-columns:repeat(auto-fit,minmax(150px,1fr)); gap:10px}
.dn-choice{display:flex; flex-direction:column; align-items:center; gap:4px; padding:14px 10px; border-radius:14px; border:2px solid var(--line); background:var(--surface-2); cursor:pointer; font-weight:700; text-align:center}
.dn-choice .e{font-size:40px} .dn-choice:hover:not(:disabled){border-color:#f2b705; transform:translateY(-2px)} .dn-choice:disabled{cursor:default}
.dn-choice.picked{border-color:#f2b705; background:var(--accent-soft)} .dn-choice.flip{opacity:.6}
.dn-intro{display:flex; gap:16px; align-items:center} .dn-intro .e{font-size:72px}
.dn-res{text-align:center} .dn-res .pts{font-family:var(--display); font-size:64px; font-weight:800; color:var(--micro); line-height:1}
.dn-break{margin:12px auto; border-collapse:collapse; min-width:280px} .dn-break td{padding:5px 10px; border-bottom:1px solid var(--line); text-align:left} .dn-break td:last-child{text-align:right; font-family:var(--mono); font-weight:700}
.dn-focus{display:flex; justify-content:space-between; gap:8px; padding:6px 12px; background:var(--accent-soft); color:var(--accent-ink); font-size:13px; font-weight:700} .dn-focus.bad{background:var(--bad-soft); color:var(--bad)}
.dn-rv{display:inline-block; background:var(--accent-soft); color:var(--accent-ink); font-size:13px; font-weight:700; border-radius:999px; padding:2px 10px; align-self:flex-start}
/* avatars and skins */
.av{--s:44px; position:relative; display:inline-block; width:var(--s); height:var(--s); flex:none; vertical-align:middle}
.av .face{position:absolute; inset:0; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:calc(var(--s)*.56); line-height:1; border:calc(var(--s)*.07) solid #9fb0c7; background:#eef3fa}
.av .ex{position:absolute; right:calc(var(--s)*-.1); top:calc(var(--s)*-.14); font-size:calc(var(--s)*.4); line-height:1; filter:drop-shadow(0 1px 1px rgba(0,0,0,.35))}
.av.star .face{border-color:transparent; background:radial-gradient(circle at 35% 30%,#fffbe6,#ffd84d 55%,#e09a00) padding-box, conic-gradient(#fff3b0,#f2b705,#ff7ac8,#8fd3ff,#fff3b0) border-box; box-shadow:0 0 calc(var(--s)*.28) rgba(242,183,5,.85); animation:avglow 2.4s ease-in-out infinite}
.av .sp{position:absolute; width:calc(var(--s)*.26); height:calc(var(--s)*.26); background:#fff; clip-path:polygon(50% 0,60% 40%,100% 50%,60% 60%,50% 100%,40% 60%,0 50%,40% 40%); animation:avtw 1.8s ease-in-out infinite; filter:drop-shadow(0 0 2px #f2b705)}
.av .sp:nth-of-type(2){left:-6%; top:8%} .av .sp:nth-of-type(3){right:-8%; bottom:12%; animation-delay:.6s} .av .sp:nth-of-type(4){left:12%; bottom:-8%; animation-delay:1.1s} .av .sp:nth-of-type(5){right:14%; top:-10%; animation-delay:.3s}
@keyframes avtw{0%,100%{transform:scale(.2) rotate(0); opacity:.2}50%{transform:scale(1.15) rotate(45deg); opacity:1}}
@keyframes avglow{50%{box-shadow:0 0 calc(var(--s)*.5) rgba(255,122,200,.8)}}
@media (prefers-reduced-motion:reduce){ .av .sp,.av.star .face{animation:none} }
.av-grid{display:grid; grid-template-columns:repeat(auto-fill,minmax(92px,1fr)); gap:8px; margin-top:8px}
.av-pick{display:flex; flex-direction:column; align-items:center; gap:8px; padding:12px 6px 8px; font-size:13px; line-height:1.2; font-weight:700; text-align:center; color:inherit; border:2px solid var(--line); border-radius:14px; background:var(--surface-2); cursor:pointer}
.av-pick.on{border-color:#f2b705; background:var(--accent-soft)} .av-pick:disabled{cursor:default; opacity:.6} .av-pick:disabled .av{filter:grayscale(.7)}
.dn-me{display:flex; gap:16px; align-items:center; flex-wrap:wrap; margin-top:14px} .dn-me .tx{flex:1; min-width:220px}
.dn-win{margin-top:12px; border:2.5px solid #f2b705; display:flex; gap:16px; align-items:center; flex-wrap:wrap}
.dn-lb td .av{margin-right:8px} .dn-lb tr.cut td{border-bottom:2.5px dashed #f2b705}
.dn-unit{margin-top:10px} .dn-unit summary{cursor:pointer; font-weight:700; padding:8px 0}
.dn-timer{height:8px; background:rgba(255,255,255,.15)} .dn-timer i{display:block; height:100%; background:#f2b705; width:100%}
/* scenes */
.sc-cafe{position:relative; height:300px; background:linear-gradient(#bfe3ff,#e8f5ff 55%,#c8a27a 55%,#b08660)}
.sc-cafe .awn{position:absolute; left:6%; right:6%; top:26px; height:34px; background:repeating-linear-gradient(90deg,#c8364a 0 28px,#fff 28px 56px); border-radius:8px 8px 18px 18px; box-shadow:0 4px 0 rgba(0,0,0,.1)}
.sc-cafe .sign{position:absolute; left:50%; top:4px; transform:translateX(-50%); background:#14213d; color:#f2b705; font-family:var(--display); font-weight:800; padding:2px 14px; border-radius:8px; font-size:15px; white-space:nowrap}
.sc-cafe .win{position:absolute; left:9%; right:9%; top:66px; height:108px; background:rgba(255,255,255,.65); border:6px solid #6b4a2b; border-radius:6px; display:grid; grid-template-columns:repeat(3,1fr); align-items:center; justify-items:center; font-size:38px}
.sc-cafe .win span.no{opacity:.15; filter:grayscale(1)}
.sc-cafe .crowd{position:absolute; left:0; right:0; bottom:58px; text-align:center; font-size:28px; letter-spacing:2px}
.sc-cafe .stars{position:absolute; left:0; right:0; bottom:16px; text-align:center; font-size:26px}
.sc-tower{position:relative; height:320px; background:linear-gradient(#1b2a4a,#3f7fd6 70%,#9ad0ff); overflow:hidden}
.sc-tower .goal{position:absolute; left:0; right:0; border-top:3px dashed #f2b705; color:#f2b705; font-size:12px; font-weight:800; padding-left:6px}
.sc-tower .stack{position:absolute; left:50%; bottom:20px; transform:translateX(-50%); width:120px; display:flex; flex-direction:column-reverse}
.sc-tower .fl{height:var(--fh); border-radius:3px; margin-top:2px; background-image:linear-gradient(90deg,transparent 12%,rgba(255,255,255,.75) 12% 26%,transparent 26% 43%,rgba(255,255,255,.75) 43% 57%,transparent 57% 74%,rgba(255,255,255,.75) 74% 88%,transparent 88%); background-size:100% 50%; background-repeat:no-repeat; background-position:center; animation:dndrop .35s ease-out}
@keyframes dndrop{from{transform:translateY(-40px); opacity:0}}
.sc-tower .ground{position:absolute; left:0; right:0; bottom:0; height:20px; background:#2c3a50}
.sc-tower .city{position:absolute; bottom:20px; font-size:34px; opacity:.55}
.sc-race{padding:10px 10px 14px; background:#2c3a50}
.sc-race .lane{position:relative; height:52px; margin:6px 0; border-radius:10px; background:repeating-linear-gradient(90deg,#3d4c63 0 22px,#44546d 22px 44px)}
.sc-race .lane.you{outline:3px solid #f2b705}
.sc-race .car{position:absolute; top:6px; font-size:34px; transition:left 1.1s cubic-bezier(.3,.9,.4,1); transform:scaleX(-1)}
.sc-race .nm{position:absolute; left:6px; bottom:2px; font-size:11px; color:#cfd8e6; font-weight:700}
.sc-race .fin{position:absolute; right:4px; top:0; bottom:0; width:14px; background:repeating-conic-gradient(#fff 0 25%,#14213d 0 50%) 0 0/14px 14px; border-radius:0 10px 10px 0}
.sc-team{position:relative; height:300px; background:linear-gradient(#a6e3ff,#e8f7ff 60%,#7cc576 60%)}
.sc-team .rope{position:absolute; left:4%; right:4%; top:150px; height:8px; border-radius:4px; background:repeating-linear-gradient(45deg,#b08660 0 8px,#8a6440 8px 16px)}
.sc-team .mid{position:absolute; left:50%; top:110px; bottom:110px; border-left:3px dashed #fff}
.sc-team .knot{position:absolute; top:128px; font-size:40px; transform:translateX(-50%); transition:left 1s cubic-bezier(.3,.9,.4,1)}
.sc-team .side{position:absolute; top:168px; font-size:30px} .sc-team .side.l{left:5%} .sc-team .side.r{right:5%}
.sc-team .lab{position:absolute; top:212px; font-weight:800; color:#14213d; background:#fff; border-radius:8px; padding:2px 8px} .sc-team .lab.l{left:5%} .sc-team .lab.r{right:5%}
.sc-team .msg{position:absolute; left:0; right:0; top:40px; text-align:center; font-family:var(--display); font-weight:800; color:#14213d; font-size:20px}
.sc-vault{position:relative; padding:14px; min-height:300px; background:radial-gradient(circle at 50% 30%,#3a3115,#14213d 70%); color:#fff}
.sc-vault .cash{font-family:var(--display); font-size:44px; font-weight:800; color:#f2b705; text-align:center}
.sc-vault .rv{display:grid; grid-template-columns:110px 1fr 70px; gap:8px; align-items:center; margin:6px 0; font-size:14px}
.sc-vault .rv .bar{height:14px; border-radius:999px; background:rgba(255,255,255,.12); overflow:hidden} .sc-vault .rv .bar i{display:block; height:100%; background:#f2b705; transition:width .8s}
.sc-vault .rv.you b{color:#f2b705}
.sc-fish{position:relative; height:310px; background:linear-gradient(#bfe9ff 0,#bfe9ff 28%,#3f7fd6 28%,#14213d 100%); overflow:hidden}
.sc-fish .boat{position:absolute; left:40%; top:22px; font-size:50px; animation:dnbob 3s ease-in-out infinite}
.sc-fish .linef{position:absolute; left:calc(40% + 44px); top:66px; width:2px; height:var(--ld,40px); background:#fff; transition:height .6s}
.sc-fish .sw{position:absolute; font-size:26px; animation:dnswim linear infinite; opacity:.85}
@keyframes dnswim{from{transform:translateX(-60px)}to{transform:translateX(480px)}}
.sc-fish .bucket{position:absolute; left:8px; right:8px; bottom:8px; background:rgba(255,255,255,.88); border-radius:10px; padding:6px 8px; font-size:13px; color:#14213d; max-height:92px; overflow:auto}
.sc-factory{padding:12px; background:linear-gradient(#e9edf3,#cfd8e6)}
.sc-factory .floor{display:flex; flex-wrap:wrap; gap:6px; min-height:58px; font-size:34px; background:#fff; border-radius:12px; padding:6px 10px}
.sc-factory .out{font-family:var(--display); font-size:34px; font-weight:800; color:#14213d}
.sc-factory svg{width:100%; height:auto; background:#fff; border-radius:12px; margin-top:8px}
.sc-surgeon{padding:12px; background:#0d1a14; color:#4fd39a; font-family:var(--mono)}
.sc-surgeon svg{width:100%; height:120px; display:block}
.sc-surgeon .beat{stroke:#4fd39a; stroke-width:3; fill:none; stroke-dasharray:600; animation:dnecg 2.2s linear infinite}
@keyframes dnecg{from{stroke-dashoffset:600}to{stroke-dashoffset:0}}
.sc-surgeon .hp{height:18px; border-radius:999px; background:#1f3a2c; overflow:hidden; margin:6px 0} .sc-surgeon .hp i{display:block; height:100%; background:linear-gradient(90deg,#ff7084,#f2b705,#4fd39a); transition:width .8s}
.sc-surgeon .pt{font-size:46px; text-align:center}
.sc-match{padding:16px; text-align:center; background:linear-gradient(135deg,#6a48c2,#ff7ac8); color:#fff; min-height:300px}
.sc-match .clock{font-family:var(--mono); font-size:56px; font-weight:800}
.sc-blitz{padding:12px; background:linear-gradient(135deg,#6a48c2,#3f7fd6); color:#fff; min-height:300px}
.sc-blitz .sc{font-family:var(--display); font-size:40px; font-weight:800; color:#f2b705; text-align:center}
.sc-blitz ol{margin:8px 0 0; padding-left:22px} .sc-blitz li{padding:3px 0} .sc-blitz li.you{color:#f2b705; font-weight:800}
.sc-blitz .podium{display:flex; align-items:flex-end; justify-content:center; gap:6px; margin-top:12px} .sc-blitz .podium div{width:80px; text-align:center; background:rgba(255,255,255,.18); border-radius:8px 8px 0 0; padding-top:4px; font-size:12px}
`;
document.head.append(Object.assign(document.createElement('style'),{textContent:css}));

/* ---------- helpers ---------- */
const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pickW=list=>{ const t=list.reduce((m,x)=>m+x.w,0); let r=Math.random()*t; for(const x of list){ r-=x.w; if(r<=0) return x; } return list[list.length-1]; };
const D=()=>(DATA&&DATA.donow)||{days:[]};
const today=()=>(TEACHER&&SS.getItem('dn-today'))||dayKey();
const fmtD=(d,long)=>new Date(d+'T12:00:00').toLocaleDateString('en-US',long?{weekday:'long',month:'long',day:'numeric'}:{weekday:'short',month:'short',day:'numeric'});
const dayOf=d=>D().days.find(x=>x.d===d);
const fmtP=(x,long)=>x.d2?`${fmtD(x.d,long)} / ${fmtD(x.d2,long)}`:fmtD(x.d,long);
const released=()=>D().days.filter(x=>x.d<=today());
const current=()=>{ const r=released(); return r[r.length-1]||null; };
const nextDay=d=>D().days.find(x=>x.d>d);
const ST=()=>{ G.dn=G.dn||{days:{},games:{}}; return G.dn; };
const rec=d=>ST().days[d];
const closes=d=>(nextDay(d)||{}).d||D().end||'9999-12-31';   // a Do Now closes when the next one opens (the last one closes on `end`)
const isOnTime=d=>{ const x=dayOf(d); return !(x&&x.arch)&&today()<closes(d); };
function streakNow(){ const r=released().filter(x=>!x.arch); let s=0; for(let i=r.length-1;i>=0;i--){ const x=rec(r[i].d); if(x&&x.onTime) s++; else if(i===r.length-1&&!x) continue; else break; } return s; }
const total=()=>Object.values(ST().days).reduce((m,x)=>m+(x.pts||0),0);
const me=()=>student()||{};
const myCls=()=>(me().cls||'BLOCK 2').toUpperCase();
const pretty=c=>String(c).replace(/^BLOCK/i,'Block');
const showName=()=>{ const p=player(); if(p&&p.nick) return p.nick; const n=(me().name||'You').split(' '); return n[0]+(n[1]?' '+n[1][0]+'.':''); };
function pop(el,txt,bad){ if(!el) return; const p=h(`<div class="dn-pop ${bad?'bad':''}">${esc(txt)}</div>`); el.style.position=el.style.position||'relative'; el.append(p); setTimeout(()=>p.remove(),1700); }

/* ---------- avatars and skins ---------- */
const AVATARS=[['camel','🐪','Camel'],['falcon','🦅','Falcon'],['fox','🦊','Fox'],['lion','🦁','Lion'],['panda','🐼','Panda'],['tiger','🐯','Tiger'],['octopus','🐙','Octopus'],['unicorn','🦄','Unicorn'],['frog','🐸','Frog'],['penguin','🐧','Penguin'],['koala','🐨','Koala'],['dolphin','🐬','Dolphin'],['owl','🦉','Owl'],['robot','🤖','Robot'],['cat','🐱','Cat'],['dog','🐶','Dog']];
// id: [name, background, ring color, extra]. One per live Do Now, so every win is a new skin.
const SKINS={
  gold:['Gold Reserve','linear-gradient(135deg,#fff1b8,#f2b705)','#b98a00','👑'], skyline:['Dubai Skyline','linear-gradient(#ffb37a,#ff7ac8 55%,#14213d 56%)','#14213d','🏙️'],
  galaxy:['Galaxy Brain','radial-gradient(circle at 30% 30%,#ff7ac8,#6a48c2 45%,#0b1030)','#ad92ff','🪐'], ocean:['Deep Blue','linear-gradient(#bfe9ff,#3f7fd6 60%,#14213d)','#3f7fd6','🌊'],
  lava:['Hot Market','radial-gradient(circle at 50% 80%,#ffe066,#ff6a3d 50%,#8c1c13)','#8c1c13','🔥'], ice:['Price Freeze','linear-gradient(135deg,#ffffff,#a9e4ff)','#6fc3ee','❄️'],
  money:['Cash Flow','repeating-linear-gradient(45deg,#c9f2d8 0 6px,#4fbf85 6px 12px)','#1c7a4b','💵'], neon:['Neon Night','radial-gradient(circle,#2b0a4d,#0d0221)','#39ff9e','⚡'],
  desert:['Desert Dune','linear-gradient(#ffe3a8 50%,#d99a4e 51%)','#a8682a','🌴'], sakura:['Spring Shift','linear-gradient(135deg,#ffe3f0,#ff9ec8)','#e0619a','🌸'],
  shades:['Cool Cartel','linear-gradient(135deg,#d9dee8,#5b6880)','#14213d','🕶️'], diamond:['Diamond Water','linear-gradient(135deg,#e8fbff,#9ee7ff 40%,#ffffff 60%,#7fd0f5)','#3aa5d1','💎'],
  candy:['Sugar Rush','repeating-linear-gradient(60deg,#ffd3ea 0 7px,#ffffff 7px 14px)','#ff5fae','🍭'], jungle:['Rainforest','linear-gradient(135deg,#b9f0a8,#2f8f4e)','#1d5c31','🌿'],
  rocket:['To the Moon','linear-gradient(#0b1030,#3f3b8f)','#c5cbe0','🚀'], lantern:['Moonlit Lantern','radial-gradient(circle at 50% 60%,#ffe08a,#3b2a78 60%)','#f2b705','🏮'],
  arcade:['Arcade Mode','repeating-conic-gradient(#ff7ac8 0 25%,#6fa8ff 0 50%) 0 0/16px 16px','#6a48c2','🕹️'], royal:['Royal Purple','linear-gradient(135deg,#d9c8ff,#6a48c2)','#f2b705','⚜️'],
  storm:['Supply Shock','linear-gradient(#8a97ad,#3b4861)','#ffd84d','🌩️'], rainbow:['Full Spectrum','linear-gradient(#ff8a8a,#ffd97a,#a4ec9b,#8fd0ff,#c7a4ff)','#ffffff','🌈'],
  champ:['Mock Exam Champ','linear-gradient(135deg,#c8f7e0,#1fa36b)','#f2b705','🏆'] };
const STAR='Econ Star';
const AV=()=>{ G.av=G.av||{id:'',skin:'',won:{}}; G.av.won=G.av.won||{}; return G.av; };   // won: {date:{c:place in class, a:place in all classes}} (0 = outside the top 10)
const avStr=()=>AV().id?`${AV().id}:${AV().skin||''}`:'';
const skinOf=d=>{ const x=dayOf(d); return x&&x.skin&&SKINS[x.skin]||null; };
const hasSkin=k=>!k||TEACHER||(k==='star'?Object.values(AV().won).some(w=>w.a):!!(AV().won[k]&&AV().won[k].c));
const starCount=()=>Object.values(AV().won).filter(w=>w.a).length;
// text is "animal:skin". Anything unknown falls back to a plain avatar, so odd text from the sheet can't reach the page.
function avatar(txt,size){ const [id,sk]=String(txt||'').split(':'); const a=AVATARS.find(x=>x[0]===id); const star=sk==='star', k=star?null:skinOf(sk); const label=a?`${a[2]} avatar${star?`, ${STAR} skin`:k?`, ${k[0]} skin`:''}`:'No avatar yet';
  return `<span class="av ${star?'star':''}" style="--s:${size||44}px" role="img" aria-label="${esc(label)}"><span class="face" ${k?`style="background:${k[1]};border-color:${k[2]}"`:''}>${a?a[1]:'👤'}</span>${star?'<i class="sp"></i><i class="sp"></i><i class="sp"></i><i class="sp"></i>':k?`<span class="ex">${k[3]}</span>`:''}</span>`; }
let avBusy=false;
async function sendAvatar(){ const stu=student(), v=avStr(); if(!v||!stu||!SHEET()||TEACHER||avBusy||AV().sent===v) return; avBusy=true; let ok=false;
  try{ const j=await sheetPost({action:'avatar',cls:stu.cls,name:stu.name,pin:stu.pin,av:v}); ok=!!j.ok; if(ok){ AV().sent=v; saveG(); } }catch(e){} avBusy=false; if(ok&&avStr()!==v) sendAvatar(); }   // a failed save waits for the next page visit
/* Ask the sheet for this student's prizes, once per visit. The sheet is the truth, so wins follow the student to any device.
   Returns the wins they haven't been told about yet. */
let asked=false;
async function settle(){ const stu=student(); if(!stu||!SHEET()||TEACHER||asked) return []; const A=AV(); if(!released().some(d=>!d.arch&&!isOnTime(d.d))) return []; asked=true;
  try{ const j=await sheetPost({action:'dnrank',cls:stu.cls,name:stu.name,pin:stu.pin}); if(!j.ok||!j.ranks) return [];
    const won={}; Object.keys(j.ranks).forEach(d=>{ if(dayOf(d)&&!isOnTime(d)) won[d]={c:Number(j.ranks[d].c)||0,a:Number(j.ranks[d].a)||0}; }); A.told=A.told||{};
    const wins=Object.keys(won).filter(d=>(won[d].c||won[d].a)&&!A.told[d]).sort(); const same=JSON.stringify(won)===JSON.stringify(A.won); wins.forEach(d=>{ A.told[d]=1; }); if(!same||wins.length){ A.won=won; saveG(); } return wins; }catch(e){ return []; } }
/* Scores wait here until the sheet says it has them, so a busy sheet or lost Wi-Fi can't lose one. */
const UKEY='apecon-dn-unsent'; const unsent=()=>{ try{ return JSON.parse(LS.getItem(UKEY)||'[]'); }catch(e){ return []; } };
let flushing=null;
function flush(){ if(TEACHER||!SHEET()) return Promise.resolve(true); return flushing=flushing||(async()=>{ let left=0;
  for(const o of unsent()){ let j={}; try{ j=await sheetPost(o,true); }catch(e){} if(j.ok||j.error==='date') LS.setItem(UKEY,JSON.stringify(unsent().filter(x=>x.id!==o.id))); else left++; }
  flushing=null; return !left; })(); }
async function sendScore(o,note){ LS.setItem(UKEY,JSON.stringify(unsent().concat(Object.assign({id:Date.now()+'-'+R(1,1e6)},o)).slice(-20)));
  for(let k=0;k<5;k++){ if(k) await new Promise(r=>setTimeout(r,k*4000+R(0,4000))); if(await flush()&&!unsent().length){ note('✅ Your score is on the leaderboard.'); return; } note('⏳ The gradebook is busy. Still sending your score…'); }
  note('📶 Your score is saved on this device. It will be sent the next time you open the site here.'); }
/* the avatar and skin chooser. first=true: the student hasn't picked one yet, so nothing else shows until they do. */
function picker(first,onDone){ const A=AV(); let id=A.id, skin=A.skin||'';
  const c=h(`<div class="card stack" style="margin-top:12px"><div class="row" style="gap:16px"><span class="pv"></span><div><h2>${first?'Choose your avatar':'My avatar and skins'}</h2><div class="small">${first?'Everyone needs an avatar for the Do Now leaderboard. You can change it any time.':'Pick an avatar, then a skin you have won.'}</div></div></div>
    <b>Avatar</b><div class="av-grid a"></div>${first?'':'<b>Skins</b><div class="small">Finish in the top 10 of your class on a Do Now to win that day’s skin. Finish in the top 10 of all classes combined to win Econ Star.</div><div class="av-grid s"></div>'}
    <div class="row"><button class="btn gold sv" type="button">${first?'This is me →':'Save'}</button></div></div>`);
  const btn=(on,html,name,dis)=>h(`<button class="av-pick ${on?'on':''}" type="button" aria-pressed="${!!on}" ${dis?'disabled':''}>${html}<span>${name}</span></button>`);
  const draw=()=>{ $('.pv',c).innerHTML=avatar(`${id}:${skin}`,84); $('.sv',c).disabled=!id;
    const a=$('.a',c); a.innerHTML=''; AVATARS.forEach(x=>{ const b=btn(x[0]===id,avatar(x[0]+':',48),esc(x[2])); b.onclick=()=>{ id=x[0]; SFX.play('tick'); draw(); }; a.append(b); });
    const s=$('.s',c); if(!s) return; s.innerHTML=''; const show=id||'fox';
    [['','No skin'],['star',STAR+(starCount()>1?` ×${starCount()}`:'')]].concat(D().days.filter(d=>d.skin&&SKINS[d.skin]).map(d=>[d.d,SKINS[d.skin][0],d])).forEach(([k,nm,d])=>{ const ok=hasSkin(k);
      const b=btn(k===skin,avatar(`${show}:${k}`,48),`${ok?'':'🔒 '}${esc(nm)}${d?`<br><span class="small" style="font-weight:400">${fmtP(d)}</span>`:k?'<br><span class="small" style="font-weight:400">Top 10, all classes</span>':''}`,!ok); b.onclick=()=>{ skin=k; SFX.play('tick'); draw(); }; s.append(b); }); };
  draw(); $('.sv',c).onclick=()=>{ A.id=id; A.skin=skin; saveG(); SFX.play('unlock'); sendAvatar(); onDone(); }; return c; }
const prize=day=>{ if(!student()&&!TEACHER) return '✏️ Sign in with your name and class to get on the leaderboard and win skins.'; const k=!day.arch&&SKINS[day.skin]; return k?`🎁 Top 10 in each class win the <b>${esc(k[0])}</b> skin ${k[3]}. Top 10 of all classes combined win the sparkling <b>${STAR}</b> skin ✨`:''; };

const BOTS=['Marginal Marv','Elastic Ellie','Cartel Carl','Invisible Hank','Oligopoly Ollie','Monopoly Moe','Subsidy Sue'];

/* ---------- badges (added to the site's badge list, so they show on the My level page) ---------- */
const DN_BADGES=[
  ['dn1','☀️','Rise and Grind','Finish your first Do Now'],
  ['dn3','📆','Bell Ringer','Finish 3 Do Nows in a row on time'],
  ['dn10','⏰','Never Late','Finish 10 Do Nows in a row on time'],
  ['dnperfect','💯','Flawless Start','Get every Do Now question right on the first try'],
  ['dnmakeup','🩹','Make-Up Artist','Finish a Do Now you missed'],
  ['dn500','🏅','Do Now 500','Earn 500 Do Now points'],
  ['dnall','🎮','Game Collector','Play all 10 Do Now games'],
  ['dn_cafe','🧁','Café Mogul','Earn 5 stars in Café Rush'],
  ['dn_tower','🏙️','Sky High','Reach skyscraper status in Skyline Stack'],
  ['dn_race','🏁','Pole Position','Win the Price War Grand Prix'],
  ['dn_team','🪢','Rope Legend','Win a Block Battle tug-of-war for your class'],
  ['dn_vault','💰','Heist Boss','Finish Vault Heist in 1st place'],
  ['dn_fish','🦄','Unicorn Fish','Catch the legendary unicorn fish'],
  ['dn_factory','🏭','Factory Tycoon','Hit the tycoon goal in Widget Factory'],
  ['dn_surgeon','🩺','Graph Surgeon','Get your patient to 100% health'],
  ['dn_match','🧩','Match Machine','Finish Concept Match Dash in under 45 seconds'],
  ['dn_blitz','⚡','Buzzer Beater','Finish Buzzer Blitz in 1st place'],
];
DN_BADGES.forEach(b=>{ if(!BY_BADGE[b[0]]){ BADGES.push(b); BY_BADGE[b[0]]=b; } });

/* ---------- the 10 games ---------- */
const GAMES={};
GAMES.cafe={ name:'Café Rush', icon:'☕', how:'Every right answer earns coins (100, or 50 on a second try). Spend them on upgrades. Each upgrade brings in tips after every question, so buy early! Own 5 upgrades for a 5-star café.',
  UP:[{id:'plant',e:'🪴',n:'Potted plants',c:50,inc:10,tip:'Cheap and cozy.'},{id:'esp',e:'☕',n:'Espresso machine',c:100,inc:25,tip:'A fixed cost: same price whether you sell 1 latte or 100.'},{id:'pastry',e:'🥐',n:'Pastry case',c:150,inc:35,tip:'Product differentiation! Your demand just got less elastic.'},{id:'sign',e:'💡',n:'Neon sign',c:200,inc:50,tip:'Advertising shifts your demand right.'},{id:'robot',e:'🤖',n:'Barista robot',c:300,inc:75,tip:'More capital raises your workers’ marginal product.'},{id:'uni',e:'🦄',n:'Unicorn latte art',c:400,inc:110,tip:'Customers pay a premium. Main character energy.'}],
  init(s){ s.coins=0; s.own=[]; },
  hud(s){ return `<span>☕ Café Rush</span><span class="big">🪙 ${s.coins}</span>`; },
  scene(s){ const st=Math.min(5,s.own.length); return `<div class="sc-cafe"><div class="sign">${me().name?esc(me().name.split(' ')[0])+'’s Café':'The Marginal Café'}</div><div class="awn"></div><div class="win">${this.UP.map(u=>`<span class="${s.own.includes(u.id)?'':'no'}" title="${esc(u.n)}">${u.e}</span>`).join('')}</div><div class="crowd">${'🧑‍🎓'.repeat(1+s.own.length)}</div><div class="stars">${'⭐'.repeat(st)}${'☆'.repeat(5-st)}</div></div>`; },
  result(s,r){ const tips=this.UP.filter(u=>s.own.includes(u.id)).reduce((m,u)=>m+u.inc,0); const e=r.ok?(r.second?50:100):0; s.coins+=e+tips; return e||tips?{t:`+${e+tips} 🪙${tips?` (tips ${tips})`:''}`}:{t:'No sale…',bad:1}; },
  interlude(s,r,box,draw){ return new Promise(done=>{ const g=this;
    const ui=()=>{ box.innerHTML=''; box.append(h(`<div><b style="font-family:var(--display);font-size:20px">🛒 Upgrade shop</b> <span class="small">You have 🪙 ${s.coins}. Upgrades pay tips after every question.</span></div>`));
      const c=h(`<div class="dn-choices"></div>`); g.UP.filter(u=>!s.own.includes(u.id)).forEach(u=>{ const b=h(`<button class="dn-choice" type="button" ${s.coins<u.c?'disabled':''}><span class="e">${u.e}</span>${esc(u.n)}<span class="small">🪙 ${u.c} · +${u.inc} tips</span></button>`);
        b.onclick=()=>{ s.coins-=u.c; s.own.push(u.id); SFX.play('unlock'); draw(); toast(`<span class="tbadge">${u.e}</span><span><b>${esc(u.n)}</b><br><span class="small">${esc(u.tip)}</span></span>`); ui(); }; c.append(b); });
      box.append(c); const nx=h(`<div class="row"><button class="btn gold" type="button">Done shopping →</button></div>`); nx.firstChild.onclick=()=>done(); box.append(nx); };
    ui(); }); },
  end(s){ const st=Math.min(5,s.own.length); if(st>=5) award('dn_cafe'); return {bonus:st*4, line:`Your café earned ${st} star${st===1?'':'s'} ${'⭐'.repeat(st)} with ${s.own.length} upgrade${s.own.length===1?'':'s'}.`}; } };

GAMES.tower={ name:'Skyline Stack', icon:'🏙️', how:'Each right answer lets you pick a building block. Some are safe, some are risky. A wrong answer wobbles the tower and you lose your top floor. Reach the skyscraper line for skyscraper status.',
  BL:[{e:'🏗️',n:'Steel beam',f:2,w:30},{e:'🪟',n:'Glass floors',f:3,w:22},{e:'📦',n:'Mystery crate',f:'?',w:22},{e:'🌳',n:'Rooftop garden',f:1,x2:1,w:16},{e:'✨',n:'Penthouse',f:4,w:10}],
  COL:['#f2b705','#ff7ac8','#4fd39a','#6fa8ff','#ad92ff','#ff9f5a'],
  init(s){ s.fl=[]; s.x2=false; s.goal=Math.round(2.5*s.n); },
  hud(s){ return `<span>🏙️ Skyline Stack</span><span class="big">${s.fl.length} floors</span>`; },
  scene(s){ const n=s.fl.length, fh=Math.max(6,Math.min(16,260/Math.max(s.goal+3,n))); const G15=s.goal; const goalY=20+G15*(fh+2);
    return `<div class="sc-tower"><span class="city" style="left:6%">🏢</span><span class="city" style="right:8%">🏬</span><div class="goal" style="bottom:${goalY}px">${G15} floors = skyscraper</div><div class="stack" style="--fh:${fh}px">${s.fl.map(c=>`<div class="fl" style="background-color:${c}"></div>`).join('')}</div><div class="ground"></div></div>`; },
  result(s,r){ if(!r.ok){ if(s.fl.length){ s.fl.pop(); return {t:'Wobble! −1 floor',bad:1}; } return {t:'Wobble!',bad:1}; } return null; },
  interlude(s,r,box,draw){ return new Promise(done=>{ const g=this; const half=r.second; const picks=[0,1,2].map(()=>Object.assign({},pickW(g.BL)));
    picks.forEach(p=>{ if(p.f==='?') p.real=R(0,6); });
    box.innerHTML=''; box.append(h(`<div><b style="font-family:var(--display);font-size:20px">🧱 Pick your block</b> <span class="small">${half?'Second try: blocks are worth half. ':''}${s.x2?'Rooftop garden bonus: this block counts double! ':''}</span></div>`));
    const c=h(`<div class="dn-choices"></div>`); box.append(c);
    picks.forEach((p,k)=>{ const b=h(`<button class="dn-choice" type="button"><span class="e">${p.e}</span>${esc(p.n)}<span class="small">${p.f==='?'?'0 to 6 floors. Feeling lucky?':`+${p.f} floor${p.f>1?'s':''}`}${p.x2?' · doubles your next block':''}</span></button>`);
      b.onclick=()=>{ [...c.children].forEach(x=>x.disabled=true); b.classList.add('picked'); let f=p.f==='?'?p.real:p.f; if(half) f=Math.ceil(f/2); if(s.x2){ f*=2; s.x2=false; } if(p.x2) s.x2=true;
        for(let i=0;i<f;i++) s.fl.push(g.COL[R(0,g.COL.length-1)]); SFX.play(f?'unlock':'tick'); draw(); pop(document.querySelector('.dn-scene'),f?`+${f} floor${f>1?'s':''}!`:'Empty crate…',!f);
        const nx=h(`<div class="row"><span class="small">${p.f==='?'?`The crate had ${p.real} floor${p.real===1?'':'s'}.`:''}</span><button class="btn gold" type="button">Next question →</button></div>`); nx.lastChild.onclick=()=>done(); box.append(nx); };
      c.append(b); }); }); },
  end(s){ const n=s.fl.length; if(n>=s.goal) award('dn_tower'); return {bonus:Math.min(20,Math.round(20*n/s.goal)), line:`You stacked ${n} floor${n===1?'':'s'}${n>=s.goal?'. Skyscraper status! 🏙️':'.'}`}; } };

GAMES.race={ name:'Price War Grand Prix', icon:'🏎️', how:'Race three rival firms. Right answers boost your car, and fast right answers boost it more. Rivals move every question, so don’t stall!',
  init(s){ s.cars=[{n:showName(),e:'🏎️',p:0,you:1}].concat(shuffle(BOTS).slice(0,3).map((n,k)=>({n,e:['🚙','🚕','🛻'][k],p:0}))); },
  hud(s){ const pl=[...s.cars].sort((a,b)=>b.p-a.p).findIndex(c=>c.you)+1; return `<span>🏎️ Grand Prix</span><span class="big">${['1st','2nd','3rd','4th'][pl-1]} place</span>`; },
  scene(s){ return `<div class="sc-race">${s.cars.map(c=>`<div class="lane ${c.you?'you':''}"><span class="car" style="left:calc(${Math.min(100,c.p)*0.82}% + 2px)">${c.e}</span><span class="nm">${esc(c.n)}</span><span class="fin"></span></div>`).join('')}</div>`; },
  result(s,r){ s.cars.forEach(c=>{ if(!c.you) c.p+=R(11,19)*s.k; }); const you=s.cars[0]; if(!r.ok) return {t:'Stalled!',bad:1};
    const boost=r.second?8:16+Math.max(0,Math.round(8-r.ms/2500)); you.p+=boost*s.k; return {t:`+${boost} speed${!r.second&&r.ms<10000?' ⚡ fast!':''}`}; },
  end(s){ const pl=[...s.cars].sort((a,b)=>b.p-a.p||(b.you?1:-1)).findIndex(c=>c.you); if(pl===0) award('dn_race'); return {bonus:[20,14,10,6][pl], line:`You finished ${['1st 🏆','2nd 🥈','3rd 🥉','4th'][pl]} in the Price War Grand Prix.`}; } };

GAMES.team={ name:'Block Battle', icon:'🪢', how:'Tug-of-war for your class! Every right answer pulls the rope toward your block. A rival block pulls back every question. Your Do Now points also add to your block’s team total on the leaderboard.',
  init(s){ s.rope=0; s.mine=pretty(myCls()); const others=(S.classCodes||['Block 2','Block 4','Block 5','Block 7']).filter(c=>c.toUpperCase()!==myCls()); s.rival=others[R(0,others.length-1)]||'Block 4'; },
  hud(s){ return `<span>🪢 ${esc(s.mine)} vs ${esc(s.rival)}</span><span class="big">${s.rope>0?'Winning!':s.rope<0?'Pull harder!':'Tied'}</span>`; },
  scene(s){ const x=50+Math.max(-42,Math.min(42,s.rope*0.45)); return `<div class="sc-team"><div class="msg">${s.rope>20?'Your block is cooking! 🔥':s.rope<-20?'Gotta lock in! 😬':'It’s close…'}</div><div class="mid"></div><div class="rope"></div><span class="knot" style="left:${x}%">🎀</span><span class="side l">🧍🧍🧍</span><span class="side r">🧍🧍🧍</span><span class="lab l">${esc(s.rival)}</span><span class="lab r">${esc(s.mine)} (you)</span></div>`; },
  result(s,r){ const them=R(6,12); const you=r.ok?(r.second?8:(s.streak>=3?24:16)):0; s.rope+=(you-them)*s.k; return you?{t:`Pull! +${you}${s.streak>=3&&!r.second?' (streak power)':''}`}:{t:`${s.rival} pulls! −${them}`,bad:1}; },
  end(s){ const win=s.rope>0; if(win) award('dn_team'); return {bonus:win?20:10, line:win?`${s.mine} wins the tug-of-war! 🪢🏆`:`${s.rival} won this round. Your points still count for ${s.mine}’s team total.`}; } };

GAMES.vault={ name:'Vault Heist', icon:'💰', how:'Every right answer lets you crack one of three vaults. Inside: cash, subsidies, jackpots… or an antitrust fine. Finish with the most cash to beat the rival firms.',
  OUT:[{w:34,t:'cash'},{w:12,t:'double',e:'🏛️',l:'Government subsidy! Double your cash'},{w:11,t:'jack',e:'🎟️',l:'Price discrimination jackpot! +$120'},{w:11,t:'fine',e:'⚖️',l:'Antitrust fine! Lose 25%'},{w:12,t:'steal',e:'🦈',l:'Hostile takeover! Take 30% from a rival'},{w:9,t:'sunk',e:'🕳️',l:'Sunk cost. It’s gone. Don’t look back.'}],
  init(s){ s.cash=0; s.riv=shuffle(BOTS).slice(0,3).map(n=>({n,c:0})); },
  hud(s){ return `<span>💰 Vault Heist</span><span class="big">$${s.cash}</span>`; },
  scene(s){ const all=[{n:showName(),c:s.cash,you:1}].concat(s.riv).sort((a,b)=>b.c-a.c); const mx=Math.max(100,...all.map(a=>a.c));
    return `<div class="sc-vault"><div style="text-align:center;font-size:54px">🏦</div><div class="cash">$${s.cash}</div>${all.map(a=>`<div class="rv ${a.you?'you':''}"><b>${esc(a.n)}</b><span class="bar"><i style="width:${Math.round(100*a.c/mx)}%"></i></span><span>$${a.c}</span></div>`).join('')}</div>`; },
  result(s){ s.riv.forEach(r=>{ r.c+=Math.random()<.15?0:R(25,75); }); return null; },
  interlude(s,r,box,draw){ return new Promise(done=>{ const g=this; const half=r.second;
    const roll=()=>{ const o=Object.assign({},pickW(g.OUT)); if(o.t==='cash'){ o.v=[30,50,70,90][R(0,3)]; o.e='💵'; o.l=`+$${o.v} cash`; } return o; };
    const vs=[roll(),roll(),roll()];
    box.innerHTML=''; box.append(h(`<div><b style="font-family:var(--display);font-size:20px">🔐 Crack a vault</b> <span class="small">${half?'Second try: cash prizes are halved.':'Pick one. No peeking.'}</span></div>`));
    const c=h(`<div class="dn-choices"></div>`); box.append(c);
    vs.forEach((o,k)=>{ const b=h(`<button class="dn-choice" type="button"><span class="e">🔒</span>Vault ${k+1}</button>`);
      b.onclick=()=>{ [...c.children].forEach((x,j)=>{ x.disabled=true; x.innerHTML=`<span class="e">${vs[j].e}</span>${esc(vs[j].l)}`; if(j!==k) x.classList.add('flip'); }); b.classList.add('picked');
        let msg=o.l, bad=false;
        if(o.t==='cash'){ const v=half?Math.round(o.v/2):o.v; s.cash+=v; msg=`+$${v}`; }
        else if(o.t==='jack'){ const v=half?60:120; s.cash+=v; msg=`+$${v}`; }
        else if(o.t==='double'){ const v=half?Math.round(s.cash/2):s.cash; s.cash+=v; msg=`+$${v}`; }
        else if(o.t==='fine'){ const v=Math.round(s.cash*.25); s.cash-=v; msg=`−$${v}`; bad=true; }
        else if(o.t==='steal'){ const t=[...s.riv].sort((a,b)=>b.c-a.c)[0]; const v=Math.round(t.c*.3); t.c-=v; s.cash+=v; msg=`+$${v} from ${t.n}`; }
        else { msg='$0'; bad=true; }
        SFX.play(bad?'tick':'unlock'); draw(); pop(document.querySelector('.dn-scene'),msg,bad);
        const nx=h(`<div class="row"><button class="btn gold" type="button">Next question →</button></div>`); nx.firstChild.onclick=()=>done(); box.append(nx); };
      c.append(b); }); }); },
  end(s){ const pl=[s.cash].concat(s.riv.map(r=>r.c)).sort((a,b)=>b-a).indexOf(s.cash); if(pl===0) award('dn_vault'); return {bonus:[20,14,10,6][pl], line:`You escaped with $${s.cash} and finished ${['1st 🏆','2nd 🥈','3rd 🥉','4th'][pl]}.`}; } };

GAMES.fish={ name:'Deep Sea Dividends', icon:'🎣', how:'Each right answer casts your line. Bigger, rarer fish weigh more. A streak of first-try answers makes rare fish more likely, and somewhere down there is a legendary unicorn fish…',
  F:[{e:'🐟',n:'Minnow',w:40,lb:[2,5]},{e:'🐠',n:'Tropical fish',w:28,lb:[5,10]},{e:'🐡',n:'Pufferfish',w:15,lb:[8,15]},{e:'🦑',n:'Squid',w:8,lb:[12,20],rare:1},{e:'🦈',n:'Shark',w:6,lb:[25,40],rare:1},{e:'🐋',n:'Whale',w:3,lb:[50,80],rare:1},{e:'🦄',n:'Legendary unicorn fish',w:2,lb:[100,100],rare:1}],
  init(s){ s.lbs=0; s.got=[]; s.ld=40; },
  hud(s){ return `<span>🎣 Deep Sea Dividends</span><span class="big">${s.lbs} lb</span>`; },
  scene(s){ return `<div class="sc-fish"><span class="boat">⛵</span><span class="linef" style="--ld:${s.ld}px"></span>${['🐟','🐠','🐡','🦑'].map((e,k)=>`<span class="sw" style="top:${120+k*34}px;animation-duration:${7+k*2}s;animation-delay:${-k*1.7}s">${e}</span>`).join('')}<div class="bucket"><b>Bucket:</b> ${s.got.length?s.got.map(f=>`${f.e} ${f.lb} lb`).join(' · '):'empty… for now'}</div></div>`; },
  result(s,r){ if(!r.ok){ s.ld=40; return {t:'It got away! 💨',bad:1}; }
    const pool=this.F.filter(f=>!r.second||!f.rare).map(f=>Object.assign({},f,{w:f.rare?f.w*(1+s.streak*.6):f.w})); const f=pickW(pool); const lb=R(f.lb[0],f.lb[1]);
    s.lbs+=lb; s.got.push({e:f.e,lb}); s.ld=R(90,150); if(f.e==='🦄'){ award('dn_fish'); party(); } return {t:`${f.e} ${f.n}! ${lb} lb`}; },
  end(s){ return {bonus:Math.min(20,Math.round(s.lbs*s.k/4)), line:`You hauled in ${s.lbs} lb of fish${s.got.some(f=>f.e==='🦄')?', including the legendary unicorn fish 🦄':''}.`}; } };

GAMES.factory={ name:'Widget Factory', icon:'🏭', how:'Each right answer lets you hire a worker or buy a machine. Watch each new worker’s marginal product: it rises, then falls (diminishing marginal returns!). Machines make every worker 25% more productive. Hit the tycoon goal (10 widgets per question) to become a tycoon.',
  MP:[10,14,12,9,6,3,1,0,0,0,0,0,0,0],
  init(s){ s.w=0; s.m=0; },
  tp(w,m){ return Math.round(this.MP.slice(0,w).reduce((a,b)=>a+b,0)*(1+.25*m)*10)/10; },
  hud(s){ return `<span>🏭 Widget Factory</span><span class="big">${this.tp(s.w,s.m)} widgets</span>`; },
  scene(s){ const bars=this.MP.slice(0,Math.max(s.w,1)).map((v,k)=>{ const x=30+k*46, hh=v*7*(1+.25*s.m); return k<s.w?`<rect x="${x}" y="${140-hh}" width="34" height="${hh}" rx="4" fill="${k>=2?'#c8364a':'#1d7f55'}"/><text x="${x+17}" y="${134-hh}" text-anchor="middle" font-size="12" font-weight="700">${Math.round(v*(1+.25*s.m)*10)/10}</text><text x="${x+17}" y="156" text-anchor="middle" font-size="11">#${k+1}</text>`:''; }).join('');
    return `<div class="sc-factory"><div class="row" style="justify-content:space-between"><span class="out">${this.tp(s.w,s.m)} 📦</span><span class="small">${s.w} worker${s.w===1?'':'s'} · ${s.m} machine${s.m===1?'':'s'}</span></div><div class="floor">${'👷'.repeat(s.w)}${'⚙️'.repeat(s.m)}${!s.w&&!s.m?'<span class="small" style="align-self:center">Empty factory. Answer to hire!</span>':''}</div>
      <svg viewBox="0 0 400 165"><text x="8" y="14" font-size="12" font-weight="700">Marginal product of each worker</text>${bars}<line x1="20" y1="140" x2="395" y2="140" stroke="#14213d" stroke-width="2"/></svg>${s.w>=3?'<div class="small" style="margin-top:4px">🔴 Red bars: diminishing marginal returns have kicked in.</div>':''}</div>`; },
  result(s,r){ return r.ok?null:{t:'No hire this round',bad:1}; },
  interlude(s,r,box,draw){ return new Promise(done=>{ const g=this; const now=g.tp(s.w,s.m), hw=g.tp(s.w+1,s.m), mc=g.tp(s.w,s.m+1);
    box.innerHTML=''; box.append(h(`<div><b style="font-family:var(--display);font-size:20px">🏭 Think on the margin</b> <span class="small">${r.second?'Second try: you can hire a worker, but not buy a machine.':'Which choice adds more widgets?'}</span></div>`));
    const c=h(`<div class="dn-choices"></div>`); box.append(c);
    const opt=(e,t,sub,fn,dis)=>{ const b=h(`<button class="dn-choice" type="button" ${dis?'disabled':''}><span class="e">${e}</span>${t}<span class="small">${sub}</span></button>`); b.onclick=()=>{ [...c.children].forEach(x=>x.disabled=true); b.classList.add('picked'); fn(); SFX.play('unlock'); draw(); pop(document.querySelector('.dn-scene'),`${g.tp(s.w,s.m)} widgets`);
      const nx=h(`<div class="row"><button class="btn gold" type="button">Next question →</button></div>`); nx.firstChild.onclick=()=>done(); box.append(nx); }; c.append(b); };
    opt('👷',`Hire worker #${s.w+1}`,`+${Math.round((hw-now)*10)/10} widgets (marginal product)`,()=>{ s.w++; });
    opt('⚙️','Buy a machine',`+${Math.round((mc-now)*10)/10} widgets now (every worker +25%)`,()=>{ s.m++; },r.second); }); },
  end(s){ const o=this.tp(s.w,s.m); if(o>=10*s.n) award('dn_factory'); return {bonus:Math.min(20,Math.round(o/3)), line:`Your factory made ${o} widgets with ${s.w} workers and ${s.m} machine${s.m===1?'':'s'}. Did you spot where diminishing marginal returns began?`}; } };

GAMES.surgeon={ name:'Graph Surgeon', icon:'🩺', how:'Your patient, Gary the Graph, is in rough shape. Every right answer heals him (15%, or 8% on a second try). Wrong answers make him worse. Get Gary to 100% health.',
  init(s){ s.hp=40; },
  hud(s){ return `<span>🩺 Graph Surgeon</span><span class="big">${s.hp}% health</span>`; },
  scene(s){ return `<div class="sc-surgeon"><div class="pt">${s.hp>=100?'💪📈':s.hp>=70?'🙂📈':s.hp>=40?'🤒📉':'🥴📉'}</div><div class="small" style="color:#9bdcbf;text-align:center">Patient: Gary the Graph</div>
    <svg viewBox="0 0 400 120"><polyline class="beat" points="0,70 60,70 80,70 92,30 104,104 116,52 128,70 200,70 220,70 232,${70-Math.round(s.hp/3)} 244,104 256,52 268,70 400,70"/></svg>
    <div class="hp"><i style="width:${s.hp}%"></i></div><div class="small" style="color:#9bdcbf">${s.hp>=100?'Patient stable. You can scrub out. 🧼':'Vitals improving with every correct diagnosis.'}</div></div>`; },
  result(s,r){ const d=r.ok?(r.second?Math.ceil(8*s.k):Math.round(15*s.k)):-6; s.hp=Math.max(0,Math.min(100,s.hp+d)); return {t:d>0?`+${d}% health`:`${d}% 😵`,bad:d<0}; },
  end(s){ if(s.hp>=100) award('dn_surgeon'); return {bonus:Math.round(s.hp/5), line:s.hp>=100?'Gary the Graph made a full recovery. 🩺💪':`Gary is at ${s.hp}% health. He’ll live.`}; } };

GAMES.match={ name:'Concept Match Dash', icon:'🧩', how:'First, match every term to its description as fast as you can (wrong matches add 2 seconds). Then each right answer on the bonus questions knocks 3 seconds off your time.',
  init(s){ s.t=null; s.run=false; s.start=0; },
  hud(s){ return `<span>🧩 Match Dash</span><span class="big">${s.t==null?'Ready':s.t.toFixed(1)+'s'}</span>`; },
  scene(s){ return `<div class="sc-match"><div style="font-size:44px">⏱️</div><div class="clock" id="dnclock">${s.t==null?'0.0':s.t.toFixed(1)}</div><div>${s.run?'Matching… go go go!':s.t==null?'The clock starts when the tiles appear.':'Answer bonus questions to cut your time!'}</div><div class="small" style="color:#fff;opacity:.9;margin-top:10px">Under 45 s = Match Machine badge</div></div>`; },
  show(s,it){ if(it.k==='match'){ s.run=true; s.start=Date.now(); clearInterval(s.iv); s.iv=setInterval(()=>{ const c=document.getElementById('dnclock'); if(c&&s.run) c.textContent=((Date.now()-s.start)/1000+(s.pen||0)).toFixed(1); },100); } },
  result(s,r,it){ if(it.k==='match'){ s.run=false; clearInterval(s.iv); s.t=(Date.now()-s.start)/1000+(r.pen||0); return {t:`${s.t.toFixed(1)} s!`}; }
    if(r.ok&&s.t!=null){ const cut=r.second?1.5:3; s.t=Math.max(0,s.t-cut); return {t:`−${cut} s`}; } return {t:'No time bonus',bad:1}; },
  end(s){ const t=s.t==null?999:s.t; clearInterval(s.iv); if(t<45) award('dn_match'); return {bonus:t<=45?20:t<=60?16:t<=90?12:8, line:`Final time: ${t.toFixed(1)} seconds.`}; } };

GAMES.blitz={ name:'Buzzer Blitz', icon:'⚡', how:'Up to 1,000 points a question, and faster answers score more. First-try streaks add bonus points. After every question you’ll see the standings. Finish on top of the podium!',
  init(s){ s.sc=0; s.bots=shuffle(BOTS).slice(0,4).map(n=>({n,sc:0})); s.t0=0; },
  hud(s){ return `<span>⚡ Buzzer Blitz</span><span class="big">${s.sc.toLocaleString()}</span>`; },
  board(s){ return [{n:showName(),sc:s.sc,you:1}].concat(s.bots).sort((a,b)=>b.sc-a.sc); },
  scene(s){ const b=this.board(s); return `<div class="dn-timer"><i id="dnbar"></i></div><div class="sc-blitz"><div class="sc">⚡ ${s.sc.toLocaleString()}</div><ol>${b.map(x=>`<li class="${x.you?'you':''}">${esc(x.n)} · ${x.sc.toLocaleString()}</li>`).join('')}</ol></div>`; },
  show(s){ s.t0=Date.now(); const bar=document.getElementById('dnbar'); if(bar){ bar.style.transition='none'; bar.style.width='100%'; void bar.offsetWidth; bar.style.transition='width 20s linear'; bar.style.width='0%'; } },
  result(s,r){ s.bots.forEach(b=>{ b.sc+=Math.random()<.2?0:R(380,920); }); if(!r.ok) return {t:'0 points',bad:1};
    let p=Math.round((1000-Math.min(500,r.ms/40))*(r.second?.5:1)); if(!r.second&&s.streak>1) p+=100*(s.streak-1); s.sc+=p; return {t:`+${p}${!r.second&&s.streak>1?` 🔥 x${s.streak}`:''}`}; },
  end(s){ const b=this.board(s), pl=b.findIndex(x=>x.you); if(pl===0) award('dn_blitz'); return {bonus:[20,14,10,6,4][pl], line:`You finished ${['1st 🏆','2nd 🥈','3rd 🥉','4th','5th'][pl]} with ${s.sc.toLocaleString()} points.`,
    extra:`<div class="podium" style="display:flex;align-items:flex-end;justify-content:center;gap:6px;margin-top:10px">${[1,0,2].map(k=>b[k]?`<div style="width:96px;text-align:center;background:${b[k].you?'#f2b705':'var(--surface-2)'};border-radius:8px 8px 0 0;padding:6px 4px;height:${[110,80,60][k]}px;font-size:13px"><div style="font-size:24px">${['🥇','🥈','🥉'][k]}</div><b>${esc(b[k].n)}</b></div>`:'').join('')}</div>`}; } };

const ORDER=['cafe','tower','race','team','vault','fish','factory','surgeon','match','blitz'];

/* ---------- one question (Submit, second try, explanation, Next) ---------- */
function ask(box,it,i,n,o){ return new Promise(done=>{
  box.innerHTML=''; const T0=Date.now(); let tries=0, ms=null;
  box.append(h(`<div class="row" style="justify-content:space-between"><span class="small">Question ${i+1} of ${n}</span><span class="small tries">${it.k==='match'?'':'Try 1 of 2'}</span></div>`));
  if(it.rv) box.append(h(`<span class="dn-rv">🔁 ${esc(it.rv)}</span>`));
  const finish=(res,fbHtml,ok)=>{ const fb=h(`<div class="fb ${ok?'ok':'no'}">${fbHtml}</div>`); box.append(fb); o.onResult(res);
    const nx=h(`<div class="row"><button class="btn gold" type="button">${i<n-1?'Next →':'Finish →'}</button></div>`); nx.firstChild.onclick=()=>done(res); box.append(nx); nx.firstChild.focus({preventScroll:true}); };
  if(it.k==='match'){ box.append(h(`<div class="qtext">${it.q}</div>`)); const tiles=shuffle(it.pairs.flatMap((p,k)=>[{k,t:p[0],term:1},{k,t:p[1]}])); const g=h(`<div class="dn-tiles"></div>`); box.append(g); let sel=null, left=it.pairs.length, pen=0;
    tiles.forEach(t=>{ const b=h(`<button class="dn-tile ${t.term?'term':''}" type="button"></button>`); b.textContent=t.t; t.el=b;
      b.onclick=()=>{ if(b.classList.contains('gone')) return; if(!sel){ sel=t; b.classList.add('sel'); SFX.play('tick'); return; } if(sel===t){ b.classList.remove('sel'); sel=null; return; }
        if(sel.k===t.k&&sel.term!==t.term){ [sel.el,b].forEach(x=>{ x.classList.remove('sel'); x.classList.add('gone'); }); sel=null; SFX.play('tick'); if(--left===0){ const res={ok:true,second:false,ms:Date.now()-T0,pen}; noteAnswer(true,false); SFX.play('ok','Locked in!'); cheer(true,'Locked in!'); finish(res,`<b class="t">All matched! 🧩</b>${pen?`Wrong matches added ${pen} seconds.`:'No wrong matches. Clean.'}`,true); } }
        else { pen+=2; [sel.el,b].forEach(x=>{ x.classList.remove('sel'); x.classList.remove('bad'); void x.offsetWidth; x.classList.add('bad'); }); sel=null; SFX.play('tick'); } };
      g.append(b); });
    o.onShow&&o.onShow(); return; }
  let gw=null; if(it.g){ gw=h(`<div class="${it.k==='zone'?'dn-zone':''}">${graph(it.g)}</div>`); box.append(gw); }
  if(it.tb&&it.k!=='cell') box.append(h(`<div style="overflow-x:auto">${table(it.tb)}</div>`));
  box.append(h(`<div class="qtext">${it.q}</div>`));
  let sel=null, inp=null; const els=[]; let correctIdx=-1, labels=[];
  const choose=k=>{ if(els[k]&&els[k].disabled) return; sel=k; els.forEach((e,j)=>e.classList.toggle('chosen',j===k)); if(it.k==='zone') gw.querySelectorAll('polygon.ar').forEach((p,j)=>p.classList.toggle('chosen',j===k)); sub.disabled=false; SFX.play('tick'); };
  if(it.k==='zone'){ labels=it.g.areas.map(a=>a.l); correctIdx=it.a; const row=h(`<div class="dn-letters"></div>`); labels.forEach((l,k)=>{ const b=h(`<button class="opt" type="button"><span class="lt">Area</span><b>${esc(l)}</b></button>`); b.onclick=()=>choose(k); els.push(b); row.append(b); }); box.append(row);
    gw.querySelectorAll('polygon.ar').forEach((p,k)=>p.addEventListener('click',()=>choose(k))); }
  else if(it.k==='cell'){ const t=it.tb; correctIdx=it.a[0]*2+it.a[1]; const tb=h(`<div style="overflow-x:auto"><table class="dn-mtx"><tr><th></th><th>${esc(t.h[1])}</th><th>${esc(t.h[2])}</th></tr>${t.r.map(r=>`<tr><th class="rw">${esc(r[0])}</th><td></td><td></td></tr>`).join('')}</table></div>`);
    t.r.forEach((r,ri)=>[1,2].forEach(ci=>{ const b=h(`<button class="dn-cell" type="button">${esc(r[ci])}</button>`); const k=ri*2+ci-1; b.onclick=()=>choose(k); els[k]=b; tb.querySelectorAll('tr')[ri+1].children[ci].append(b); })); box.append(tb); }
  else if(it.o){ const opts=shuffle(it.o); correctIdx=opts.indexOf(it.o[0]); const w=h(`<div class="opts" style="display:flex;flex-direction:column;gap:8px"></div>`); opts.forEach((t,k)=>{ const b=h(`<button class="opt" type="button"><span class="lt">(${'ABCDE'[k]})</span><span></span></button>`); b.lastChild.innerHTML=t; b.onclick=()=>choose(k); els.push(b); w.append(b); }); box.append(w); }
  else { const nn=h(`<div class="numin">${it.pre?`<b>${esc(it.pre)}</b>`:''}<input inputmode="${it.a<0?'text':'decimal'}" aria-label="Your answer" placeholder="Answer">${it.unit?`<span>${esc(it.unit)}</span>`:''}</div>`); inp=nn.querySelector('input'); inp.oninput=()=>{ sub.disabled=!inp.value.trim(); }; inp.onkeydown=e=>{ if(e.key==='Enter'&&!sub.disabled) sub.click(); }; box.append(nn); }
  const act=h(`<div class="row"><button class="btn" type="button" disabled>Submit</button></div>`); const sub=act.firstChild; box.append(act);
  const hint=h(`<div class="fb no" hidden></div>`); box.append(hint);
  sub.onclick=()=>{ if(sub.disabled) return; tries++; if(ms==null) ms=Date.now()-T0; const ok=inp?numOk({a:it.a,tol:it.tol},inp.value.replace(/[−–]/g,'-')):sel===correctIdx;
    if(!ok&&tries===1){ if(inp){ inp.classList.add('no'); inp.select(); } else { els[sel].classList.remove('chosen'); els[sel].classList.add('no'); els[sel].disabled=true; if(it.k==='zone') gw.querySelectorAll('polygon.ar')[sel].classList.add('no'); sel=null; }
      sub.disabled=true; $('.tries',box).textContent='Try 2 of 2'; const L0=line(false); hint.hidden=false; hint.innerHTML=`<b class="t">${esc(L0)} Not quite.</b>Think it through again and try once more.`; SFX.play('no',L0); cheer(false,L0); noteAnswer(false); return; }
    hint.hidden=true; act.hidden=true;
    if(inp){ inp.disabled=true; inp.classList.remove('no'); inp.classList.add(ok?'ok':'no'); } else { els.forEach((e,j)=>{ e.disabled=true; e.classList.remove('chosen'); if(j===correctIdx) e.classList.add('ok'); }); if(!ok&&els[sel]) els[sel].classList.add('no');
      if(it.k==='zone') gw.querySelectorAll('polygon.ar').forEach((p,j)=>{ p.classList.remove('chosen'); if(j===correctIdx) p.classList.add('ok'); }); }
    const second=tries>1; const L1=line(ok); SFX.play(ok?'ok':'no',L1); cheer(ok,L1); noteAnswer(ok,second);
    const ans=inp?`${it.pre||''}${fmt(it.a)}${it.unit?' '+it.unit:''}`:'';
    finish({ok,second,ms},`<b class="t">${ok?(second?`${esc(L1)} Correct on the second try.`:`${esc(L1)} Correct!`):`${esc(L1)} Still not it.`}</b>${ok?'':(inp?`The answer is <b>${esc(ans)}</b>. `:'The right answer is in green. ')}${it.w||''}`,ok); };
  o.onShow&&o.onShow();
}); }

/* ---------- points ---------- */
function points(r1,r2,bonus,onTime,streak){ const base=r1*10+r2*5, fin=20; if(!onTime) return {pts:Math.round((base+fin+bonus)/2),rows:[['Answers',base],['Finished',fin],['Game bonus',bonus],['Make-up (half points)',-Math.round((base+fin+bonus)/2)]]};
  const st=Math.min(10,2*Math.max(0,streak)); return {pts:base+fin+bonus+10+st,rows:[['Answers',base],['Finished',fin],['Game bonus',bonus],['On time',10]].concat(st?[[`Streak bonus (${streak} in a row)`,st]]:[])}; }

/* ---------- play a Do Now ---------- */
async function play(app,day){
  const gm=GAMES[day.game]; const prior=rec(day.d); const practice=!!prior; const onTime=isOnTime(day.d); const run=((ST().run||{})[day.d]||[]).slice();   // first answers so far, so a refresh isn't a fresh start
  app.append(h(`<div class="row" style="justify-content:space-between"><a class="btn ghost sm" href="#/donow">← Do Now</a><span class="small">${fmtP(day)} · ${esc(day.topic)}</span></div>`));
  const intro=h(`<div class="card dn-intro" style="margin-top:12px"><span class="e">${gm.icon}</span><div class="stack" style="gap:6px"><h2>${esc(gm.name)}</h2><div>${esc(gm.how)}</div>
    <div class="small">${day.items.length} questions (about 15 minutes) · Submit each answer · miss it and you get a second try · click <b>Next</b> when you’re ready.</div>
    <div class="small">${practice?'🔁 You already finished this Do Now, so this replay is practice (no new points).':onTime?'⏰ On time! Finish before the next Do Now drops for the on-time and streak bonus.':'🩹 Make-up: you can still finish this one for half points on the leaderboard. Skins are only for on-time finishes.'}</div>${run.length&&!practice?`<div class="small">↩️ You started this one already. Your first answers to questions 1–${run.length} are saved and still count.</div>`:''}${!practice&&onTime&&prize(day)?`<div class="small">${prize(day)}</div>`:''}
    <div class="small" style="color:var(--bad);font-weight:700">👀 Stay on this tab! Ms. Mack can see every time you leave, and each switch costs 5 points.</div><div class="row"><button class="btn gold" type="button">Start ▶</button></div></div></div>`); app.append(intro);
  await new Promise(r=>intro.querySelector('.btn.gold').onclick=r); intro.remove(); SFX.play('pop');
  const s={streak:0,n:day.items.length,k:6/day.items.length}; gm.init(s);
  const lay=h(`<div class="dn-play"><div class="dn-scene"><div class="hud"></div><div class="dn-focus"></div><div class="body"></div></div><div class="dn-q"></div></div>`); app.append(lay);
  const scEl=$('.dn-scene',lay), qEl=$('.dn-q',lay);
  const draw=()=>{ $('.hud',scEl).innerHTML=avatar(avStr(),34)+gm.hud(s); $('.body',scEl).innerHTML=gm.scene(s); }; 
  // tab-switch watch: every time the page is hidden during a Do Now counts as a switch (−5 points)
  const F={n:0,secs:0,at:0}; const fb=$('.dn-focus',scEl);
  const focusBar=()=>{ fb.className='dn-focus'+(F.n?' bad':''); fb.innerHTML=`<span>👀 Stay on this tab</span><span>Tab switches: ${F.n}${F.n&&!practice?` (−${5*F.n} pts)`:''}</span>`; };
  const onVis=()=>{ if(document.visibilityState==='hidden'){ F.at=Date.now(); return; } if(!F.at) return; const secs=Math.max(1,Math.round((Date.now()-F.at)/1000)); F.at=0; F.n++; F.secs+=secs; focusBar();
    toast(`<span class="tbadge">👀</span><span><b>You left the Do Now tab</b><br><span class="small">Away ${secs} s.${practice?'':' −5 points.'} Ms. Mack can see this.</span></span>`); SFX.play('no','Gotta lock in.');
    const stu=student(); if(stu&&SHEET()&&!TEACHER) sheetPost({action:'leave',cls:stu.cls,name:stu.name,pin:stu.pin,date:day.d,secs},true).catch(()=>{}); };
  const stopWatch=()=>{ document.removeEventListener('visibilitychange',onVis); window.removeEventListener('hashchange',stopWatch); };
  document.addEventListener('visibilitychange',onVis); window.addEventListener('hashchange',stopWatch);
  draw(); focusBar();
  const res=[];
  for(let i=0;i<day.items.length;i++){ const it=day.items[i];
    const r=await ask(qEl,it,i,day.items.length,{ onShow:()=>gm.show&&gm.show(s,it), onResult:r=>{ if(!practice){ if(run[i]!=null){ r.ok=run[i]>0; r.second=run[i]===2; } else { run[i]=r.ok?(r.second?2:1):0; const st=ST(); (st.run=st.run||{})[day.d]=run; saveG(); } } s.streak=r.ok&&!r.second?s.streak+1:0; const p=gm.result(s,r,it); draw(); if(p) pop(scEl,p.t,p.bad); } });
    res.push(r); if(gm.interlude&&r.ok&&!(it.k==='match')) await gm.interlude(s,r,qEl,draw); window.scrollTo({top:0,behavior:'smooth'}); }
  stopWatch(); const end=gm.end(s); const r1=res.filter(r=>r.ok&&!r.second).length, r2=res.filter(r=>r.ok&&r.second).length, n=res.length;
  const stPrev=streakNow(); const sc=points(r1,r2,end.bonus,onTime,onTime?stPrev:0); if(F.n){ const cut=Math.min(sc.pts,5*F.n); sc.rows.push([`Left the tab ${F.n}×`,-cut]); sc.pts-=cut; }
  lay.remove();
  if(!practice){ const st=ST(); st.days[day.d]={pts:sc.pts,r1,r2,n,bonus:end.bonus,onTime,leaves:F.n,at:Date.now(),game:day.game,res:res.map(r=>r.ok?(r.second?2:1):0)}; st.games[day.game]=(st.games[day.game]||0)+1; if(st.run) delete st.run[day.d]; saveG();
    gainXP(sc.pts-(r1*10+r2*5)); award('dn1'); if(r1===n) award('dnperfect'); if(!onTime) award('dnmakeup'); const sk=streakNow(); if(sk>=3) award('dn3'); if(sk>=10) award('dn10'); if(total()>=500) award('dn500'); if(ORDER.every(g=>st.games[g])) award('dnall');
    logResult({course:'micro',unit:'Do Now',id:'donow-'+day.d,title:`Do Now ${day.d}`,kind:'donow',pct:Math.round(100*(r1+r2*.5)/n),points:sc.pts,total:n});
  }
  if(r1>=n-1) party();
  const stu0=student()||TEACHER; const sent=h(`<p class="small sent" role="status"></p>`);
  app.append(h(`<div class="card dn-res" style="margin-top:14px"><div>${avatar(avStr(),84)}</div><h2>${practice?'Practice round done!':'Do Now complete!'}</h2><p>${esc(end.line)}</p>${end.extra||''}
    <div class="pts">${practice?r1+r2:sc.pts}</div><div class="small">${practice?`right out of ${n} (practice, no new points)`:'Do Now points'}</div>
    ${practice?'':`<table class="dn-break">${sc.rows.map(r=>`<tr><td>${esc(r[0])}</td><td>${r[1]>0?'+':''}${r[1]}</td></tr>`).join('')}<tr><td><b>Total</b></td><td>${sc.pts}</td></tr></table>`}
    <div class="small">${r1} right on the first try · ${r2} on the second try · ${n-r1-r2} missed${F.n?` · 👀 left the tab ${F.n}× (${F.secs} s away)`:' · 👀 never left the tab'}</div>
    ${!practice&&onTime&&prize(day)?`<p class="small">${prize(day)}<br>${stu0?`Winners are announced on your Do Now page after this one closes on ${fmtD(closes(day.d),1)}.`:''}</p>`:''}
    <div class="row" style="justify-content:center;margin-top:12px"><a class="btn gold" href="#/donow">See my Do Now page and leaderboard →</a><a class="btn ghost" href="#/donow/review/${day.d}">Review answers</a></div></div>`));
  const stu=student(); if(!practice&&stu&&SHEET()&&!TEACHER){ $('.dn-res .pts',app).nextElementSibling.after(sent); sent.textContent='Sending your score…'; const p=player();
    sendScore({action:'donow',cls:stu.cls,name:stu.name,pin:stu.pin,date:day.d,game:day.game,pts:sc.pts,right:r1+r2,n,late:!onTime,leaves:F.n,nick:p&&p.nick||''},t=>{ sent.textContent=t; }); }
}

/* ---------- review a finished Do Now ---------- */
function review(app,day){ const r=rec(day.d);
  app.append(h(`<div class="row" style="justify-content:space-between"><a class="btn ghost sm" href="#/donow">← Do Now</a><a class="btn ghost sm" href="#/donow/play/${day.d}">🔁 Replay for practice</a></div>`));
  app.append(h(`<div class="card" style="margin-top:12px"><h2>${GAMES[day.game].icon} ${fmtP(day)}: ${esc(day.topic)}</h2>${day.obj?`<div class="small">🎯 ${esc(day.obj)}</div>`:''}<div class="small">${r?`You earned ${r.pts} points · ${r.r1} first try, ${r.r2} second try${r.onTime?' · on time':' · make-up'}`:'You haven’t played this one yet.'}</div></div>`));
  day.items.forEach((it,k)=>{ const s=r&&r.res?r.res[k]:null; const mark=s===1?'✅':s===2?'🟡':s===0?'❌':'•';
    let ans=''; if(it.k==='match') ans=it.pairs.map(p=>`<b>${esc(p[0])}</b>: ${esc(p[1])}`).join('<br>'); else if(it.k==='zone') ans=`Area ${esc(it.g.areas[it.a].l)}`; else if(it.k==='cell') ans=esc(it.tb.r[it.a[0]][it.a[1]+1])+` (${esc(it.tb.r[it.a[0]][0])}, ${esc(it.tb.h[it.a[1]+1])})`; else if(it.o) ans=it.o[0]; else ans=esc(`${it.pre||''}${fmt(it.a)}${it.unit?' '+it.unit:''}`);
    app.append(h(`<div class="card stack" style="margin-top:10px"><div class="small">${mark} Question ${k+1}${it.rv?` · 🔁 ${esc(it.rv)}`:''}</div>${it.g?graph(it.g):''}${it.tb?`<div style="overflow-x:auto">${table(it.tb)}</div>`:''}<div class="qtext">${it.q}</div><div class="fb ok"><b class="t">Answer</b>${ans}${it.w?`<div style="margin-top:6px">${it.w}</div>`:''}</div></div>`)); });
}

/* ---------- leaderboard (Google Sheet), with sample data in teacher preview ---------- */
const SAMPLE_SW=[['Zaid H.','BLOCK 4',9,412,3],['Ethan W.','BLOCK 5',7,198,1],['Karim B.','BLOCK 4',5,96,2],['Sofia R.','BLOCK 2',4,61,0],['Rayan T.','BLOCK 5',2,25,1],['Mia P.','BLOCK 2',1,8,0]].map(r=>({nick:r[0],cls:r[1],n:r[2],secs:r[3],today:r[4]}));
const SAMPLE={rows:[['Aisha K.','BLOCK 4',412,5,'falcon:star'],['Omar S.','BLOCK 2',398,5,'camel:2026-12-09'],['Lena M.','BLOCK 7',377,5,'unicorn:2027-01-06'],['Rayan T.','BLOCK 5',361,4,'robot:2027-01-04'],['Mia P.','BLOCK 2',344,5,'cat:star'],['Zaid H.','BLOCK 4',330,4,'tiger:'],['Noor A.','BLOCK 7',302,4,'owl:2027-01-11'],['Ethan W.','BLOCK 5',287,4,'frog:'],['Sofia R.','BLOCK 2',265,3,'panda:'],['Karim B.','BLOCK 4',241,3,'lion:']].map(r=>({nick:r[0],cls:r[1],pts:r[2],days:r[3],av:r[4]})),
  teams:[{cls:'BLOCK 4',pts:5210,avg:208},{cls:'BLOCK 2',pts:4980,avg:199},{cls:'BLOCK 7',pts:4655,avg:194},{cls:'BLOCK 5',pts:4320,avg:180}]};
async function board(scope,date){ if(!SHEET()) return null; try{ const r=await fetch(`${SHEET()}?action=dntop&cls=${encodeURIComponent(scope==='mine'?myCls():'ALL')}${date?`&date=${date}`:''}`); const j=await r.json(); if(j.ok&&j.rows) return j; }catch(e){} return null; }
function lbCard(){ const c=h(`<div class="card"><div class="row" style="justify-content:space-between"><b style="font-family:var(--display);font-size:20px">🏆 Do Now leaderboard</b><span class="row"><button class="btn gold sm" data-s="mine" type="button">My class</button><button class="btn ghost sm" data-s="all" type="button">All classes</button><button class="btn ghost sm" data-s="team" type="button">Block vs Block</button></span></div><div class="row when" style="margin-top:8px"><button class="btn gold sm" data-w="day" type="button">This Do Now</button><button class="btn ghost sm" data-w="season" type="button">Season</button></div><div class="lbx" style="margin-top:8px"><div class="small">Loading…</div></div><div class="small" style="margin-top:6px">“This Do Now” counts on-time scores only and decides the skins. “Season” adds up every Do Now. Names show your leaderboard nickname, or your first name and last initial.</div></div>`);
  const box=$('.lbx',c);
  const cur=current(); let scope='mine', when=cur&&!cur.arch?'day':'season', turn=0;
  const load=async()=>{ const sc=scope, mine=++turn; $('.when',c).hidden=sc==='team'||!cur||cur.arch; const date=sc!=='team'&&when==='day'?cur.d:''; box.innerHTML='<div class="small">Loading…</div>'; let j=await board(sc==='team'?'all':sc,date), sample=false; if(mine!==turn) return;
    if(j&&date&&j.date!==date) j=null;   // the class script is older than this page
    if(!j){ if(!TEACHER){ box.innerHTML='<p class="small">The Do Now leaderboard turns on when Ms. Mack updates the gradebook. Your points are saved and will show up.</p>'; return; } j=SAMPLE; sample=true; }
    const meNick=showName();
    if(sc==='team'){ const mx=Math.max(1,...j.teams.map(t=>t.pts)); box.innerHTML=j.teams.map((t,k)=>`<div class="dn-team ${t.cls===myCls()?'mine':''}"><b>${['🥇','🥈','🥉'][k]||''} ${esc(pretty(t.cls))}</b><span class="bar"><i style="width:${Math.round(100*t.pts/mx)}%"></i></span><span class="small">${t.pts.toLocaleString()} pts<br>${t.avg} avg</span></div>`).join('')+`<div class="small">Team score = every student’s Do Now points. Average per student keeps it fair for smaller blocks.</div>`; }
    else { const rows=(sc==='mine'&&sample?j.rows.filter(r=>r.cls===myCls()):j.rows).slice(0,15); let last=null, pl=0; const place=rows.map((x,k)=>{ if(x.pts!==last){ last=x.pts; pl=k+1; } return pl; }); const cut=date?place.filter(p=>p<=10).length:0; const k0=date&&SKINS[cur.skin];
      const prizeLine=!k0?'':`<div class="small" style="margin-bottom:6px">🎁 ${fmtP(cur)} · ${sc==='mine'?`Top 10 win the <b>${esc(k0[0])}</b> skin ${k0[3]}`:`Top 10 win the sparkling <b>${STAR}</b> skin ✨`} when this Do Now closes.</div>`;
      box.innerHTML=prizeLine+(rows.length?`<table class="dn-lb"><tr><th>#</th><th>Name</th><th>Class</th><th style="text-align:right">Points</th></tr>${rows.map((x,k)=>`<tr class="${x.nick===meNick&&x.cls===myCls()?'mine':''} ${k+1===cut&&rows.length>cut?'cut':''}"><td>${['🥇','🥈','🥉'][place[k]-1]||place[k]}</td><td>${avatar(x.av,34)}${esc(x.nick)}</td><td>${esc(pretty(x.cls))}</td><td class="n">${Number(x.pts).toLocaleString()}</td></tr>`).join('')}</table>`:'<p class="small">No points here yet. Be the first!</p>'); }
    if(sample) box.insertAdjacentHTML('afterbegin','<div class="small" style="margin-bottom:6px">👩‍🏫 Preview: sample names. Students see real scores from your gradebook.</div>'); };
  const pick=(attr,set)=>c.querySelectorAll(`[${attr}]`).forEach(b=>b.onclick=()=>{ c.querySelectorAll(`[${attr}]`).forEach(x=>x.className='btn ghost sm'); b.className='btn gold sm'; set(b); load(); });
  pick('data-s',b=>{ scope=b.dataset.s; }); pick('data-w',b=>{ when=b.dataset.w; });
  load(); return c; }

function swCard(){ const c=h(`<div class="card" style="margin-top:14px;border-color:var(--bad)"><div class="row" style="justify-content:space-between"><b style="font-family:var(--display);font-size:20px">👀 Tab-switch report <span class="small">(teacher only)</span></b><span class="row"><button class="btn gold sm" data-s="today" type="button">Today</button><button class="btn ghost sm" data-s="season" type="button">Season</button></span></div><div class="swx" style="margin-top:8px"><div class="small">Loading…</div></div><div class="small" style="margin-top:6px">Counts every time a student leaves the Do Now tab (another tab, app or window). Each switch costs them 5 points. It refreshes every 20 seconds. Full log: the “Tab switches” tab in your gradebook.</div></div>`);
  const box=$('.swx',c); let scope='today';
  const load=async()=>{ if(!c.isConnected){ clearInterval(iv); return; } let j=await board('all'), sample=false; let rows=j&&j.switches; if(!rows){ rows=SAMPLE_SW; sample=true; }
    rows=rows.filter(r=>scope==='season'?r.n>0:r.today>0).sort((a,b)=>scope==='season'?b.n-a.n:b.today-a.today).slice(0,20);
    box.innerHTML=(sample?'<div class="small" style="margin-bottom:6px">Preview: sample names. Real switches show up once the gradebook script is updated.</div>':'')+(rows.length?`<table class="dn-lb"><tr><th>#</th><th>Student</th><th>Class</th><th style="text-align:right">${scope==='season'?'Switches':'Today'}</th><th style="text-align:right">Time away</th></tr>${rows.map((x,k)=>`<tr><td>${k+1}</td><td>${esc(x.nick)}</td><td>${esc(pretty(x.cls))}</td><td class="n">${scope==='season'?x.n:x.today}</td><td class="n">${Math.floor(x.secs/60)}m ${x.secs%60}s</td></tr>`).join('')}</table>`:'<p class="small">Nobody has left the tab. 🎉</p>'); };
  c.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{ c.querySelectorAll('[data-s]').forEach(x=>x.className='btn ghost sm'); b.className='btn gold sm'; scope=b.dataset.s; load(); });
  const iv=setInterval(load,20000); load(); return c; }

/* ---------- Do Now home page ---------- */
function page(app,sub,arg){
  if(!DATA.donow){ app.append(h('<div class="card">Do Now isn’t set up yet.</div>')); return; }
  sendAvatar(); if(unsent().length) flush();
  if(!AV().id&&!TEACHER){ app.append(picker(true,()=>route())); return; }   // every student picks an avatar first
  if(sub==='avatar'){ app.append(h(`<div class="row"><a class="btn ghost sm" href="#/donow">← Do Now</a></div>`)); app.append(picker(false,()=>{ location.hash='#/donow'; })); return; }
  if(sub==='review'&&dayOf(arg)&&(TEACHER||rec(arg))) return review(app,dayOf(arg));
  if((sub==='play'||sub==='review')&&dayOf(arg)){ const d=dayOf(arg); if(d.d<=today()||TEACHER) return play(app,d);   // answers stay hidden until the game is finished
    app.append(h(`<div class="card stack" style="margin-top:12px;text-align:center"><div style="font-size:54px">⏰</div><h2>This Do Now opens ${fmtD(d.d,1)}</h2><p>${GAMES[d.game].icon} ${esc(GAMES[d.game].name)} · ${esc(d.topic)}</p><div class="row" style="justify-content:center"><a class="btn gold" href="#/donow">Play the latest Do Now →</a></div></div>`)); return; }
  const t=today(), cur=current(), nx=nextDay(t), all=D().days;
  const top=h(`<div class="row" style="justify-content:space-between"><a class="btn ghost sm" href="#/">← Home</a></div>`); app.append(top);
  if(TEACHER){ const sel=h(`<label class="small row" style="gap:6px">👩‍🏫 Preview as if today is <select>${['',...all.map(d=>d.d)].map(d=>`<option value="${d}" ${(SS.getItem('dn-today')||'')===d?'selected':''}>${d?fmtD(d):'Real date ('+fmtD(dayKey())+')'}</option>`).join('')}</select></label>`);
    sel.querySelector('select').onchange=e=>{ if(e.target.value) SS.setItem('dn-today',e.target.value); else SS.removeItem('dn-today'); route(); }; top.append(sel); }
  // hero: the newest Do Now is the most visible thing on the page
  if(!cur){ const first=all[0]; const days=Math.ceil((new Date(first.d+'T00:00:00')-new Date(t+'T00:00:00'))/864e5);
    app.append(h(`<div class="dn-hero" style="margin-top:12px"><span class="gi">⏳</span><span class="kick">☀️ Daily Do Now</span><h2>Do Nows start ${fmtD(first.d,1)}</h2><p>${days} day${days===1?'':'s'} to go. Every class you’ll start with a new 15-minute game that practices your homework notes, reviews earlier units and gets you ready for that day’s objective. Earn points, badges and bragging rights for your block.</p><p class="small" style="color:#fff">First up: ${GAMES[first.game].icon} ${esc(GAMES[first.game].name)} · ${esc(first.topic)}</p></div>`)); }
  else { const r=rec(cur.d), g=GAMES[cur.game], isToday=cur.d===t;
    app.append(h(`<div class="dn-hero" style="margin-top:12px"><span class="gi">${g.icon}</span><span class="kick">☀️ ${isToday||cur.d2===t?'Today’s Do Now':'Latest Do Now'} · ${fmtP(cur)}</span><h2>${esc(g.name)}</h2><p><b>${esc(cur.topic)}</b></p>${cur.obj?`<p>🎯 <b>Today’s objective:</b> ${esc(cur.obj)}</p>`:''}${cur.hw?`<p>📝 <b>Practice for your homework notes:</b> ${esc(cur.hw)}</p>`:''}
      <div class="row">${r?`<span class="done">✅ Done · ${r.pts} points</span><a class="btn ghost" href="#/donow/review/${cur.d}">Review answers</a><a class="btn ghost" href="#/donow/play/${cur.d}">🔁 Replay for practice</a>`:`<a class="btn gold" href="#/donow/play/${cur.d}">Play now ▶</a><span class="small" style="color:#fff">${cur.items.length} questions · about 15 minutes</span>`}</div>${!r&&isOnTime(cur.d)&&prize(cur)?`<p class="small" style="color:#fff;margin-top:10px">${prize(cur)}</p>`:''}
      ${nx?`<p class="small" style="color:#fff;margin-top:10px">Next Do Now: ${fmtP(nx)} · ${GAMES[nx.game].icon} ${esc(GAMES[nx.game].name)}</p>`:''}</div>`)); }
  // avatar, and any skins won since the last visit
  const meC=h(`<div class="card dn-me"><span class="p"></span><div class="tx"><b style="font-family:var(--display);font-size:20px">${esc(showName())}</b><div class="small k"></div></div><a class="btn ghost sm" href="#/donow/avatar">Change avatar or skin</a></div>`);
  const drawMe=()=>{ const skins=Object.keys(AV().won).filter(d=>AV().won[d].c).length; $('.p',meC).innerHTML=avatar(avStr(),72); $('.k',meC).textContent=`${skins} skin${skins===1?'':'s'} won${starCount()?` · ✨ ${STAR} ${starCount()} time${starCount()===1?'':'s'}`:''}`; }; drawMe(); app.append(meC);
  settle().then(wins=>{ if(!wins.length||!meC.isConnected) return; drawMe(); party(); SFX.play('unlock');
    wins.forEach(d=>{ const w=AV().won[d], k=skinOf(d), wear=w.a?'star':d; const c=h(`<div class="card dn-win">${avatar(`${AV().id}:${wear}`,84)}<div style="flex:1;min-width:220px"><h3>${w.a?`✨ You’re an ${STAR}!`:'🎉 You won a new skin!'}</h3><div>${fmtP(dayOf(d))} Do Now: ${w.c?`#${w.c} in ${esc(pretty(myCls()))}${k?`, so the <b>${esc(k[0])}</b> skin is yours`:''}.`:''}${w.a?` #${w.a} of all classes combined, so you can wear the sparkling ${STAR} skin.`:''}</div></div><button class="btn gold" type="button">Wear it</button></div>`);
      c.querySelector('button').onclick=e=>{ AV().skin=wear; saveG(); sendAvatar(); drawMe(); e.target.textContent='Looking good!'; e.target.disabled=true; }; meC.before(c); }); });
  // my stats
  const rel=released().filter(d=>!d.arch), doneN=rel.filter(d=>rec(d.d)).length, missed=rel.filter(d=>!rec(d.d)&&d!==cur).length;
  app.append(h(`<div class="dn-stats"><div class="dn-stat"><div class="n">${total().toLocaleString()}</div><div class="l">Do Now points this season</div></div><div class="dn-stat"><div class="n">🔥 ${streakNow()}</div><div class="l">On-time streak</div></div><div class="dn-stat"><div class="n">${doneN} / ${rel.length}</div><div class="l">Do Nows finished</div></div><div class="dn-stat"><div class="n">${DN_BADGES.filter(b=>G.badges[b[0]]).length} / ${DN_BADGES.length}</div><div class="l">Do Now badges</div></div></div>`));
  if(missed) app.append(h(`<div class="tipbox" style="margin-top:12px"><img src="avatar.svg" alt=""><div><b>Ms. Mack's tip:</b> You have ${missed} missed Do Now${missed===1?'':'s'}. Make-ups still earn half points, so scroll down and grab them.</div></div>`));
  const cols=h(`<div class="dn-cols"></div>`); cols.append(lbCard());
  cols.append(h(`<div class="card"><b style="font-family:var(--display);font-size:20px">🎖️ Do Now badges</b><div class="dn-badges">${DN_BADGES.map(b=>`<div class="dn-bdg ${G.badges[b[0]]?'on':''}" title="${esc(b[3])}"><span class="e">${b[1]}</span>${esc(b[2])}</div>`).join('')}</div><div class="small" style="margin-top:8px">How points work: 10 per first-try answer, 5 per second try, +20 for finishing, up to +20 game bonus, +10 on time, +2 per streak day (max +10). Make-ups earn half. Points also count as XP for your level.</div></div>`));
  app.append(cols);
  if(TEACHER) app.append(swCard());
  // every Do Now, grouped by unit; future ones locked
  const hist=h(`<div style="margin-top:18px"><h3>📅 My Do Nows</h3></div>`); const UN={mock:'Mock exam review'}; const units=[...new Set(all.map(d=>d.u))]; const openU=cur?cur.u:units[0];
  units.forEach(u=>{ const ds=all.filter(d=>d.u===u), old=ds.every(d=>d.arch); const box=h(`<details class="dn-unit" ${u===openU?'open':''}><summary>${esc(UN[u]||'Unit '+u)} <span class="small">${ds.filter(d=>rec(d.d)).length} of ${ds.length} finished${old?' · extra practice, half points':''}</span></summary><div class="dn-days"></div></details>`); const grid=$('.dn-days',box);
    ds.forEach(d=>{ const r=rec(d.d), g=GAMES[d.game], fut=d.d>t, isCur=cur&&d.d===cur.d;
      const st=fut?'🔒 Opens '+fmtD(d.d):r?`✅ ${r.pts} pts · ${r.r1+r.r2}/${r.n} right${r.onTime?'':' (make-up)'}`:isCur?'⭐ Play now':d.arch?'▶ Play for ½ points':'🩹 Missed · make up for ½ points';
      const href=fut&&!TEACHER?'':r?`#/donow/review/${d.d}`:`#/donow/play/${d.d}`;
      grid.append(h(`<a class="dn-day ${fut?'lock':r?'done':isCur?'today':d.arch?'':'miss'}" ${href?`href="${href}"`:'aria-disabled="true"'}><span class="small">${fmtP(d)}</span><span class="e">${g.icon}</span><b>${esc(g.name)}</b><span class="small">${esc(d.topic)}</span><span class="st">${st}</span></a>`)); }); hist.append(box); });
  app.append(hist);
  app.append(h(`<div class="card" style="margin-top:18px"><b>🎮 Game rotation</b> <span class="small">10 games take turns, so each game comes back only every few weeks.</span><div class="dn-games">${ORDER.map(k=>`<div class="dn-game ${ST().games[k]?'on':''}"><span class="e">${GAMES[k].icon}</span><span><b>${esc(GAMES[k].name)}</b><br><span class="small">${ST().games[k]?`Played ${ST().games[k]}×`:'Not yet'}</span></span></div>`).join('')}</div></div>`));
}

/* ---------- home page banner ---------- */
function banner(){ if(!DATA.donow) return h('<span hidden></span>'); const cur=current(), t=today();
  if(!cur){ const f=D().days[0]; return h(`<a class="dn-banner" href="#/donow"><span class="ic">☀️</span><span><b>Daily Do Now starts ${fmtD(f.d,1)}</b><span class="small" style="color:#fff">A new review game every class. Points, badges and a leaderboard.</span></span><span class="go">Sneak peek →</span></a>`); }
  const r=rec(cur.d), g=GAMES[cur.game];
  if(!AV().id&&!TEACHER) return h(`<a class="dn-banner" href="#/donow"><span class="ic">🦊</span><span><b>Choose your avatar</b><span class="small" style="color:#fff">Pick one, then play the latest Do Now. The top 10 in each class win a new skin.</span></span><span class="go">Choose →</span></a>`);
  return h(`<a class="dn-banner" href="#/donow${r?'':'/play/'+cur.d}"><span class="ic">${g.icon}</span><span><b>${cur.d===t||cur.d2===t?'Today’s':'Latest'} Do Now: ${esc(g.name)}</b><span class="small" style="color:#fff">${fmtP(cur)} · ${esc(cur.topic)}${r?` · ✅ ${r.pts} points`:''}</span></span><span class="go">${r?'My Do Nows →':'Play now ▶'}</span></a>`); }

window.DN={page,banner,GAMES,ORDER};
})();
