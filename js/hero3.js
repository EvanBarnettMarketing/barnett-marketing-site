// Home hero: photo + live 3D logo + hiker cut-out, with an opening animation, pointer and scroll depth.
// Falls back to a pre-rendered logo image when WebGL is unavailable or the visitor prefers reduced motion.
const hero = document.getElementById('top');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

if (hero && hero.classList.contains('hero3')){
  const scene = document.getElementById('h3scene'), par = document.getElementById('h3par'), bg = document.getElementById('h3bg');
  const box = document.getElementById('h3logo'), canvas = document.getElementById('h3gl'), copy = document.getElementById('h3copy');
  let gl = null, visible = true;

  // keep the photo, logo and hiker locked together: size the scene like object-fit: cover,
  // but choose the crop so the hiker stays in view on narrow screens
  function layout(){
    const W = hero.clientWidth, H = hero.clientHeight, mob = W < 760;
    let sw, sh, left, top;
    if (!mob){ sw = Math.max(W, H * 1.5); sh = sw / 1.5; left = (W - sw) * .7; top = (H - sh) * .42; }
    else { sh = Math.max(H * .64, 430); sw = sh * 1.5; left = Math.min(0, Math.max(W - sw, W * .6 - sw * .754)); top = H - sh + Math.min(40, H * .05); }
    Object.assign(scene.style, {width: sw + 'px', height: sh + 'px', left: left + 'px', top: top + 'px'});
    if (gl) gl.resize();
  }
  layout();
  new ResizeObserver(layout).observe(hero);

  const go = () => { hero.classList.remove('pre'); hero.classList.add('go'); };
  const replay = () => { hero.classList.remove('go'); hero.classList.add('pre'); void hero.offsetWidth; requestAnimationFrame(() => { go(); if (gl) gl.intro(2100); }); };
  document.addEventListener('bm:replay', replay);

  // start once the photo is ready (or after a short wait), so the first frame is never empty
  const ready = Promise.race([bg.decode ? bg.decode().catch(() => {}) : Promise.resolve(), new Promise(r => setTimeout(r, 1400))]);

  async function boot(){
    if (!reduce){
      try {
        const {createLogo3D} = await import('./logo3d.js');
        gl = createLogo3D(canvas, {fill: .8, maxDpr: Math.min(window.devicePixelRatio || 1, 1.6)});
        layout();
        gl.renderAt(0);                      // compile shaders before the show starts
        box.classList.add('gl');
      } catch (e){ gl = null; box.classList.remove('gl'); }
    }
    await ready;
    requestAnimationFrame(() => { go(); if (gl){ gl.intro(2100); gl.start(); } });
  }
  boot();

  // pause the WebGL loop when the hero is off screen or the tab is hidden
  new IntersectionObserver(es => { visible = es[0].isIntersecting; if (!gl) return; if (visible && !document.hidden) gl.start(); else gl.stop(); }, {threshold: .02}).observe(hero);
  document.addEventListener('visibilitychange', () => { if (!gl) return; if (document.hidden) gl.stop(); else if (visible) gl.start(); });

  if (!reduce){
    // depth: the logo shifts against the photo with the pointer and on scroll
    let mx = 0, my = 0, sx = 0, sy = 0, raf = 0;
    const fine = matchMedia('(pointer: fine)').matches;
    if (fine) hero.addEventListener('pointermove', e => { const r = hero.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width - .5; my = (e.clientY - r.top) / r.height - .5; if (gl) gl.setPointer(mx, my); tick(); });
    hero.addEventListener('pointerleave', () => { mx = my = 0; if (gl) gl.setPointer(0, 0); tick(); });
    addEventListener('scroll', tick, {passive: true});
    function tick(){ if (!raf) raf = requestAnimationFrame(step); }
    function step(){
      raf = 0; sx += (mx - sx) * .12; sy += (my - sy) * .12;
      const y = Math.min(scrollY, hero.clientHeight);
      // the photo and hiker move together; the logo floats a little on its own between them
      par.style.transform = `translate3d(${-sx * 12}px, ${y * .2 - sy * 8}px, 0) scale(1.04)`;
      box.style.transform = `translate3d(${sx * 10}px, ${-y * .07 + sy * 6}px, 0)`;
      copy.style.setProperty('--sy', (y * .3) + 'px');
      copy.style.opacity = String(Math.max(0, 1 - y / (hero.clientHeight * .55)));
      if (Math.abs(mx - sx) > .002 || Math.abs(my - sy) > .002) tick();
    }
  }
}

// shared player: [data-video] buttons open the clip, [data-img] buttons open the image
const dlg = document.getElementById('vdlg');
if (dlg){
  const v = document.getElementById('vdlgV'), im = document.getElementById('vdlgI'), t = document.getElementById('vdlgT');
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-video],[data-img]'); if (!b || typeof dlg.showModal !== 'function' || b.closest('.cf:not(.on)')) return;
    e.preventDefault(); t.textContent = b.dataset.title || '';
    const isVid = !!b.dataset.video; v.hidden = !isVid; im.hidden = isVid; dlg.classList.toggle('isimg', !isVid);
    if (isVid){ v.src = b.dataset.video; dlg.showModal(); v.play().catch(() => {}); }
    else { im.src = b.dataset.img; im.alt = b.querySelector('img') ? b.querySelector('img').alt : ''; dlg.showModal(); }
  });
  dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('.vx')) dlg.close(); });
  dlg.addEventListener('close', () => { v.pause(); v.removeAttribute('src'); v.load(); });
}
