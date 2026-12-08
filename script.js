/* ---------- Data ---------- */
/* Mode Description Card v2 (Figma "Mode Description card (final)") — 4 categories × 3 modes.
   title: [regular part, italic part]; level: massage intensity 1–5; bg: sheet background */
const mk = (cat, id, title, dur, level, oil, when, bg, img) => {
  const [, h = 0, m = 0] = dur.match(/^(?:(\d+)h)?\s*(?:(\d+)m)?$/) || [];
  return { cat, id, title, dur, level, oil, when, bg, img: img || bg,
    secs: (+h * 60 + +m) * 60, chip: title.join(' ').replace(/^\w/, c => c.toUpperCase()) };
};
const ALL_MODES = [
  mk('for you', 'spa', ['Evening spa', 'day'], '1h 20m', 3, 'Oil 01', ['After a long week when your scalp feels tight,', 'or on a slow evening before sleep.'], 'assets/mode-spa.png', 'assets/card-spa.png'),
  mk('for you', 'siesta', ['Before', 'siesta'], '20m', 2, 'Oil 01', ['Midday, when your head feels heavy', 'and you have twenty quiet minutes.'], 'assets/mode-siesta.png', 'assets/card-siesta.png'),
  mk('for you', 'shower', ['After', 'shower'], '30m', 2, 'Oil 01', ['Right after washing, while the scalp', 'is warm and ready to absorb.'], 'assets/mode-shower.png', 'assets/card-shower.png'),
  mk('hobby', 'tea', ['Afternoon', 'tea'], '1h', 2, 'Oil 02', ['On a slow afternoon with a cup of tea,', 'when care should feel like a pause.'], 'assets/mode-tea.png'),
  mk('hobby', 'reading', ['Reading', 'books'], '1h', 1, 'Oil 02', ['While you read — gentle, steady care', 'that stays in the background.'], 'assets/mode-reading.png'),
  mk('hobby', 'coffee', ['Coffee', 'break'], '30m', 3, 'Oil 02', ['Between tasks, to reset a tense scalp', 'before you get back to work.'], 'assets/mode-shower.png'),
  mk('deep care', 'glow', ['Glow', 'ritual'], '1h 10m', 2, 'Oil 03', ['When your scalp feels dry or dull,', 'or after sun and heat styling.'], 'assets/mode-glow.png'),
  mk('deep care', 'nourish', ['Nourishing', 'blend'], '1h', 3, 'Oil 03', ['When hair feels brittle and the scalp', 'needs deep, lasting moisture.'], 'assets/mode-nourish.png'),
  mk('deep care', 'eveningspa', ['Evening', 'spa'], '1h 30m', 4, 'Oil 03', ['On your longest evenings, for a full', 'massage that loosens every knot.'], 'assets/mode-shower.png'),
  mk('refresh', 'energize', ['Energizing &', 'alert'], '20m', 4, 'Oil 03', ['On sluggish mornings, to wake up', 'the scalp and clear your head.'], 'assets/mode-energize.png'),
  mk('refresh', 'airout', ['Air', 'out'], '15m', 1, 'Oil 03', ['After a hat or a humid day,', 'to let the scalp breathe.'], 'assets/mode-airout.png'),
  mk('refresh', 'hairfall', ['Hairfall', 'control'], '1h', 5, 'Oil 03', ['When you notice more shedding,', 'for firm, stimulating care at the roots.'], 'assets/mode-hairfall.png'),
];
ALL_MODES[0].lines = ['Evening', 'Spa Day'];   // carousel card keeps its 2-line title
let MODES = ALL_MODES.filter(m => m.cat === 'for you');
const state = { screen: 'splash', mode: MODES[0], active: 0, elapsed: 0, running: false, speed: 1 };
const backStack = [];   // sub pages remember where they were opened from
const ROOTS = ['splash', 'welcome', 'home', 'rest', 'my'];

/* ---------- Navigation ---------- */
function go(id) {
  if (id !== state.screen) state.prev = state.screen;
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === id));
  state.screen = id;
  if (ROOTS.includes(id)) backStack.length = 0;
  if (id !== 'rest' && id !== 'oil' && sheet.classList.contains('open')) closeSheet(true); // left Choose oil elsewhere: drop the sheet quietly
  const sc = document.querySelector('#' + id + ' .scroll'); if (sc) sc.scrollTop = 0;
}
document.addEventListener('click', e => {
  const t = e.target.closest('[data-go]'); if (t) go(t.dataset.go);
  const p = e.target.closest('[data-page]'); if (p) openPage(p.dataset.page);
  if (e.target.closest('[data-back]')) backPage();
});

// Bottom navigation
document.querySelectorAll('.bottom-nav').forEach(nav => {
  const items = [['home', 'Home'], ['rest', 'Rest'], ['my', 'My']];
  nav.innerHTML = items.map(([id, label]) => {
    const on = nav.dataset.active === id;
    return `<button class="nav-item${on ? ' active' : ''}" data-go="${id}">
      <img class="dot" src="assets/${on ? 'nav-dot-a' : 'nav-dot-b'}.svg" width="4" height="4" alt=""><span>${label}</span></button>`;
  }).join('');
});

/* ---------- Metric cards ---------- */
const radial = (w, sx) => `url(&quot;data:image/svg+xml;utf8,<svg viewBox='0 0 ${w} 132' xmlns='http://www.w3.org/2000/svg' preserveAspectRatio='none'><rect x='0' y='0' height='100%' width='100%' fill='url(%23grad)' opacity='1'/><defs><radialGradient id='grad' gradientUnits='userSpaceOnUse' cx='0' cy='0' r='10' gradientTransform='matrix(${sx} 0 0 8.184 ${w/2} 66)'><stop stop-color='rgba(44,19,3,1)' offset='0'/><stop stop-color='rgba(44,19,3,0)' offset='1'/></radialGradient></defs></svg>&quot;)`;
const base = 'linear-gradient(90deg, rgba(22,19,22,.92) 0%, rgba(22,19,22,.92) 100%)';
const head = (t, s) => `<div class="heading"><b>${t}</b><small>${s}</small></div>`;
const reading = (v, u) => `<div class="reading"><p class="value">${v}</p><span class="unit">${u}</span></div>`;
const MASSAGE = [[23,.81],[29,.88],[34,.94],[38,.98],[40,1],[39,.99],[37,.96],[32,.91],[27,.85],[21,.78],[15,.72],[18,.75],[21,.79],[23,.81],[22,.8],[20,.77],[16,.73],[17,.74],[21,.79],[25,.83],[27,.86],[28,.86],[26,.84],[26,.84],[22,.8],[17,.74],[17,.74],[24,.82],[30,.89],[35,.94],[38,.98],[39,.99],[38,.98],[35,.94],[30,.89],[24,.82],[18,.76],[15,.71],[18,.76],[20,.78],[20,.78],[18,.76],[15,.72],[18,.75],[23,.8],[27,.85],[30,.89],[31,.9],[31,.9]];
const CARDS = {
  oiliness: () => `<div class="mcard" style="background:${radial(164,10.168)}, linear-gradient(-45deg, rgba(221,98,25,0) 2.5338%, rgba(221,98,25,.6) 98.48%), ${base}">
    ${head('Oiliness', 'slightly high')}${reading('82', '%')}
    <div class="trend-end"><div class="dots">${[0,1,2,3,4,5,6,7,8,9].map(i => i === 7
      ? '<img src="assets/dot-active.svg" width="10" height="10" alt="">'
      : '<img src="assets/dot-small.svg" width="4" height="4" alt="">').join('')}</div>
      <div class="axis"><span>Before</span><span>After</span></div></div></div>`,
  hydration: () => `<div class="mcard" style="background:${radial(164,10.168)}, linear-gradient(49.05deg, rgba(221,98,25,0) 5.3797%, rgba(221,98,25,.6) 86.248%), ${base}">
    ${head('Hydration', 'balanced')}${reading('65', '%')}
    <div class="hydro"><div class="spacer"></div><div class="chart">
      <div style="left:0;top:3.71px;width:149px;height:20.183px"><img src="assets/wave-1.svg" alt="" style="inset:-2.48% -.34%;width:calc(100% + .68%);height:calc(100% + 4.96%)"></div>
      <div style="left:0;top:1px;width:149px;height:20.187px;transform:scaleY(-1)"><img src="assets/wave-2.svg" alt="" style="inset:-2.47% -.34% -2.48% -.34%;width:calc(100% + .68%);height:calc(100% + 4.95%)"></div>
      <div style="left:0;top:12px;width:164px;height:0"><img src="assets/line-axis.svg" alt="" style="top:-1px;left:0;width:100%;height:1px"></div>
      <div style="left:145px;top:6px;width:8px;height:6px;transform:scaleY(-1)"><img src="assets/triangle-small.svg" alt="" style="top:0;left:6.7%;right:6.7%;bottom:25%;width:86.6%;height:75%"></div>
      <div style="left:112px;top:11px;width:14px;height:11px;transform:scaleY(-1) rotate(180deg)"><img src="assets/triangle-large.svg" alt="" style="top:0;left:6.7%;width:86.6%;height:75%"></div>
    </div></div></div>`,
  massage: () => `<div class="mcard wide" style="background:${radial(340,21.08)}, linear-gradient(180deg, rgba(221,98,25,.42) 0%, rgba(221,98,25,0) 75%), ${base}">
    <div class="reading">${head('Massage', 'steady')}
      <div style="display:flex;gap:8px;align-items:flex-end;padding:2px 0"><p class="value" style="font-size:36px;letter-spacing:-.36px;width:63px;height:34px;line-height:normal">52.1</p><span class="unit">level</span></div></div>
    <div style="display:flex;flex-direction:column;gap:4px"><div class="bars">${MASSAGE.map(([h, o]) => `<i style="height:${h}px;background:rgba(221,98,25,${o})"></i>`).join('')}</div>
      <div class="axis thin"><span>00:00</span><span>00:40</span><span>01:20</span></div></div></div>`,
  scalp: () => `<div class="mcard" style="background:${radial(164,10.168)}, linear-gradient(229.05deg, rgba(221,98,25,0) 13.752%, rgba(221,98,25,.6) 94.62%), ${base}">
    ${head('Scalp Heat', 'warmed')}${reading('36.7', '°C')}
    <div class="trend-end"><div class="intensity"><div class="bar"></div><img src="assets/marker.svg" width="74" height="11" alt=""></div></div></div>`,
  led: () => `<div class="mcard" style="background:${radial(164,10.168)}, linear-gradient(139.05deg, rgba(221,98,25,0) 21.389%, rgba(221,98,25,.6) 103.51%), ${base}">
    ${head('Low-level LED', 'gentle')}${reading('18', 'min')}
    <div class="trend-end"><div class="ticks">${Array.from({ length: 24 }, (_, i) => `<i${[10, 18, 20].includes(i) ? ' class="on"' : ''}></i>`).join('')}</div>
      <div class="axis" style="height:11px"><span>0</span><span>20 min</span></div></div></div>`,
};
document.querySelectorAll('[data-cards]').forEach(el => {
  el.innerHTML = el.dataset.cards.split(',').map(k => CARDS[k]()).join('');
});

/* ---------- Home: mood log + rest calendar ---------- */
document.getElementById('moodLog').addEventListener('click', () => document.getElementById('mood').classList.add('logged'));
const WEEK = [['M', 'none'], ['T', 'rested'], ['W', 'rested'], ['T', 'none'], ['F', 'none'], ['S', 'today'], ['S', 'planned']];
document.getElementById('weekDays').innerHTML = WEEK.map(([d, st]) =>
  `<div class="day${st === 'today' ? ' today' : ''}"><span>${d}</span><img src="assets/check-${st}.svg" width="40" height="40" alt="${st}"></div>`).join('');

/* ---------- MY: capsule carousel + switches ---------- */
// MY/Capsule Carousel: 3 visible, < > slide one step, arrow disabled at each end. bars = filled of 6 (bottom-up)
// "In your Oasis": the three capsules, each opens its product page
const CAPSULES = [['01', 1], ['02', 3], ['03', 4]];
const capRow = document.getElementById('capRow');
capRow.innerHTML = CAPSULES.map(([name, n]) => `<button class="capsule" data-pdp="${name}" aria-label="Capsule ${name}">
  <div class="gauge">${[6, 5, 4, 3, 2, 1].map(b => `<i${b <= n ? ' class="on"' : ''}></i>`).join('')}</div>
  <span class="chip"><span>${name}</span></span></button>`).join('');

/* ---------- Product detail (PDP1–3) ---------- */
const PRODUCTS = {
  '01': { name: 'Rosemary & Peppermint',
    body: 'Rosemary wakes up circulation at the roots, while peppermint cools and clears the scalp. Together they calm itching, balance excess oil and help hair feel stronger from the root.',
    benefits: ['Improves scalp circulation', 'Balances oil through the day', 'Cools and soothes itching', 'Supports stronger roots'],
    modes: ['Refresh', 'Deep Care'] },
  '02': { name: 'Camellia & Argan',
    body: 'Camellia seals in moisture while argan nourishes dry, tight skin. Together they ease flaking, restore the scalp barrier and leave hair soft with a natural shine.',
    benefits: ['Deeply hydrates dry scalp', 'Eases tightness and flaking', 'Restores the scalp barrier', 'Softens hair with natural shine'],
    modes: ['Nourishing blend', 'Evening spa'] },
  '03': { name: 'Tea Tree & Cedar',
    body: 'Tea tree purifies the scalp and calms breakouts, while cedarwood steadies oil and grounds the senses. Together they clear buildup, refresh the roots and help reduce hair fall.',
    benefits: ['Purifies pores and buildup', 'Calms redness and breakouts', 'Controls excess sebum', 'Helps reduce hair fall'],
    modes: ['Air out', 'Hairfall control'] },
};
let qty = 1;
const setQty = n => { qty = Math.max(1, Math.min(99, n)); document.getElementById('qtyVal').textContent = String(qty).padStart(2, '0'); };
function openPdp(no) {
  const p = PRODUCTS[no], $ = id => document.getElementById(id);
  $('pdpImg').src = $('pdpGlow').src = `assets/pdp-${no}.png`;
  $('pdpNo').textContent = no; $('pdpName').textContent = p.name; $('pdpBody').textContent = p.body;
  $('pdpBenefits').innerHTML = p.benefits.map(b => `<p>·  ${b}</p>`).join('');
  $('pdpModes').innerHTML = p.modes.map(m => `<span class="chip"><span>${m}</span></span>`).join('');
  setQty(1); openPage('pdp');
}
capRow.addEventListener('click', e => { const c = e.target.closest('.capsule'); if (c) openPdp(c.dataset.pdp); });
document.getElementById('qtyDown').addEventListener('click', () => setQty(qty - 1));
document.getElementById('qtyUp').addEventListener('click', () => setQty(qty + 1));
document.querySelectorAll('#my .switch').forEach(sw => sw.addEventListener('click', () =>
  sw.setAttribute('aria-checked', sw.getAttribute('aria-checked') === 'true' ? 'false' : 'true')));

/* ---------- Splash → Welcome ---------- */
requestAnimationFrame(() => setTimeout(() => document.getElementById('splash').classList.add('lit'), 200));
const splashTimer = setTimeout(() => go('welcome'), 2000);
document.getElementById('splash').addEventListener('click', () => go('welcome'));

/* ---------- Mood scale (slider) ---------- */
// The bar follows the pointer; the slide moves with it so the split between
// the "unpleasant" and "pleasant" gradients always sits under the bar.
const moodScale = document.getElementById('moodScale');
const moodSlide = document.getElementById('moodSlide');
const moodBar = document.getElementById('moodIndicator');
const MOOD_SPLIT = 325;            // centre of the gap between the two gradients in the 650px slide
const MOOD_MIN = 6, MOOD_MAX = 333; // keep the bar inside the 339px scale
const MOOD_WORDS = ['Very unpleasant', 'Unpleasant', 'Slightly unpleasant', 'Neutral', 'Slightly pleasant', 'Pleasant', 'Very pleasant'];
let moodX = 169.5;                 // starting position from the design (centre)
function setMood(x) {
  moodX = Math.max(MOOD_MIN, Math.min(MOOD_MAX, x));
  moodBar.style.left = moodX + 'px';
  moodSlide.style.transform = `translateX(${moodX - MOOD_SPLIT}px)`;
  const v = Math.round((moodX - MOOD_MIN) / (MOOD_MAX - MOOD_MIN) * 100);
  moodScale.setAttribute('aria-valuenow', v);
  moodScale.setAttribute('aria-valuetext', MOOD_WORDS[Math.round(v / 100 * (MOOD_WORDS.length - 1))]);
}
setMood(moodX);
const moodXFromEvent = e => (e.clientX - moodScale.getBoundingClientRect().left) / scale;
let moodDrag = null;
moodScale.addEventListener('pointerdown', e => {
  moodDrag = { x0: e.clientX, y0: e.clientY, active: e.pointerType === 'mouse' };
  if (moodDrag.active) { moodScale.setPointerCapture(e.pointerId); moodScale.classList.add('dragging'); setMood(moodXFromEvent(e)); }
});
moodScale.addEventListener('pointermove', e => {
  if (!moodDrag) return;
  if (!moodDrag.active) {                       // touch: start only on a horizontal swipe so vertical page scroll still works
    const dx = Math.abs(e.clientX - moodDrag.x0), dy = Math.abs(e.clientY - moodDrag.y0);
    if (dy > dx && dy > 6) { moodDrag = null; return; }
    if (dx > 6) { moodDrag.active = true; moodScale.setPointerCapture(e.pointerId); moodScale.classList.add('dragging'); }
  }
  if (moodDrag.active) setMood(moodXFromEvent(e));
});
const endMoodDrag = e => {
  if (moodDrag && !moodDrag.active && e.type === 'pointerup') setMood(moodXFromEvent(e)); // tap to jump
  moodDrag = null; moodScale.classList.remove('dragging');
};
moodScale.addEventListener('pointerup', endMoodDrag);
moodScale.addEventListener('pointercancel', endMoodDrag);
moodScale.addEventListener('keydown', e => {
  const step = e.shiftKey ? 40 : 12;
  if (e.key === 'ArrowLeft') { setMood(moodX - step); e.preventDefault(); }
  if (e.key === 'ArrowRight') { setMood(moodX + step); e.preventDefault(); }
});

/* ---------- Category tabs ---------- */
document.getElementById('tabs').addEventListener('click', e => {
  const b = e.target.closest('.chip'); if (!b) return;
  document.querySelectorAll('#tabs .chip').forEach(c => c.classList.toggle('active', c === b));
  const cat = b.textContent.trim().toLowerCase();
  document.getElementById('rest').classList.toggle('etc', cat === 'etc.');   // etc. shows your own rituals
  const list = ALL_MODES.filter(m => m.cat === cat);
  if (list.length) { MODES = list; state.active = 0; renderCarousel(); }
});

/* ---------- Mode carousel ---------- */
const carousel = document.getElementById('carousel');
let cards = [];
function renderCarousel() {
  carousel.innerHTML = MODES.map((m, i) => `
  <div class="mode-card" data-i="${i}">
    <img src="${m.img}" alt="">
    <div class="content">
      <div class="title-wrap"><div class="title">${(m.lines || [m.title.join(' ')]).map(t => `<p>${t}</p>`).join('')}</div><p class="dur">${m.dur}</p></div>
      <button class="round-btn plus" aria-label="Open ${m.title.join(' ')}"><img src="assets/plus.svg" width="21.255" height="21.255" alt=""></button>
    </div>
  </div>`).join('');
  cards = [...carousel.children];
  layout();
}
function layout(dragPx = 0) {
  cards.forEach((c, i) => {
    const d = i - state.active + dragPx / 218;
    const ad = Math.min(Math.abs(d), 2);
    const x = Math.sign(d) * (ad <= 1 ? ad * 218 : 218 + (ad - 1) * 148);
    const s = 1 - Math.min(ad, 1) * .16;
    const o = ad <= 1 ? 1 - ad * .45 : .55 * (2 - ad);
    c.style.transform = `translateX(${x}px) scale(${s})`;
    c.style.opacity = o;
    c.style.zIndex = 10 - Math.round(ad * 2);
    c.style.pointerEvents = ad > 1.5 ? 'none' : '';
  });
}
renderCarousel();
let drag = null;
carousel.addEventListener('pointerdown', e => { drag = { x: e.clientX, dx: 0, moved: false }; carousel.setPointerCapture(e.pointerId); });
carousel.addEventListener('pointermove', e => {
  if (!drag) return;
  drag.dx = (e.clientX - drag.x) / scale;
  if (Math.abs(drag.dx) > 6) { drag.moved = true; carousel.classList.add('dragging'); }
  if (drag.moved) layout(Math.max(-1.2 * 218, Math.min(1.2 * 218, drag.dx)));
});
carousel.addEventListener('pointerup', e => {
  if (!drag) return;
  carousel.classList.remove('dragging');
  if (drag.moved) {
    if (drag.dx < -50) state.active = Math.min(MODES.length - 1, state.active + 1);
    if (drag.dx > 50) state.active = Math.max(0, state.active - 1);
    layout();
  } else {
    const el = document.elementFromPoint(e.clientX, e.clientY);
    const card = el && el.closest('.mode-card');
    if (card) {
      const i = +card.dataset.i;
      if (i !== state.active) { state.active = i; layout(); }
      else openSheet(MODES[i]);
    }
  }
  drag = null;
});
carousel.addEventListener('pointercancel', () => { drag = null; carousel.classList.remove('dragging'); layout(); });

/* ---------- Mode description sheet ---------- */
const sheet = document.getElementById('sheet'), backdrop = document.getElementById('sheetBackdrop');
function openSheet(m) {
  state.mode = m;
  const $ = id => document.getElementById(id);
  $('sheetImg').src = m.bg;
  $('sheetTitle').innerHTML = `${m.title[0]} <i>${m.title[1]}</i>`;
  $('sheetDur').textContent = m.dur;
  $('sheetWhen').innerHTML = m.when.map(t => `<p>${t}</p>`).join('');
  $('sheetLevel').textContent = `Level ${m.level} / 5`;
  $('sheetBar').src = `assets/intensity-${m.level}.svg`;
  setSheetOil(m.oil);
  setBookmark(bookmarks.has(m.id));
  sheet.classList.add('open'); backdrop.classList.add('open');
}
// Product photo on the sheet follows the chosen oil (Oil 01–03 have renders; anything else keeps the generic photo)
function setSheetOil(oil) {
  const no = oil.slice(-2), img = document.getElementById('sheetOilImg'), has = ['01', '02', '03'].includes(no);
  document.getElementById('sheetOil').textContent = oil;
  img.src = has ? `assets/oil-bottle-${no}.png` : 'assets/product-oil.png';
  img.classList.toggle('render', has);
}
function closeSheet(instant) {
  [sheet, backdrop].forEach(el => { el.classList.toggle('instant', !!instant); el.classList.remove('open'); });
  if (instant) { sheet.offsetHeight; [sheet, backdrop].forEach(el => el.classList.remove('instant')); }
}
backdrop.addEventListener('click', () => closeSheet());
document.getElementById('sheetGrabber').addEventListener('click', () => closeSheet());
(function swipeDown() {
  let y0 = null;
  sheet.addEventListener('pointerdown', e => { if (!e.target.closest('button')) y0 = e.clientY; });
  sheet.addEventListener('pointerup', e => { if (y0 !== null && (e.clientY - y0) / scale > 80) closeSheet(); y0 = null; });
})();
/* Bookmark: Pressing while held, then toggles true/false — remembered per mode */
const bookmarks = new Set();
const bmBtn = document.getElementById('bookmark');
const setBookmark = on => bmBtn.setAttribute('aria-pressed', on);
bmBtn.addEventListener('pointerdown', () => bmBtn.classList.add('pressing'));
['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => bmBtn.addEventListener(ev, () => bmBtn.classList.remove('pressing')));
bmBtn.addEventListener('click', () => {
  const id = state.mode.id;
  bookmarks.has(id) ? bookmarks.delete(id) : bookmarks.add(id);
  setBookmark(bookmarks.has(id));
});
document.getElementById('startSession').addEventListener('click', () => { closeSheet(); startTimer(); });

/* ---------- Home · Hair status info sheet ---------- */
const hairInfo = document.getElementById('hairInfo'), hairInfoBd = document.getElementById('hairInfoBackdrop');
const setHairInfo = on => [hairInfo, hairInfoBd].forEach(el => el.classList.toggle('open', on));
document.getElementById('hairInfoBtn').addEventListener('click', () => setHairInfo(true));
hairInfoBd.addEventListener('click', () => setHairInfo(false));
document.getElementById('hairInfoGrabber').addEventListener('click', () => setHairInfo(false));
(function swipeDown() {
  let y0 = null;
  hairInfo.addEventListener('pointerdown', e => { y0 = e.clientY; });
  hairInfo.addEventListener('pointerup', e => { if (y0 !== null && (e.clientY - y0) / scale > 60) setHairInfo(false); y0 = null; });
})();
document.addEventListener('keydown', e => { if (e.key === 'Escape') setHairInfo(false); });

/* ---------- Choose oil: "change" on the sheet → pick → apply returns to the sheet with the new oil ---------- */
const oilOpts = [...document.querySelectorAll('#oilList .oil-opt')];
let oilPick = null;
const markOil = name => { oilPick = name; oilOpts.forEach(b => b.setAttribute('aria-checked', b.dataset.oil === name)); };
oilOpts.forEach(b => b.addEventListener('click', () => markOil(b.dataset.oil)));
// The sheet stays open under the oil screen, so both ways are a plain cross-fade, never a slide
document.getElementById('oilChange').addEventListener('click', () => { markOil(state.mode.oil); go('oil'); });
document.getElementById('oilBack').addEventListener('click', () => go('rest'));
document.getElementById('oilApply').addEventListener('click', () => {
  if (oilPick) { state.mode.oil = oilPick; setSheetOil(oilPick); }
  go('rest');
});

/* ---------- Link targets: sub pages (data-page opens, data-back returns to where you came from) ---------- */
function openPage(id) { if (state.screen !== id) backStack.push(state.screen); go(id); }
function backPage() { go(backStack.pop() || 'home'); }
// Open a mode's description sheet from anywhere (search result, "try Air Out tonight")
const openMode = id => { const m = ALL_MODES.find(x => x.id === id); if (m) { go('rest'); openSheet(m); } };

// 01 Weekly report · rest minutes [day, height, orange]
document.getElementById('rmBars').innerHTML = [['M', 30, 0], ['T', 72, 1], ['W', 20, 0], ['T', 64, 1], ['F', 40, 0], ['S', 80, 1], ['S', 4, 0]]
  .map(([d, h, on]) => `<div class="rm-day"><i${on ? '' : ' class="low"'} style="height:${h}px"></i><span>${d}</span></div>`).join('');

// 03 Hair status
document.getElementById('tryAirOut').addEventListener('click', () => openMode('airout'));

// 04 Plan my week — same week strip as Home; each day can be switched off
document.getElementById('planDays').innerHTML = WEEK.map(([d, st]) =>
  `<div class="day${st === 'today' ? ' today' : ''}"><span>${d}</span><img src="assets/check-${st}.svg" width="40" height="40" alt="${st}"></div>`).join('');
const PLAN = [['MON', 'Dec 7', 'Before Siesta', '20m · 13:30', 1], ['TUE', 'Dec 8', 'Evening Spa Day', '1h 20m · 21:00', 1],
  ['WED', 'Dec 9', 'Air Out', '10m · 07:40', 1], ['THU', 'Dec 10', 'Air Out', '10m · 07:40', 0], ['FRI', 'Dec 11', 'Reading Books', '40m · 22:00', 1],
  ['SAT', 'Dec 12', 'Glow Ritual', '50m · 11:00', 1], ['SUN', 'Dec 13', 'Rest day', 'no session', 0]];
const planList = document.getElementById('planList');
planList.innerHTML = PLAN.map(([day, date, mode, meta, on]) => `<div class="plan-row${on ? '' : ' off'}">
  <div class="plan-date"><span>${day}</span><small>${date}</small></div>
  <div class="plan-mode"><b>${mode}</b><small>${meta}</small></div>
  <button class="switch" role="switch" aria-checked="${!!on}" aria-label="${mode} on ${day}"><span class="knob"></span><span class="on">ON</span><span class="off">OFF</span></button></div>`).join('');
planList.addEventListener('click', e => {
  const sw = e.target.closest('.switch'); if (!sw) return;
  const on = sw.getAttribute('aria-checked') !== 'true';
  sw.setAttribute('aria-checked', on); sw.closest('.plan-row').classList.toggle('off', !on);
});
document.getElementById('savePlan').addEventListener('click', backPage);

// 05 REST · etc. — the custom ritual opens like any other mode
const SUNDAY = mk('etc.', 'sunday', ['Sunday', 'reset'], '45m', 2, 'Oil 02', ['On a slow Sunday, to clear', 'the week before Monday.'], 'assets/ritual-sunday.jpg');
document.getElementById('ritualSunday').addEventListener('click', () => openSheet(SUNDAY));

// 06 Search — rituals and oils, filtered as you type
const titleCase = t => t.replace(/\b\w/g, c => c.toUpperCase());
const SEARCH_TAGS = { spa: 'sleep night', siesta: 'sleep nap', reading: 'sleep night', airout: 'oily', glow: 'dry scalp' };
const SEARCH_THUMB = { spa: 'assets/thumb-spa.jpg', siesta: 'assets/thumb-siesta.jpg', reading: 'assets/thumb-reading.jpg' };
const SEARCH_OILS = [
  { no: '01', desc: 'Deep Care  ·  slow, warming base', color: '#4e5212', tags: 'rosemary peppermint warming oily oiliness' },
  { no: '02', desc: 'Deep Care  ·  calming, good before sleep', color: '#8e6420', tags: 'camellia argan dry scalp dryness calming evening' },
  { no: '03', desc: 'Refresh  ·  light, cooling finish', color: '#2e5662', tags: 'tea tree cedar cooling hair fall' },
];
const searchInput = document.getElementById('searchInput');
const matches = (hay, q) => q.split(/\s+/).every(w => hay.toLowerCase().includes(w));
const esc = t => t.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function runSearch() {
  const q = searchInput.value.trim().toLowerCase();
  const rituals = q ? ALL_MODES.filter(m => matches([...m.title, m.cat, ...m.when, m.oil, SEARCH_TAGS[m.id] || ''].join(' '), q)) : [];
  const oils = q ? SEARCH_OILS.filter(o => matches(`oil ${o.no} ${o.desc} ${PRODUCTS[o.no].name} ${o.tags}`, q)) : [];
  const caret = '<img src="assets/caret-right-16.svg" width="16" height="16" alt="">';
  document.getElementById('ritualResults').innerHTML = rituals.length ? `<p class="crumb">RITUALS FOR “${esc(q.toUpperCase())}”</p>` +
    rituals.map(m => `<button class="result" data-mode="${m.id}"><img class="thumb-sq" src="${SEARCH_THUMB[m.id] || m.img}" alt="">
      <span class="r-text"><b>${titleCase(m.title.join(' '))}</b><small>${m.dur}  ·  ${m.cat}</small></span>${caret}</button>`).join('') : '';
  document.getElementById('oilResults').innerHTML = oils.length ? '<p class="crumb">OILS</p>' +
    oils.map(o => `<button class="result oil" data-pdp="${o.no}"><span class="thumb-sq" style="background:${o.color}"></span>
      <span class="r-text"><b>Oil ${o.no}</b><small>${o.desc}</small></span>${caret}</button>`).join('') : '';
  document.getElementById('searchEmpty').hidden = !q || rituals.length + oils.length > 0;
}
searchInput.addEventListener('input', runSearch);
document.getElementById('searchForm').addEventListener('submit', e => { e.preventDefault(); searchInput.blur(); });
document.getElementById('recentChips').addEventListener('click', e => {
  const c = e.target.closest('.chip'); if (c) { searchInput.value = c.textContent.trim(); runSearch(); }
});
document.getElementById('search').addEventListener('click', e => {
  const r = e.target.closest('.result'); if (!r) return;
  r.dataset.mode ? openMode(r.dataset.mode) : openPdp(r.dataset.pdp);
});
runSearch();

// 08 Edit profile — chips toggle (hair type is one choice), save updates MY
['hairType', 'concerns'].forEach(id => {
  const row = document.getElementById(id);
  row.addEventListener('click', e => {
    const c = e.target.closest('.chip'); if (!c) return;
    if ('single' in row.dataset) row.querySelectorAll('.chip').forEach(x => x.classList.toggle('active', x === c));
    else c.classList.toggle('active');
  });
});
document.getElementById('saveProfile').addEventListener('click', () => {
  const name = document.getElementById('pfName').value.trim(), handle = document.getElementById('pfHandle').value.trim();
  if (name) document.getElementById('myName').textContent = name;
  if (handle) document.getElementById('myHandle').textContent = handle.startsWith('@') ? handle : '@' + handle;
  backPage();
});

/* ---------- Timer ---------- */
const fmt = (s, hours) => {
  s = Math.floor(s);
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60, p = n => String(n).padStart(2, '0');
  return hours ? `${p(h)}:${p(m)}:${p(sec)}` : `${p(Math.floor(s / 60))}:${p(sec)}`;
};
const timerEl = document.getElementById('timer');
let last = 0, raf = 0;
function startTimer() {
  state.elapsed = 0; state.running = true; state.speed = 1;
  document.getElementById('speedBadge').classList.remove('on');
  document.getElementById('timerChip').textContent = state.mode.chip;
  document.getElementById('timerOf').textContent = 'out of ' + fmt(state.mode.secs, true);
  setPaused(false); render(); go('timer');
  last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
}
function tick(now) {
  if (state.running) {
    state.elapsed = Math.min(state.mode.secs, state.elapsed + (now - last) / 1000 * state.speed);
    render();
    if (state.elapsed >= state.mode.secs) return endSession();
  }
  last = now; raf = requestAnimationFrame(tick);
}
function render() {
  document.getElementById('timerDigits').textContent = fmt(state.elapsed);
  const p = state.elapsed / state.mode.secs;           // sand flows from top to bottom
  document.getElementById('beamTop').style.opacity = 1 - p * .6;
  document.getElementById('beamBottom').style.opacity = .55 + p * .45;
}
function setPaused(paused) {
  state.running = !paused;
  timerEl.classList.toggle('paused', paused);
  const btn = document.getElementById('pauseBtn');
  btn.classList.toggle('on', paused);
  btn.setAttribute('aria-label', paused ? 'Resume' : 'Pause');
  document.getElementById('pauseIcon').src = paused ? 'assets/pause-dark.svg' : 'assets/pause.svg';
}
document.getElementById('pauseBtn').addEventListener('click', () => setPaused(state.running));
function endSession() {
  cancelAnimationFrame(raf); state.running = false;
  document.getElementById('summaryChip').textContent = state.mode.chip;
  document.getElementById('summaryTime').textContent = fmt(state.elapsed, true);
  // The session keeps running if the user leaves via the logo; only jump to the summary when they're still watching the timer
  if (state.screen === 'timer') go('summary');
}
document.getElementById('endSession').addEventListener('click', endSession);
// Presentation helper: double-click the digits (or press F) to run the timer at 60×.
function toggleSpeed() {
  if (state.screen !== 'timer') return;
  state.speed = state.speed === 1 ? 60 : 1;
  document.getElementById('speedBadge').classList.toggle('on', state.speed !== 1);
}
document.getElementById('timerDigits').addEventListener('dblclick', toggleSpeed);
document.addEventListener('keydown', e => { if (e.key === 'f' || e.key === 'F') toggleSpeed(); if (e.key === 'Escape') closeSheet(); });

/* ---------- Header blur once a page is scrolled ---------- */
document.querySelectorAll('.screen .scroll').forEach(el => {
  const screen = el.closest('.screen');
  el.addEventListener('scroll', () => screen.classList.toggle('scrolled', el.scrollTop > 4), { passive: true });
});

/* ---------- Fit device to viewport ---------- */
let scale = 1;
const stage = document.getElementById('stage');
const MIN_PHONE_H = 800; // in a Safari tab shorter than this (toolbars) → shrink the whole 402×874 design instead
const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
function fit() {
  const vw = window.innerWidth, vh = window.innerHeight, phone = vw <= 500;
  stage.classList.toggle('bare', phone);
  document.body.classList.toggle('phone', phone);
  let h = 874;
  if (phone) {
    // Fill the phone: width matches the screen, height stretches to whatever the screen has
    scale = vw / 402;
    h = vh / scale;
    if (h < MIN_PHONE_H && !standalone) { scale = Math.min(vw / 402, vh / 874); h = 874; }
  } else {
    scale = Math.min(1, (vw - 48) / 402, (vh - 48) / 874);
  }
  // Center exactly (any leftover space is split evenly)
  const x = (vw - 402 * scale) / 2, y = (vh - h * scale) / 2;
  stage.style.setProperty('--h', `${h}px`);
  stage.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
}
window.addEventListener('resize', fit); fit();

/* ---------- Deep links: #welcome #home #rest #my #sheet #timer #paused #summary ---------- */
function deepLink() {
  const h = location.hash.slice(1); if (!h) return;
  clearTimeout(splashTimer);
  if (h === 'sheet') { go('rest'); openSheet(MODES[0]); }
  else if (h === 'timer' || h === 'paused') { startTimer(); if (h === 'paused') setPaused(true); }
  else if (document.getElementById(h)) go(h);
}
window.addEventListener('hashchange', deepLink); deepLink();

/* ---------- Status bar clock: current Korea time (KST), iPhone style e.g. 3:07 ---------- */
const kstFormat = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Seoul', hour: 'numeric', minute: '2-digit', hour12: true });
function updateClock() {
  const t = kstFormat.formatToParts(new Date()).filter(p => p.type === 'hour' || p.type === 'minute').map(p => p.value).join(':');
  document.querySelectorAll('.status-bar .clock').forEach(el => el.textContent = t);
}
updateClock();
setInterval(updateClock, 1000);


/* ---------- Agent chat (Claude API via /api/chat) ---------- */
const chat = { history: [], busy: false };
const chatLog = document.getElementById('chatLog');
const chatInput = document.getElementById('chatInput');
const sendBtn = document.getElementById('sendBtn');
document.getElementById('agentBack').addEventListener('click', () =>
  go(state.prev && state.prev !== 'agent' && state.prev !== 'splash' ? state.prev : 'home'));

// Live app data the agent can use for personal answers
function appContext() {
  const mood = document.getElementById('moodScale');
  const logged = document.getElementById('mood').classList.contains('logged');
  const now = new Date();
  const week = WEEK.map(([d, st]) => `${d}: ${st}`).join(', ');
  const modes = ALL_MODES.map(m => `- ${m.title.join(' ')} (${m.cat}, ${m.dur}, massage ${m.level}/5, ${m.oil}): ${m.when.join(' ')}`).join('\n');
  return [
    `User: Nana. Local time: ${now.toLocaleString('en-US', { weekday: 'long', hour: 'numeric', minute: '2-digit' })}.`,
    `Mood today: ${mood.getAttribute('aria-valuetext')} (${mood.getAttribute('aria-valuenow')}/100 from unpleasant to pleasant)${logged ? ', logged' : ', not logged yet'}.`,
    'Hair status: oiliness 82% (slightly high), hydration 65% (balanced).',
    `Rest Calendar this week: ${week}.`,
    `Device: OASIS 01 connected, capsule loaded, battery 82%.`,
    bookmarks.size ? `Bookmarked modes: ${ALL_MODES.filter(m => bookmarks.has(m.id)).map(m => m.title.join(' ')).join(', ')}.` : '',
    `Rest modes available:\n${modes}`,
  ].filter(Boolean).join('\n');
}

function addMsg(role, text = '') {
  const el = document.createElement('div');
  el.className = `msg ${role}`; el.textContent = text;
  chatLog.appendChild(el); chatLog.scrollTop = chatLog.scrollHeight;
  return el;
}

async function sendChat(text) {
  text = text.trim();
  if (!text || chat.busy) return;
  document.getElementById('agent').classList.add('chatting');
  chat.busy = true; sendBtn.disabled = true; chatInput.value = '';
  addMsg('user', text);
  chat.history.push({ role: 'user', content: text });
  const bubble = addMsg('agent');
  bubble.innerHTML = '<span class="typing"><i></i><i></i><i></i></span>';

  let reply = '';
  try {
    if (location.protocol === 'file:') throw new Error('Open the prototype through the server to chat: run "npm start", then visit http://localhost:3000');
    const res = await fetch('/api/chat', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: chat.history, context: appContext() }),
    });
    if (!res.ok) {
      let msg = `Server error (${res.status}).`;
      try { msg = (await res.json()).error || msg; } catch {}
      throw new Error(msg);
    }
    const reader = res.body.getReader(), dec = new TextDecoder();
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      reply += dec.decode(value, { stream: true });
      bubble.textContent = reply; chatLog.scrollTop = chatLog.scrollHeight;
    }
    reply = reply.trim();
    if (!reply) throw new Error('No reply came back. Please try again.');
    chat.history.push({ role: 'assistant', content: reply });
  } catch (err) {
    bubble.remove();
    chat.history.pop();                        // drop the unanswered user turn so history stays alternating
    addMsg('note', err.message || 'Something went wrong.');
  } finally {
    chat.busy = false; sendBtn.disabled = false;
  }
}
document.getElementById('composer').addEventListener('submit', e => { e.preventDefault(); sendChat(chatInput.value); });
document.getElementById('planChip').addEventListener('click', () => sendChat('Can you help me plan my rest for today?'));

/* ---------- PWA: register the service worker (not on file:// or plain http) ---------- */
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
