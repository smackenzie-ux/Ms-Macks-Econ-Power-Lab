/* =====================================================================
   Christmas decorations + holiday puns for the Micro Power Lab (Ms. Mack)
   Shows Dec 1 to Jan 6 each year, then switches itself off.
   Add ?xmas=1 to the page address to see it any day, ?xmas=0 to hide it.
   To remove for good: delete the <script src="xmas.js"> line in index.html.
   Puns: edit the PUNS list below (one line each).
   ===================================================================== */
(function(){
  'use strict';
  const q = location.search, now = new Date(), m = now.getMonth(), d = now.getDate();
  const inSeason = m === 11 || (m === 0 && d <= 6);
  if (/[?&]xmas=0/.test(q) || (!inSeason && !/[?&]xmas=1/.test(q))) return;
  const still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg';

  /* ---------- Ms. Mack's holiday puns ---------- */
  const PUNS = [
    'Rudolph is a monopolist. A glowing red nose is one serious barrier to entry.',
    'Santa’s workshop hit diminishing marginal returns. Elf number 50 just stands around singing carols.',
    'Frosty’s demand is super elastic. Raise the temperature one degree and he melts away.',
    'Santa ignores sunk costs. Last year’s coal is last year’s coal.',
    'The Grinch is a classic free rider: he wants the roast beast but won’t chip in for it.',
    'My favorite market structure this time of year? Perfect compe-tinsel.',
    'Hot cocoa and marshmallows: complements so good they should be illegal.',
    'Every family ends up with exactly one fruitcake, no matter the price. Perfectly inelastic supply.',
    'Rudolph’s red nose is product differentiation. That’s monopolistic competition, baby.',
    'Why did the reindeer cartel fall apart? Rudolph kept cheating on the agreed light output.',
    'The North Pole is a natural monopoly: one giant workshop serves the whole world at the lowest ATC.',
    'Your neighbor’s Christmas lights are a positive externality. Their electric bill is not.',
    'Elf on the Shelf: proof that monitoring costs are real.',
    'Ugly sweater prices crash on December 26. Demand shifted left, and so did my dignity.',
    'A snow day is free? Not if you have to shovel. Opportunity cost, friends.',
    'Santa earns zero economic profit in the long run. The cookies are implicit revenue though.',
    'Third slice of pie: diminishing marginal utility. Fourth slice: me ignoring the data.',
    'Gift you wanted under the tree? Allocative efficiency. Socks again? Deadweight loss.',
    'Santa’s naughty list is a barrier to entry. Behave and the market opens right up.',
    'Santa sets output where Merry Revenue = Merry Cost.',
    'Why did the elves vote for a minimum wage? They wanted a price floor under their candy canes.',
    'The 10th Christmas cookie still tastes good. My marginal utility is just being dramatic.',
    'Mrs. Claus says the sleigh has high fixed costs, so Santa spreads them over a LOT of chimneys.',
    'Re-gifting is just a really efficient secondary market.',
    'Wrapping paper: positive marginal utility for 3 seconds, then a pile of total cost on the floor.'
  ];
  const pick = n => PUNS.slice().sort(() => Math.random() - .5).slice(0, n);

  /* ---------- styles ---------- */
  const css = `
.xm-av{position:relative; display:inline-block; flex:none; line-height:0}
.gate .xm-av{align-self:center; margin:0 auto}
.gate .xm-av img{margin:0 !important}
.xm-av .xm-hat{width:74%; height:auto; left:-4%; top:-38%; transform:rotate(-16deg)}
.xm-hat{position:absolute; pointer-events:none; overflow:visible}
.xm-uni{position:relative; display:inline-block}
.xm-uni .xm-hat{width:.78em; height:.62em; left:.14em; top:-.36em; transform:rotate(-14deg)}
.unis span.xm-uni{position:absolute}
.parade .u.xm-uni .xm-hat{left:.16em; top:-.34em}
.xm-lights{position:relative; height:34px; margin:0 -8px 2px; pointer-events:none}
.xm-lights svg{display:block; width:100%; height:34px; overflow:visible}
.xm-bulb{transform-box:fill-box; transform-origin:50% 0}
.xm-glow{animation:xmTwinkle 1.6s ease-in-out infinite alternate}
@keyframes xmTwinkle{0%{opacity:1} 100%{opacity:.35}}
.xm-snow{position:fixed; inset:0; z-index:-1; pointer-events:none; overflow:hidden}
.xm-snow i{position:absolute; top:-30px; font-style:normal; color:#8fbbe3; opacity:.7; animation:xmFall linear infinite}
@keyframes xmFall{to{transform:translate(var(--sx,20px),110vh) rotate(260deg)}}
.xm-greet{display:inline-flex; align-items:center; gap:6px; margin-top:6px; padding:3px 10px 3px 8px; border-radius:999px;
  font-family:var(--body); font-size:13px; font-weight:700; color:#fff; background:#c8283a;
  box-shadow:0 2px 0 #8f1626; background-image:repeating-linear-gradient(-45deg, rgba(255,255,255,.14) 0 6px, transparent 6px 12px)}
.xm-greet b{color:#ffe7a8}
.xm-holly{position:absolute; width:34px; height:28px; top:-12px; right:12px; pointer-events:none; z-index:1}
.course{position:relative}
.xm-pun{position:relative; margin-top:16px; display:flex; gap:14px; align-items:center; padding:14px 16px 14px 14px; border-radius:16px;
  background:#1f6f4a; color:#fff; border:3px dashed #f2c14e; box-shadow:0 4px 0 #134a30}
.xm-pun .xm-ic{font-size:36px; line-height:1; flex:none}
.xm-pun .xm-txt{flex:1; min-width:0}
.xm-pun b{font-family:var(--display); font-size:17px; color:#ffe7a8; display:block; margin-bottom:2px}
.xm-pun .xm-line{font-size:16px; line-height:1.4}
.xm-pun button{flex:none; border:0; border-radius:999px; padding:8px 14px; font:700 14px var(--body); background:#c8283a; color:#fff; cursor:pointer; box-shadow:0 2px 0 #8f1626}
.xm-pun button:hover{filter:brightness(1.08)}
.xm-pun button:focus-visible{outline:3px solid #ffe7a8; outline-offset:2px}
.hd.xm-hd{color:#8f1626}
@media (max-width:560px){ .xm-lights{height:26px} .xm-lights svg{height:26px} .xm-greet{font-size:12px} .xm-pun{flex-wrap:wrap} .xm-pun .xm-txt{flex-basis:calc(100% - 52px)} .xm-pun button{margin-left:50px} }
@media (prefers-reduced-motion: reduce){ .xm-glow{animation:none} .xm-snow{display:none} }
@media print{ .xm-lights,.xm-snow,.xm-hat,.xm-greet,.xm-holly,.xm-pun{display:none !important} }
`;
  const st = document.createElement('style'); st.id = 'xmas-css'; st.textContent = css; document.head.append(st);

  /* ---------- Santa hat (drawn in a 100 x 80 box, brim along the bottom) ---------- */
  const HAT = `
<path d="M14 62 C18 34 38 12 64 10 C84 9 96 22 94 46 C90 36 84 30 77 30 C70 31 72 46 82 62 Z" fill="#d62839"/>
<path d="M64 10 C84 9 96 22 94 46 C90 36 84 30 77 30 C74 30 72 33 72 37 C66 24 62 16 64 10 Z" fill="#a91b2b" opacity=".55"/>
<circle cx="93" cy="50" r="9.5" fill="#fff" stroke="#d9e2ec" stroke-width="1.5"/>
<rect x="6" y="56" width="84" height="20" rx="10" fill="#fff" stroke="#d9e2ec" stroke-width="1.5"/>
<path d="M14 63 q4 -3 8 0 t8 0 t8 0 t8 0 t8 0 t8 0 t8 0 t8 0 t8 0" fill="none" stroke="#e6edf4" stroke-width="2"/>`;
  function hatSvg(){
    const s = document.createElementNS(NS, 'svg');
    s.setAttribute('viewBox', '0 0 100 80'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('class', 'xm-hat');
    s.innerHTML = HAT; return s;
  }

  /* Hat on every picture of Ms. Mack (header, tip boxes, hot takes, sign-in) */
  function hatAvatars(root){
    root.querySelectorAll('img[src="avatar.svg"]').forEach(img => {
      if (img.parentNode.classList && img.parentNode.classList.contains('xm-av')) return;
      const w = document.createElement('span'); w.className = 'xm-av';
      img.replaceWith(w); w.append(img, hatSvg());
    });
  }

  /* Hats on unicorns: the title one, the floating ones, and the parade after a win */
  function hatUni(el){
    if (!el || el.classList.contains('xm-uni') || !/🦄/.test(el.textContent)) return;
    el.classList.add('xm-uni'); el.append(hatSvg());
  }
  const h1 = document.querySelector('header.top .brand h1');
  if (h1) h1.innerHTML = h1.innerHTML.replace(/🦄/, '<span class="xm-uni">🦄</span>');
  document.querySelectorAll('header.top .xm-uni').forEach(u => u.append(hatSvg()));
  function decorUnis(){
    const unis = document.querySelector('.unis'); if (!unis || unis.dataset.xm) return;
    unis.dataset.xm = '1';
    const swap = ['❄️', '🎄', '⛄', '🎁']; let k = 0;
    unis.querySelectorAll('span').forEach(s => { if (/🦄/.test(s.textContent)) hatUni(s); else s.textContent = swap[k++ % swap.length]; });
  }
  decorUnis();

  /* String of twinkling lights across the top of the page */
  const top = document.querySelector('header.top');
  const lights = document.createElement('div'); lights.className = 'xm-lights'; lights.setAttribute('aria-hidden', 'true');
  if (top) top.before(lights);
  const COLS = ['#e63946', '#f4b400', '#2a9d6f', '#3f7fd6', '#c45cf0'];
  function drawLights(){
    const w = Math.max(320, lights.clientWidth || 900), gap = w < 560 ? 38 : 46, n = Math.ceil(w / gap) + 1;
    let wire = 'M0 4', bulbs = '';
    for (let i = 0; i < n; i++) {
      const x = i * gap, mx = x + gap / 2;
      wire += ` Q${mx} 18 ${x + gap} 4`;
      const c = COLS[i % COLS.length], delay = (i % 4) * 0.4 + (i % 3) * 0.17;
      bulbs += `<g class="xm-bulb" transform="translate(${mx} 11) rotate(${i % 2 ? 8 : -8})">
        <rect x="-3.5" y="0" width="7" height="5" rx="1.2" fill="#3d4a5c"/>
        <ellipse class="xm-glow" cx="0" cy="12" rx="9" ry="10" fill="${c}" opacity=".28" style="animation-delay:${delay}s"/>
        <ellipse cx="0" cy="12" rx="5" ry="7.5" fill="${c}"/>
        <ellipse cx="-1.6" cy="9.5" rx="1.4" ry="2.4" fill="#fff" opacity=".6"/></g>`;
    }
    lights.innerHTML = `<svg viewBox="0 0 ${w} 34" preserveAspectRatio="xMinYMin slice"><path d="${wire}" fill="none" stroke="#2f5d43" stroke-width="2"/>${bulbs}</svg>`;
  }
  drawLights();
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(drawLights, 150); });

  /* Greeting under the title */
  const sub = document.querySelector('header.top .brand .small');
  if (sub) {
    const gr = document.createElement('div'); gr.className = 'xm-greet';
    gr.innerHTML = '<span>🎄</span><span>Merry Christmas from <b>Ms. Mack</b>!</span><span>🎁</span>';
    sub.after(gr);
  }

  /* Holly on the course cards */
  const HOLLY = `<svg class="xm-holly" viewBox="0 0 60 48" aria-hidden="true">
<path d="M30 30 C22 18 10 20 3 12 C10 26 4 30 8 38 C14 32 22 36 30 30 Z" fill="#1f7a4d"/>
<path d="M30 30 C38 18 50 20 57 12 C50 26 56 30 52 38 C46 32 38 36 30 30 Z" fill="#2a9d6f"/>
<circle cx="25" cy="32" r="5.5" fill="#d62839"/><circle cx="35" cy="32" r="5.5" fill="#d62839"/><circle cx="30" cy="25" r="5.5" fill="#e63946"/>
<circle cx="28.5" cy="23.5" r="1.4" fill="#fff" opacity=".7"/></svg>`;

  /* Holiday pun card on the home page, under Ms. Mack's tip */
  let punI = Math.floor(Math.random() * PUNS.length);
  function punCard(app){
    if (app.querySelector('.xm-pun')) return;
    const tip = app.querySelector(':scope > .tipbox'), grid = app.querySelector(':scope > .grid2');
    if (!tip || !grid) return; /* only on the home page */
    const c = document.createElement('div'); c.className = 'xm-pun'; c.setAttribute('role', 'note');
    c.innerHTML = `<span class="xm-ic" aria-hidden="true">🎅</span><div class="xm-txt"><b>Ms. Mack’s holiday pun</b><div class="xm-line" aria-live="polite"></div></div><button type="button">🎁 Another pun</button>`;
    const line = c.querySelector('.xm-line'), show = () => { line.textContent = PUNS[punI % PUNS.length]; };
    show(); c.querySelector('button').onclick = () => { punI++; show(); };
    tip.after(c);
  }

  /* Holiday puns in the yellow ECON NEWS ticker (it holds two copies of its list so it loops smoothly) */
  function punTicker(){
    const tr = document.querySelector('.ticker.news .ttrack'); if (!tr || tr.dataset.xm) return;
    tr.dataset.xm = '1';
    const kids = [...tr.children], half = kids.length / 2; if (!half || half % 1) return;
    pick(4).forEach((p, k) => {
      const at = Math.min(half - 1, k * 2 + 1);
      const mk = () => { const s = document.createElement('span'); s.className = 'hd xm-hd'; s.textContent = '🎄 ' + p; return s; };
      kids[at].after(mk()); kids[half + at].after(mk());
    });
  }

  function decorate(){
    const app = document.getElementById('app');
    hatAvatars(document.body);
    decorUnis(); punTicker();
    if (app) {
      app.querySelectorAll('.course').forEach(c => { if (!c.querySelector('.xm-holly')) c.insertAdjacentHTML('beforeend', HOLLY); });
      punCard(app);
    }
  }
  decorate();
  let busy = false;
  new MutationObserver(list => {
    list.forEach(r => r.addedNodes.forEach(n => { if (n.nodeType === 1 && n.classList.contains('parade')) hatUni(n.querySelector('.u')); }));
    if (busy) return; busy = true;
    requestAnimationFrame(() => { busy = false; decorate(); });
  }).observe(document.body, {childList: true, subtree: true});

  /* Gentle snow behind everything (off for students who turn off motion) */
  if (!still) {
    const snow = document.createElement('div'); snow.className = 'xm-snow'; snow.setAttribute('aria-hidden', 'true');
    const flakes = innerWidth < 560 ? 16 : 28;
    for (let i = 0; i < flakes; i++) {
      const f = document.createElement('i');
      f.textContent = i % 3 ? '❄' : '•';
      const size = 10 + Math.random() * 16, dur = 9 + Math.random() * 10;
      f.style.cssText = `left:${Math.random() * 100}%;font-size:${size}px;animation-duration:${dur}s;animation-delay:${-Math.random() * dur}s;--sx:${Math.round(Math.random() * 80 - 40)}px`;
      snow.append(f);
    }
    document.body.prepend(snow);
  }
})();
