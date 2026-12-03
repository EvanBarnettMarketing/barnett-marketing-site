// Home hero: magnetic particle logo opening that lands in the nav, word-by-word headline, and a stage of three
// iPhone 17 Pros (website form, Instagram chat, owner's lock screen) that plays a sample inquiry.
// Animations play for every visitor (Evan's call, Dec 3).
import { buildAll } from './ip17.js';
import { playMagnet } from './magnet.js';

const $ = id => document.getElementById(id);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
buildAll();

const hero = $('top'), opn = $('opn'), navlogo = $('navlogo');

/* ---------- opening: "magnetic assembly" — purple particles snap into the logo, a light sweep, then it lands in the nav ---------- */
if (hero && opn){
  // the nav logo that is showing: white over the sky, dark once the nav turns solid
  const navTarget = () => [document.querySelector('.navlogoW'), navlogo].find(e => e && e.getBoundingClientRect().height > 0) || navlogo;
  const play = () => {
    document.body.classList.add('intro'); hero.classList.remove('go'); void hero.offsetWidth;
    playMagnet({overlay: opn, target: navTarget, onReveal: () => hero.classList.add('go'), onDone: () => document.body.classList.remove('intro')});
  };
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
