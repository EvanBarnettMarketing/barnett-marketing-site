// Home hero (vector version): SVG mountain scene + live 3D logo between the far ranges and the summit.
// Everything is drawn as vectors or rendered live at the screen's full resolution, so it stays sharp.
// Animations play for every visitor (Evan's call, Dec 3).
import { LOGO } from './logo-path.js';

const hero = document.getElementById('top');
const PX = 1150, PY = 720;   // summit of the foreground peak, in scene units (scene is 1000 units tall)

if (hero && hero.classList.contains('hero4')){
  const back = document.getElementById('h4back'), front = document.getElementById('h4front');
  const box = document.getElementById('h3logo'), canvas = document.getElementById('h3gl'), copy = document.getElementById('h3copy');
  const layers = [['.h4m1', 5, .03], ['.h4m2', 9, .06], ['.h4m3', 14, .1], ['.h4m4', 20, .15], ['.h4pk', 28, .2], ['.h4hiker', 28, .2]]
    .map(([s, p, y]) => [hero.querySelectorAll(s), p, y]);
  let gl = null, visible = true, k = 1;

  // vector stand-in for the 3D logo (shown until WebGL is ready, and if it is not available)
  const d = LOGO.map(f => { let s = 'M' + f[0] + ' ' + f[1]; for (let i = 2; i < f.length; i += 2) s += 'L' + f[i] + ' ' + f[i + 1]; return s + 'Z'; }).join('');
  const depth = Array.from({length: 12}, (_, i) => `<path d="${d}" fill="${i < 6 ? '#3B22A8' : '#2A1880'}" transform="translate(${(12 - i) * .9} ${(12 - i) * .55})"/>`).join('');
  document.getElementById('h4vlogo').innerHTML = `<svg viewBox="-10 -10 300 213" aria-hidden="true"><defs><linearGradient id="h4lg" x1="0" y1="0" x2="1" y2=".35"><stop offset="0" stop-color="#3D66FF"/><stop offset=".5" stop-color="#7650FF"/><stop offset="1" stop-color="#C064FF"/></linearGradient><linearGradient id="h4lh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>${depth}<path d="${d}" fill="url(#h4lg)"/><path d="${d}" fill="url(#h4lh)"/><path d="${d}" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.2"/></svg>`;

  // frame the scene so the summit sits where it should on any screen shape, and put the logo above it
  function layout(){
    const W = hero.clientWidth, H = hero.clientHeight, mob = W < 760;
    const vbw = 1000 * W / H, x0 = PX - (mob ? .6 : .72) * vbw;
    k = H / 1000;
    const lw = mob ? Math.min(.66 * vbw, 330) : Math.min(600, .42 * vbw), lh = lw / 1.445, cy = PY - .36 * lh;
    // on narrow screens the text sits on top: push the scene down so the logo starts below the buttons
    const textEnd = mob ? (copy.offsetTop + copy.offsetHeight) / k + 14 : 0;
    const ys = mob ? Math.max(0, Math.min(250, textEnd - (cy - lh / 2))) : 0;
    [back, front].forEach(s => s.setAttribute('viewBox', `${x0} ${-ys} ${vbw} 1000`));
    // the box is drawn large (for the opening, when the logo starts big in the middle of the screen) and scaled down to its spot
    const fw = lw * k, fh = lh * k, fx = (PX - x0) * k, fy = (cy + ys) * k;
    const big = Math.max(1, (mob ? .86 * W : Math.min(.6 * W, 760)) / fw), bw = fw * big, bh = fh * big;
    Object.assign(box.style, {left: fx - bw / 2 + 'px', top: fy - bh / 2 + 'px', width: bw + 'px', height: bh + 'px'});
    box.style.setProperty('--fs', (1 / big).toFixed(4));
    box.style.setProperty('--cx', (W / 2 - fx).toFixed(1) + 'px'); box.style.setProperty('--cy', (H * (mob ? .4 : .46) - fy).toFixed(1) + 'px');
    const hk = hero.querySelector('.hk'); if (hk) hk.setAttribute('transform', `translate(${PX + 12} ${PY}) scale(${mob ? .62 : 1})`);
    if (gl) gl.resize();
  }
  layout();
  new ResizeObserver(layout).observe(hero);

  const go = () => { hero.classList.remove('pre'); hero.classList.add('go'); };
  document.addEventListener('bm:replay', () => { hero.classList.remove('go'); hero.classList.add('pre'); void hero.offsetWidth; requestAnimationFrame(() => { go(); if (gl) gl.intro(2600); }); });

  (async () => {
    try {
      const {createLogo3D} = await import('./logo3d.js');
      gl = createLogo3D(canvas, {fill: .8, maxDpr: Math.min(window.devicePixelRatio || 1, 2.5)});
      layout(); gl.renderAt(0); box.classList.add('gl');
    } catch (e){ gl = null; box.classList.remove('gl'); }
    requestAnimationFrame(() => { go(); if (gl){ gl.intro(2600); gl.start(); } });
  })();

  new IntersectionObserver(es => { visible = es[0].isIntersecting; if (!gl) return; if (visible && !document.hidden) gl.start(); else gl.stop(); }, {threshold: .02}).observe(hero);
  document.addEventListener('visibilitychange', () => { if (!gl) return; if (document.hidden) gl.stop(); else if (visible) gl.start(); });

  // depth: near layers move more than far ones with the pointer, the tilt of the phone, and on scroll
  let mx = 0, my = 0, sx = 0, sy = 0, raf = 0;
  const tick = () => { if (!raf) raf = requestAnimationFrame(step); };
  hero.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = hero.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width - .5; my = (e.clientY - r.top) / r.height - .5; if (gl) gl.setPointer(mx, my); tick(); });
  hero.addEventListener('pointerleave', () => { mx = my = 0; if (gl) gl.setPointer(0, 0); tick(); });
  addEventListener('deviceorientation', e => { if (e.gamma == null) return; mx = Math.max(-.5, Math.min(.5, e.gamma / 50)); my = Math.max(-.5, Math.min(.5, (e.beta - 45) / 60)); if (gl) gl.setPointer(mx, my); tick(); });
  addEventListener('scroll', tick, {passive: true});
  function step(){
    raf = 0; sx += (mx - sx) * .1; sy += (my - sy) * .1;
    const y = Math.min(scrollY, hero.clientHeight);
    layers.forEach(([els, p, f]) => els.forEach(el => { el.style.translate = `${(-sx * p).toFixed(2)}px ${(-sy * p * .5 + y * f / k).toFixed(2)}px`; }));
    box.style.translate = `${(-sx * 22).toFixed(2)}px ${(-sy * 12 + y * .12).toFixed(2)}px`;
    copy.style.setProperty('--sy', (y * .3) + 'px');
    copy.style.opacity = String(Math.max(0, 1 - y / (hero.clientHeight * .55)));
    if (Math.abs(mx - sx) > .002 || Math.abs(my - sy) > .002) tick();
  }
}

// shared player: [data-video] buttons open the clip, [data-img] buttons open the image
const dlg = document.getElementById('vdlg');
if (dlg){
  const v = document.getElementById('vdlgV'), im = document.getElementById('vdlgI'), t = document.getElementById('vdlgT');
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
