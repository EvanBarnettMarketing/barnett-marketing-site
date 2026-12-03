// Home "Made to get you booked": a laptop in the sky that shows each full homepage design live (iframe, so the
// text stays sharp at any screen resolution) and scrolls it slowly from top to bottom, then moves to the next one.
// The top-of-page screenshot sits over the screen while a design loads, so switching never shows a blank screen.
const lps = document.getElementById('lps');
if (lps){
  const sec = lps.closest('.lap'), lpx = document.getElementById('lpx'), ifr = document.getElementById('lpi'), img = document.getElementById('lpf');
  const open = [document.getElementById('lpa'), document.getElementById('lpo')], tabs = [...document.querySelectorAll('.lpt')];
  const VW = 1440, VH = 900, SPEED = 230, HOLD_TOP = 1800, HOLD_END = 2200; // iframe px per second, ms
  let at = 0, k = 1, y = 0, maxY = 0, phase = 'wait', t0 = 0, last = 0, seen = false, loaded = false, hold = 0, shownAt = 0;

  const fit = () => { k = lps.clientWidth / VW; draw(); };
  const draw = () => { ifr.style.transform = `scale(${k}) translateY(${-y}px)`; tabs[at].style.setProperty('--p', maxY ? (y / maxY).toFixed(4) : 0); };

  function show(i, user){
    tabs[at].style.setProperty('--p', 0);
    at = (i + tabs.length) % tabs.length; const t = tabs[at], n = t.dataset.n;
    tabs.forEach(b => b.setAttribute('aria-pressed', b === t ? 'true' : 'false'));
    const url = 'designs/' + n + '.html';
    open.forEach(a => a.href = url);
    open[0].setAttribute('aria-label', 'Open the ' + t.dataset.t + ' homepage design in a new tab');
    ifr.title = t.dataset.t + ' homepage design';
    img.src = 'img/web-' + n + '.jpg'; img.classList.remove('off');
    y = 0; maxY = Math.max(0, +t.dataset.h - VH); ifr.style.height = t.dataset.h + 'px'; draw();
    loaded = false; phase = 'wait'; shownAt = performance.now();
    if (user) hold = Date.now() + 1500;
    const strip = t.parentElement; if (strip.scrollWidth > strip.clientWidth + 2) strip.scrollTo({left: t.offsetLeft - strip.offsetLeft - 20, behavior: 'smooth'});
    setTimeout(() => { ifr.src = url; }, 260);
  }
  // the design page tells us when it has loaded (and how tall it is); until then the screenshot stays on screen,
  // so a slow or blocked frame never shows as a blank screen
  addEventListener('message', e => {
    if (e.source !== ifr.contentWindow || !e.data || e.data.bm !== 'design' || loaded) return;
    const h = +e.data.h; if (h > VH){ ifr.style.height = h + 'px'; maxY = h - VH; }
    setTimeout(() => { img.classList.add('off'); loaded = true; phase = 'top'; t0 = performance.now(); }, 200);
  });
  tabs.forEach((b, i) => b.addEventListener('click', () => show(i, true)));

  function tick(now){
    const dt = Math.min(64, now - (last || now)); last = now;
    if (seen && loaded && !document.hidden && Date.now() > hold){
      if (phase === 'top' && now - t0 > HOLD_TOP) phase = 'run';
      else if (phase === 'run'){
        // ease in over the first 400 px and out over the last 400 px
        const edge = Math.min(y, maxY - y), f = Math.max(.18, Math.min(1, edge / 400 + .18));
        y = Math.min(maxY, y + SPEED * f * dt / 1000); draw();
        if (y >= maxY){ phase = 'end'; t0 = now; }
      } else if (phase === 'end' && now - t0 > HOLD_END){ phase = 'wait'; show(at + 1); }
    }
    // if a design can't load here, keep the switcher moving through the screenshots
    else if (seen && !loaded && started && !document.hidden && Date.now() > hold && now - shownAt > 9000) show(at + 1);
    requestAnimationFrame(tick);
  }

  // load the first design only when the section gets close, and only scroll while it is on screen
  let started = false;
  new IntersectionObserver(es => {
    seen = es[0].isIntersecting;
    if (seen && !started){ started = true; show(0); }
  }, {rootMargin: '400px 0px'}).observe(sec);
  // pause while the pointer rests on the screen, so it can be read
  lps.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hold = Infinity; });
  lps.addEventListener('pointerleave', () => { hold = Date.now() + 600; });
  // a little parallax on the sky
  const bg = sec.querySelector('.lapbg img');
  addEventListener('scroll', () => { const r = sec.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; bg.style.setProperty('--lpy', (r.top * -.12).toFixed(1) + 'px'); }, {passive: true});
  new ResizeObserver(fit).observe(lps); fit();
  requestAnimationFrame(tick);
}
