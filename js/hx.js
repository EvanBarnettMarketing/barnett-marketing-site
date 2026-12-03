// Home hero: 3D logo opening that lands in the nav, word-by-word headline, and a stage of three
// iPhone 17 Pros (website form, Instagram chat, owner's lock screen) that plays a sample inquiry.
// Animations play for every visitor (Evan's call, Dec 3).
import { buildAll } from './ip17.js';
import { LOGO } from './logo-path.js';
import { FILL } from './logo-fill.js';

const $ = id => document.getElementById(id);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
buildAll();

const hero = $('top'), opn = $('opn'), box = $('opnbox'), canvas = $('opngl'), navlogo = $('navlogo');

/* ---------- opening: the logo spins in solid (no arrow yet), the arrow shoots through and carves its own gap, then it flies into the nav ---------- */
// The SVG overlay uses the same view box as the flat 3D logo in the opening box, so the arrow lines up with the mark.
const VB = '-40.65 -31.15 361.3 255.3';
const ARROW = 'M-170 211.4 L0 120.7 L59.3 84 L146.7 146.3 L235.7 61';   // through the zig-zag gap, ending at the arrow tip
const TRAIL = [[.5, 22, '.12', 'url(#oaG)', 'url(#oaB)'], [.34, 9, '.55', 'url(#oaG)', ''], [.16, 6, '1', 'url(#oaG)', ''], [.05, 3, '1', '#fff', '']];
if (hero && opn){
  const d = LOGO.map(f => { let s = 'M' + f[0] + ' ' + f[1]; for (let i = 2; i < f.length; i += 2) s += 'L' + f[i] + ' ' + f[i + 1]; return s + 'Z'; }).join('');
  const fd = f => { let s = 'M' + f[0] + ' ' + f[1]; for (let i = 2; i < f.length; i += 2) s += 'L' + f[i] + ' ' + f[i + 1]; return s + 'Z'; };
  $('opnv').innerHTML = `<svg viewBox="${VB}" aria-hidden="true"><defs><linearGradient id="opg" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="280" y2="98"><stop offset="0" stop-color="#2F55FF"/><stop offset=".5" stop-color="#6A3DFF"/><stop offset="1" stop-color="#B04BFF"/></linearGradient></defs><g fill="url(#opg)"><path d="${d}"/>${FILL.map(f => `<path class="fs" data-t="${f.t}" d="${fd(f.p)}"/>`).join('')}</g></svg>`;
  const fs = [...$('opnv').querySelectorAll('.fs')];
  box.insertAdjacentHTML('beforeend', `<svg class="opna" id="opna" viewBox="${VB}" aria-hidden="true"><defs>
    <linearGradient id="oaG" gradientUnits="userSpaceOnUse" x1="-170" y1="0" x2="236" y2="0"><stop offset="0" stop-color="#7FB2FF"/><stop offset=".45" stop-color="#397BFF"/><stop offset="1" stop-color="#8A4DFF"/></linearGradient>
    <filter id="oaB" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="7"/></filter></defs>
    ${TRAIL.map(t => `<path class="tr" d="${ARROW}" pathLength="1" stroke="${t[3]}" stroke-width="${t[1]}" opacity="${t[2]}"${t[4] ? ` filter="${t[4]}"` : ''} stroke-dasharray="0 3"/>`).join('')}
    <circle class="rg" cx="235.7" cy="61" r="8" vector-effect="non-scaling-stroke"/>
    <g class="hdg"><path class="hd" d="M-11 -9 L9 0 L-11 9 L-6 0 Z" opacity="0"/></g></svg>`);
  const oa = $('opna'), trs = [...oa.querySelectorAll('.tr')], hd = oa.querySelector('.hd'), hdg = oa.querySelector('.hdg'), rg = oa.querySelector('.rg'), guide = trs[0], gl0 = guide.getTotalLength();
  const ease = t => t < .5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
  function arrowAt(p){   // p: 0..1 position of the arrow head along the path
    trs.forEach((el, i) => { const len = TRAIL[i][0], vis = Math.min(len, p); el.setAttribute('stroke-dasharray', `${vis} 3`); el.setAttribute('stroke-dashoffset', String(vis - p)); });
    const L = Math.max(.001, p) * gl0, q = guide.getPointAtLength(L), r = guide.getPointAtLength(Math.max(0, L - 2));
    hdg.setAttribute('transform', `translate(${q.x} ${q.y}) rotate(${Math.atan2(q.y - r.y, q.x - r.x) * 180 / Math.PI})`);
    carve(p);
  }
  // the arrow cuts its own gap: fill slices behind the head disappear (3D logo and vector stand-in)
  function carve(p){ if (gl) gl.carve(p); fs.forEach(el => { el.style.visibility = +el.dataset.t > p ? '' : 'hidden'; }); }
  function shoot(ms){
    return new Promise(res => {
      const t0 = performance.now(); hd.setAttribute('opacity', '1'); oa.style.visibility = 'visible';
      const tick = now => { const k = Math.min(1, (now - t0) / ms); arrowAt(ease(k)); if (k < 1) requestAnimationFrame(tick); else res(); };
      requestAnimationFrame(tick);
    });
  }
  function resetArrow(){ carve(-1); oa.getAnimations({subtree: true}).forEach(a => a.cancel()); trs.forEach(el => el.setAttribute('stroke-dasharray', '0 3')); hd.setAttribute('opacity', '0'); oa.style.visibility = 'hidden'; }
  let gl = null, run = 0;
  const glReady = (async () => {
    try {
      const {createLogo3D} = await import('./logo3d.js');
      gl = createLogo3D(canvas, {fill: .8, carve: true, maxDpr: Math.min(window.devicePixelRatio || 1, 3)});
      gl.renderAt(0); box.classList.add('gl');
    } catch (e){ gl = null; box.classList.remove('gl'); }
  })();
  // the nav logo that is showing: white over the sky, dark once the nav turns solid
  const navTarget = () => [document.querySelector('.navlogoW'), navlogo].find(e => e && e.getBoundingClientRect().height > 0) || navlogo;

  async function play(){
    const me = ++run, gone = () => me !== run;
    document.body.classList.add('intro');
    opn.style.animation = 'none'; opn.classList.remove('out', 'gone');
    box.getAnimations().forEach(a => a.cancel()); canvas.getAnimations().forEach(a => a.cancel()); $('opnv').getAnimations().forEach(a => a.cancel());
    resetArrow(); box.style.opacity = '';
    hero.classList.remove('go'); void hero.offsetWidth;
    await Promise.race([glReady, sleep(900)]); if (gone()) return;
    if (gl){ gl.intro(1300); gl.start(); }
    await sleep(1000); if (gone()) return;
    if (gl) gl.settle(450);                      // face-on so the arrow lines up with the gap
    await sleep(300); if (gone()) return;
    await shoot(720); if (gone()) return;
    // the arrow lands: flash ring at the tip, the mark kicks forward, the trail burns off
    rg.animate([{opacity: 1, transform: 'scale(.7)'}, {opacity: 0, transform: 'scale(4.4)'}], {duration: 640, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'forwards'});
    hd.animate([{opacity: 1, transform: 'scale(1)'}, {opacity: 0, transform: 'scale(1.9)'}], {duration: 380, easing: 'ease-out', fill: 'forwards'});
    trs.forEach(el => el.animate([{opacity: el.getAttribute('opacity')}, {opacity: 0}], {duration: 520, easing: 'ease-out', fill: 'forwards'}));
    [canvas, $('opnv')].forEach(el => el.animate([{transform: 'scale(1)'}, {transform: 'scale(1.05)', offset: .35}, {transform: 'scale(1)'}], {duration: 460, easing: 'cubic-bezier(.3,.7,.3,1)'}));
    await sleep(300); if (gone()) return;
    // fly into the nav: the mark is the left 272 of the lockup's 1450 x 192 pixels (same layout in both lockups)
    const tgt = navTarget();
    const a = box.getBoundingClientRect(), b = tgt.getBoundingClientRect();
    const markW = b.height * 272 / 192, mx = b.left + b.height * 136 / 192, my = b.top + b.height / 2;
    const s = markW / (a.width * .775), dx = mx - (a.left + a.width / 2), dy = my - (a.top + a.height / 2);
    if (gl) gl.settle(500);
    opn.classList.add('out'); hero.classList.add('go');
    const fly = box.animate([{transform: 'none'}, {transform: `translate(${dx}px,${dy}px) scale(${s})`}], {duration: 850, easing: 'cubic-bezier(.65,0,.25,1)', fill: 'forwards'});
    try { await fly.finished; } catch (e){ return; }
    if (gone()) return;
    document.body.classList.remove('intro');
    box.animate([{opacity: 1}, {opacity: 0}], {duration: 260, fill: 'forwards'});
    await sleep(280); if (gone()) return;
    opn.classList.add('gone'); if (gl) gl.stop();
  }
  document.addEventListener('bm:replay', () => { scrollTo({top: 0, behavior: 'instant'}); play(); });
  play();
}

/* ---------- sky parallax: both cloud layers move together, so the phones stay "in" the clouds ---------- */
if (hero && hero.classList.contains('sky')){
  let raf = 0;
  const step = () => { raf = 0; const y = Math.min(scrollY, innerHeight * 1.5); hero.style.setProperty('--py', (y * .18).toFixed(1) + 'px'); };
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(step); }, {passive: true}); step();
}

/* ---------- "Marketing has changed. So change with it." lights up word by word as it scrolls in ---------- */
const mch = $('mcT');
if (mch){
  const ws = [...mch.children]; let raf = 0;
  const step = () => { raf = 0; const r = mch.getBoundingClientRect(), p = clamp((innerHeight * .95 - r.top) / (innerHeight * .45), 0, 1) * (ws.length + .6);
    ws.forEach((w, i) => w.style.setProperty('--o', (.16 + .84 * clamp(p - i, 0, 1)).toFixed(3))); };
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(step); }, {passive: true}); addEventListener('resize', step); step();
}

/* ---------- the stage flattens as you scroll (starts tilted back) ---------- */
const cd = $('hxcd');
if (cd){
  let raf = 0;
  const step = () => { raf = 0; const p = clamp(scrollY / (innerHeight * .55), 0, 1), e = 1 - Math.pow(1 - p, 2);
    cd.style.setProperty('--tilt', (14 * (1 - e)).toFixed(2) + 'deg'); cd.style.setProperty('--sc', (.95 + .05 * e).toFixed(4));
    cd.classList.toggle('flat', e > .995); };   // flat = no transform at all, so the phones re-render pin-sharp
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(step); }, {passive: true}); step();
}

/* ---------- the sample inquiry, played across the three phones ---------- */
const sc = $('hxsc');
if (sc){
  const N = $('sfN'), P = $('sfP'), B = $('sfB'), ok = $('sfOk'), ms = $('igMs'), lk = [...$('lkN').children], c1 = $('hxc1'), c2 = $('hxc2');
  let visible = false, running = false;
  const el = (cls, html) => { const e = document.createElement('div'); e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const esc = s => s.replace(/[&<>]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;'}[c]));
  async function type(f, text){ f.classList.add('foc'); for (let i = 1; i <= text.length; i++){ f.innerHTML = esc(text.slice(0, i)) + '<span class="cu"></span>'; await sleep(55 + Math.random() * 45); } await sleep(200); f.textContent = text; f.classList.remove('foc'); }
  const add = (cls, text) => { const b = el('ig-b ' + cls); b.textContent = text; ms.appendChild(b); return b; };
  async function bot(text){ const t = el('ig-b bot typ', '<i></i><i></i><i></i>'); ms.appendChild(t); await sleep(700); t.remove(); add('bot', text); }
  async function chips(list, pick){ const c = el('ig-ch'); list.forEach(x => { const s = document.createElement('span'); s.textContent = x; c.appendChild(s); }); ms.appendChild(c); await sleep(900); c.children[pick].classList.add('sel'); await sleep(250); add('me', list[pick]); }
  async function form(){
    await sleep(500); await type(N, 'Alex P.'); await type(P, '(905) 555-0142');
    await sleep(300); B.classList.add('prs'); await sleep(160); B.classList.remove('prs');
    await sleep(250); ok.classList.add('on'); await sleep(500); lk[0].classList.add('on');
  }
  async function chat(){
    ms.appendChild(el('ig-t', 'Today 10:14 PM'));
    await sleep(900); add('me', 'Hi! Do you do free estimates for roof repairs?');
    await sleep(500); await bot('Hi! Thanks for reaching out 👋 Yes, estimates are free. What do you need help with?');
    c1.classList.add('on');
    await chips(['Roof repair', 'New roof', 'Gutters'], 0);
    await sleep(300); lk[1].classList.add('on'); c2.classList.add('on');
    await sleep(400); await bot('Got it. Want to pick a time for your free estimate?');
    await chips(['Thu 4:30 PM', 'Fri 10:00 AM'], 0);
    await sleep(300); await bot("You're booked ✓ Thu 4:30 PM. We'll text you a reminder the day before.");
    await sleep(400); lk[2].classList.add('on');
  }
  function reset(){ N.textContent = ''; P.textContent = ''; ok.classList.remove('on'); ms.innerHTML = ''; lk.forEach(n => n.classList.remove('on')); c1.classList.remove('on'); c2.classList.remove('on'); }
  async function loop(){
    if (running) return; running = true;
    while (visible){
      reset(); await sleep(300);
      await Promise.all([form(), chat()]);
      await sleep(3800);
      ms.style.transition = 'opacity .4s'; ms.style.opacity = '0'; ok.classList.remove('on'); lk.forEach(n => n.classList.remove('on')); c1.classList.remove('on'); c2.classList.remove('on');
      await sleep(450); ms.style.opacity = '';
    }
    running = false;
  }
  new IntersectionObserver(es => { visible = es[0].isIntersecting && !document.hidden; if (visible) setTimeout(loop, hero && opn ? 1800 : 0); }, {threshold: .15}).observe(sc);
}

/* ---------- "works with" strip: duplicate the row so the marquee loops seamlessly ---------- */
const tlt = document.querySelector('.tlt');
if (tlt) [...tlt.children].forEach(c => { const k = c.cloneNode(true); k.setAttribute('aria-hidden', 'true'); tlt.appendChild(k); });

/* ---------- shared player: [data-video] buttons open the clip, [data-img] buttons open the image ---------- */
const dlg = $('vdlg');
if (dlg){
  const v = $('vdlgV'), im = $('vdlgI'), t = $('vdlgT');
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-video],[data-img]'); if (!b || typeof dlg.showModal !== 'function' || b.closest('.cf:not(.on)')) return;
    e.preventDefault(); t.textContent = b.dataset.title || '';
    const isVid = !!b.dataset.video; v.hidden = !isVid; im.hidden = isVid; dlg.classList.toggle('isimg', !isVid); dlg.classList.toggle('wide', !!b.dataset.wide);
    if (isVid){ v.src = b.dataset.video; dlg.showModal(); v.play().catch(() => {}); }
    else { im.src = b.dataset.img; im.alt = b.querySelector('img') ? b.querySelector('img').alt : ''; dlg.showModal(); }
  });
  dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('.vx')) dlg.close(); });
  dlg.addEventListener('close', () => { v.pause(); v.removeAttribute('src'); v.load(); });
}
