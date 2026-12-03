// Home hero: 3D logo opening that lands in the nav, word-by-word headline, and a stage of three
// iPhone 17 Pros (website form, Instagram chat, owner's lock screen) that plays a sample inquiry.
// Animations play for every visitor (Evan's call, Dec 3).
import { buildAll } from './ip17.js';
import { LOGO } from './logo-path.js';

const $ = id => document.getElementById(id);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
buildAll();

const hero = $('top'), opn = $('opn'), box = $('opnbox'), canvas = $('opngl'), navlogo = $('navlogo');

/* ---------- opening ---------- */
if (hero && opn){
  // vector logo, shown until WebGL is ready (and if it is not available)
  const d = LOGO.map(f => { let s = 'M' + f[0] + ' ' + f[1]; for (let i = 2; i < f.length; i += 2) s += 'L' + f[i] + ' ' + f[i + 1]; return s + 'Z'; }).join('');
  $('opnv').innerHTML = `<svg viewBox="-6 -6 292 205" aria-hidden="true"><defs><linearGradient id="opg" x1="0" y1="0" x2="1" y2=".35"><stop offset="0" stop-color="#2F55FF"/><stop offset=".5" stop-color="#6A3DFF"/><stop offset="1" stop-color="#B04BFF"/></linearGradient></defs><path d="${d}" fill="url(#opg)"/></svg>`;
  let gl = null, run = 0;
  const glReady = (async () => {
    try {
      const {createLogo3D} = await import('./logo3d.js');
      gl = createLogo3D(canvas, {fill: .8, maxDpr: Math.min(window.devicePixelRatio || 1, 2)});
      gl.renderAt(0); box.classList.add('gl');
    } catch (e){ gl = null; box.classList.remove('gl'); }
  })();

  async function play(){
    const me = ++run;
    document.body.classList.add('intro');
    opn.style.animation = 'none'; opn.classList.remove('out', 'gone');
    box.getAnimations().forEach(a => a.cancel());
    hero.classList.remove('go'); void hero.offsetWidth;
    await Promise.race([glReady, sleep(900)]); if (me !== run) return;
    if (gl){ gl.intro(1500); gl.start(); }
    await sleep(gl ? 1500 : 1100); if (me !== run) return;
    // fly into the nav: the mark is the left 272 of the lockup's 1450 x 192 pixels
    const a = box.getBoundingClientRect(), b = navlogo.getBoundingClientRect();
    const markW = b.height * 272 / 192, mx = b.left + b.height * 136 / 192, my = b.top + b.height / 2;
    const s = markW / (a.width * .79), dx = mx - (a.left + a.width / 2), dy = my - (a.top + a.height / 2);
    if (gl) gl.settle(700);
    opn.classList.add('out'); hero.classList.add('go');
    const fly = box.animate([{transform: 'none'}, {transform: `translate(${dx}px,${dy}px) scale(${s})`}], {duration: 850, easing: 'cubic-bezier(.65,0,.25,1)', fill: 'forwards'});
    try { await fly.finished; } catch (e){ return; }
    if (me !== run) return;
    document.body.classList.remove('intro');
    box.animate([{opacity: 1}, {opacity: 0}], {duration: 240, fill: 'forwards'});
    await sleep(260); if (me !== run) return;
    opn.classList.add('gone'); if (gl) gl.stop();
  }
  document.addEventListener('bm:replay', () => { scrollTo({top: 0, behavior: 'instant'}); play(); });
  play();
}

/* ---------- the stage flattens as you scroll (starts tilted back) ---------- */
const cd = $('hxcd');
if (cd){
  let raf = 0;
  const step = () => { raf = 0; const p = clamp(scrollY / (innerHeight * .55), 0, 1), e = 1 - Math.pow(1 - p, 2);
    cd.style.setProperty('--tilt', (14 * (1 - e)).toFixed(2) + 'deg'); cd.style.setProperty('--sc', (.95 + .05 * e).toFixed(4)); };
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
