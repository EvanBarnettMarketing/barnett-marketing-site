// "Magnetic assembly" logo intro (Evan, Dec 3): hundreds of tiny purple particles drift on screen, get pulled
// together and snap into the Barnett mark, a light sweep passes over the finished logo, then it flies into the nav.
// One colour only (#7955FF). Particles are drawn on a canvas at the screen's full pixel density; the finished logo
// is an SVG, so both stay sharp on any display.
import { LOGO } from './logo-path.js';

const PURPLE = '#7955FF';
const VBW = 280, VBH = 193;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const rnd = (a, b) => a + Math.random() * (b - a);
const pathD = () => LOGO.map(f => { let s = 'M' + f[0] + ' ' + f[1]; for (let i = 2; i < f.length; i += 2) s += 'L' + f[i] + ' ' + f[i + 1]; return s + 'Z'; }).join('');

let running = null;

// overlay: a fixed full-screen element; target(): the nav logo <img> to land on (lockup, mark on the left)
export function playMagnet({overlay, target, onReveal, onDone}){
  if (running) running.cancel();
  let cancelled = false; const timers = [];
  const later = (ms, fn) => timers.push(setTimeout(() => { if (!cancelled) fn(); }, ms));
  overlay.hidden = false; overlay.style.animation = 'none'; overlay.classList.remove('out', 'gone'); overlay.innerHTML = '';

  const vw = innerWidth, vh = innerHeight, dpr = Math.min(window.devicePixelRatio || 1, 3);
  const lw = Math.min(vw * .56, 360), lh = lw * VBH / VBW, cx = vw / 2, cy = vh / 2 - Math.min(24, vh * .03);
  const x0 = cx - lw / 2, y0 = cy - lh / 2;

  // canvas for the particles
  const cv = document.createElement('canvas'); cv.className = 'mgc'; cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr);
  const ctx = cv.getContext('2d'); ctx.scale(dpr, dpr);
  // the finished logo (vector) with a light sweep clipped to its shape
  const d = pathD();
  overlay.insertAdjacentHTML('beforeend', `<div class="mgl" style="left:${x0}px;top:${y0}px;width:${lw}px;height:${lh}px">
    <svg viewBox="0 0 ${VBW} ${VBH}" aria-hidden="true"><defs><clipPath id="mgclip"><path d="${d}"/></clipPath>
    <linearGradient id="mgsw" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
    <path d="${d}" fill="${PURPLE}" stroke="none"/><g clip-path="url(#mgclip)"><rect class="mgsw" x="-120" y="-40" width="90" height="280" fill="url(#mgsw)" stroke="none" transform="skewX(-18)"/></g></svg></div>`);
  overlay.prepend(cv);
  const mgl = overlay.querySelector('.mgl'), sw = overlay.querySelector('.mgsw');

  // sample target points inside the mark (more on the edges so the shape reads crisply)
  const off = document.createElement('canvas'), S = 2; off.width = Math.ceil(lw * S); off.height = Math.ceil(lh * S);
  const oc = off.getContext('2d'); oc.scale(lw * S / VBW, lh * S / VBH); oc.fill(new Path2D(d));
  const img = oc.getImageData(0, 0, off.width, off.height).data, W = off.width, H = off.height;
  const on = (x, y) => x >= 0 && y >= 0 && x < W && y < H && img[(y * W + x) * 4 + 3] > 128;
  const inner = [], edge = [], step = 3;
  for (let y = 0; y < H; y += step) for (let x = (y / step) % 2 ? 1 : 0; x < W; x += step) {
    if (!on(x, y)) continue;
    const isEdge = !on(x - 3, y) || !on(x + 3, y) || !on(x, y - 3) || !on(x, y + 3);
    (isEdge ? edge : inner).push([x0 + x / S, y0 + y / S]);
  }
  const mob = vw < 700, N = mob ? 760 : 1400;
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--){ const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  shuffle(inner); shuffle(edge);
  const nEdge = Math.min(edge.length, Math.round(N * .42)), targets = edge.slice(0, nEdge).concat(inner.slice(0, N - nEdge));

  // particles start as loose dust spread over the screen, mostly away from the logo
  const spin = Math.random() < .5 ? 1 : -1;
  const P = targets.map(([tx, ty]) => {
    let sx, sy; do { sx = rnd(-.05, 1.05) * vw; sy = rnd(-.05, 1.05) * vh; } while (Math.hypot(sx - cx, sy - cy) < lw * .55);
    const dx = tx - sx, dy = ty - sy, dist = Math.hypot(dx, dy), curl = (Math.random() < .8 ? spin : -spin) * rnd(.18, .42) * dist;
    return {sx, sy, tx, ty, ux: dx / dist, uy: dy / dist, kx: (sx + tx) / 2 - dy / dist * curl, ky: (sy + ty) / 2 + dx / dist * curl,
      d: rnd(0, 300) + (dist / Math.hypot(vw, vh)) * 160, D: rnd(820, 1020), r: rnd(1.1, 2.4), a: rnd(.45, 1), ph: rnd(0, 6.28), wob: rnd(4, 10)};
  });

  const T_IN = 260, T_PULL = 300;                  // fade-in, then the pull starts
  const pull = u => u * u * (1.15 * u - .15);      // weak far away, stronger as they close in (magnet)
  let t0 = 0, raf = 0, snapped = false;
  function frame(now){
    if (cancelled) return;
    if (!t0) t0 = now;
    const t = now - t0;
    ctx.clearRect(0, 0, vw, vh); ctx.fillStyle = PURPLE;
    let done = 0;
    for (const p of P){
      const u = clamp((t - T_PULL - p.d) / p.D, 0, 1);
      let x, y, r = p.r, a = p.a * clamp(t / T_IN, 0, 1);
      if (u <= 0){                                  // drifting dust
        x = p.sx + Math.sin(t / 900 + p.ph) * p.wob; y = p.sy + Math.cos(t / 1100 + p.ph) * p.wob;
      } else if (u < 1){                            // pulled in along a slightly curved path
        const e = pull(u), m = 1 - e;
        x = m * m * p.sx + 2 * m * e * p.kx + e * e * p.tx; y = m * m * p.sy + 2 * m * e * p.ky + e * e * p.ty;
        x += Math.sin(t / 900 + p.ph) * p.wob * m; y += Math.cos(t / 1100 + p.ph) * p.wob * m;
        r = p.r + (1.15 - p.r) * e; a = p.a + (1 - p.a) * e;
      } else {                                      // snap: a tiny spring along the direction it arrived from
        const s = t - T_PULL - p.d - p.D, k = Math.exp(-s / 70) * Math.sin(s / 24) * 3.2;
        x = p.tx + p.ux * k; y = p.ty + p.uy * k; r = 1.15; a = 1; if (s > 260) done++;
      }
      ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (!snapped && done > P.length * .96){ snapped = true; finish(); }
    raf = requestAnimationFrame(frame);
  }

  let resolve; const finished = new Promise(r => resolve = r);
  function finish(){
    // the dots fuse into the solid mark, a soft glow pulses once, then the light sweeps across
    mgl.classList.add('on'); cv.classList.add('fade');
    sw.animate([{transform: 'skewX(-18) translateX(0)'}, {transform: 'skewX(-18) translateX(460px)'}], {duration: 720, delay: 260, easing: 'cubic-bezier(.45,0,.2,1)', fill: 'forwards'});
    later(900, fly);
  }
  function fly(){
    cancelAnimationFrame(raf); cv.remove();
    const tgt = target && target();
    if (onReveal) onReveal();
    overlay.classList.add('out');
    if (!tgt){ mgl.animate([{opacity: 1}, {opacity: 0}], {duration: 400, fill: 'forwards'}); later(420, end); return; }
    const b = tgt.getBoundingClientRect();
    const markW = b.height * 272 / 192, mx = b.left + b.height * 136 / 192, my = b.top + b.height / 2;
    const s = markW / lw, dx = mx - cx, dy = my - cy;
    const an = mgl.animate([{transform: 'none'}, {transform: `translate(${dx}px,${dy}px) scale(${s})`}], {duration: 820, easing: 'cubic-bezier(.65,0,.25,1)', fill: 'forwards'});
    an.finished.then(() => { if (cancelled) return; mgl.animate([{opacity: 1}, {opacity: 0}], {duration: 200, fill: 'forwards'}); later(210, end); }, () => {});
  }
  function end(){ overlay.classList.add('gone'); overlay.innerHTML = ''; running = null; if (onDone) onDone(); resolve(); }

  running = {cancel(){ cancelled = true; cancelAnimationFrame(raf); timers.forEach(clearTimeout); overlay.innerHTML = ''; running = null; resolve(); }};
  later(6500, () => { if (!snapped){ snapped = true; finish(); } });   // safety net on very slow devices
  raf = requestAnimationFrame(frame);
  return finished;
}
