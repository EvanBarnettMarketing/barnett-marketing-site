// Home page: work coverflow + phone-in-hand app screen.
// Evan (Dec 3): animations play for every visitor, including phones with Reduce Motion turned on
const reduce = false;

/* ---------- work coverflow ---------- */
const stage = document.getElementById('cfstage');
if (stage){
  const all = [...stage.querySelectorAll('.cf')], pills = [...document.querySelectorAll('.wfil [data-f]')], live = document.getElementById('cflive');
  let list = all.slice(), at = 2, timer = 0, paused = false, seen = false, hold = 0;
  const W = () => stage.clientWidth;
  function place(){
    const w = W(), mob = w < 640, step1 = mob ? .58 : .66, step2 = mob ? 1.02 : 1.16, step3 = mob ? 1.36 : 1.56;
    all.forEach(el => { if (!list.includes(el)){ el.classList.add('out'); el.classList.remove('on'); el.style.zIndex = 0; el.setAttribute('aria-hidden', 'true'); el.querySelector('.cfi').tabIndex = -1; } });
    list.forEach((el, i) => {
      let o = i - at; const n = list.length;
      if (o > n / 2) o -= n; if (o < -n / 2) o += n;            // wrap around so cards stay balanced on both sides
      const a = Math.abs(o), s = Math.sign(o);
      const x = a === 0 ? 0 : s * (a === 1 ? step1 : a === 2 ? step2 : step3) * 100;
      const sc = [1, .84, .7, .58][Math.min(a, 3)];
      el.classList.remove('out'); el.classList.toggle('on', a === 0); el.classList.toggle('far', a >= 3);
      el.style.transform = `translate(-50%, -50%) translateX(${x}%) scale(${sc})`;
      el.style.zIndex = 10 - a; el.style.setProperty('--dim', a === 0 ? 0 : a === 1 ? .12 : .28);
      el.setAttribute('aria-hidden', a === 0 ? 'false' : 'true'); el.querySelector('.cfi').tabIndex = a === 0 ? 0 : -1;
    });
    const cur = list[at]; if (cur && live) live.textContent = (at + 1) + ' of ' + list.length + ': ' + cur.querySelector('b').textContent;
  }
  const go = d => { if (!list.length) return; at = (at + d + list.length) % list.length; place(); };
  const nudge = () => { hold = Date.now() + 9000; };
  document.getElementById('cfprev').onclick = () => { nudge(); go(-1); };
  document.getElementById('cfnext').onclick = () => { nudge(); go(1); };
  // clicking a side card brings it to the centre instead of opening it
  stage.addEventListener('click', e => { const c = e.target.closest('.cf'); if (c && !c.classList.contains('on')){ e.preventDefault(); e.stopPropagation(); nudge(); at = list.indexOf(c); place(); } }, true);
  stage.addEventListener('keydown', e => { if (e.key === 'ArrowLeft'){ nudge(); go(-1); } if (e.key === 'ArrowRight'){ nudge(); go(1); } });
  // swipe
  let sx = null;
  stage.addEventListener('pointerdown', e => { sx = e.clientX; });
  stage.addEventListener('pointerup', e => { if (sx === null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 40){ nudge(); go(dx < 0 ? 1 : -1); } });
  pills.forEach(b => b.onclick = () => {
    pills.forEach(x => x.setAttribute('aria-pressed', x === b)); const f = b.dataset.f;
    list = all.filter(el => el.dataset.tags.split(' ').includes(f)); at = Math.min(Math.floor((list.length - 1) / 2), list.length - 1); nudge(); place();
  });
  stage.addEventListener('pointerenter', () => paused = true); stage.addEventListener('pointerleave', () => paused = false);
  stage.addEventListener('focusin', () => paused = true); stage.addEventListener('focusout', () => paused = false);
  new IntersectionObserver(es => { seen = es[0].isIntersecting; }, {threshold: .3}).observe(stage);
  if (!reduce) timer = setInterval(() => { if (seen && !paused && !document.hidden && Date.now() > hold && list.length > 1) go(1); }, 4200);
  place(); requestAnimationFrame(() => stage.classList.add('ready'));
  addEventListener('resize', place);
}

/* ---------- phone in hand: map the live screen onto the photo's phone ---------- */
const hand = document.getElementById('a3hand'), scr = document.getElementById('a3scr');
if (hand && scr){
  // screen corners in the photo, as fractions of the image (top-left, top-right, bottom-right, bottom-left)
  const Q = [[.38571, .02666], [.93333, .10663], [.65, .885], [.08095, .82407]], SW = 375, SH = 812;
  function solve(A, b){ const n = b.length; for (let i = 0; i < n; i++){ let m = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[m][i])) m = r; [A[i], A[m]] = [A[m], A[i]]; [b[i], b[m]] = [b[m], b[i]];
      for (let r = i + 1; r < n; r++){ const f = A[r][i] / A[i][i]; for (let c = i; c < n; c++) A[r][c] -= f * A[i][c]; b[r] -= f * b[i]; } }
    const x = new Array(n); for (let i = n - 1; i >= 0; i--){ let s = b[i]; for (let c = i + 1; c < n; c++) s -= A[i][c] * x[c]; x[i] = s / A[i][i]; } return x; }
  function fit(){
    const w = hand.clientWidth, h = hand.clientHeight, src = [[0, 0], [SW, 0], [SW, SH], [0, SH]], dst = Q.map(([x, y]) => [x * w, y * h]);
    const A = [], b = [];
    for (let i = 0; i < 4; i++){ const [u, v] = src[i], [x, y] = dst[i];
      A.push([u, v, 1, 0, 0, 0, -u * x, -v * x]); b.push(x); A.push([0, 0, 0, u, v, 1, -u * y, -v * y]); b.push(y); }
    const k = solve(A, b);
    scr.style.transform = `matrix3d(${k[0]},${k[3]},0,${k[6]},${k[1]},${k[4]},0,${k[7]},0,0,1,0,${k[2]},${k[5]},0,1)`;
  }
  fit(); new ResizeObserver(fit).observe(hand);

  // counters tick up the first time the phone comes into view; a new-lead banner drops in now and then
  const nums = [...scr.querySelectorAll('[data-count]')], ban = document.getElementById('pban'), vis = document.getElementById('a3vis');
  let counted = false, loop = 0;
  const count = () => { if (counted) return; counted = true; if (reduce) return;
    nums.forEach(el => { const end = +el.dataset.count, t0 = performance.now(); const step = now => { const p = Math.min(1, (now - t0) / 1100); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); }); };
  new IntersectionObserver(es => { const on = es[0].isIntersecting; vis.classList.toggle('live', on);
    if (on){ count(); if (!reduce && !loop){ const show = () => { ban.classList.add('in'); setTimeout(() => ban.classList.remove('in'), 3200); }; setTimeout(show, 900); loop = setInterval(show, 7000); } }
    else if (loop){ clearInterval(loop); loop = 0; } }, {threshold: .35}).observe(vis);

  // depth on scroll: cards and the giant word drift at different speeds
  if (!reduce){
    const word = vis.querySelector('.a3word'), c1 = vis.querySelector('.c1'), c2 = vis.querySelector('.c2');
    let raf = 0;
    const step = () => { raf = 0; const r = vis.getBoundingClientRect(), p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
      if (Math.abs(p) > 1.4) return;
      word.style.transform = `translate(-50%, ${p * 60}px)`; c1.style.setProperty('--py', (p * -70) + 'px'); c2.style.setProperty('--py', (p * 50) + 'px'); hand.style.setProperty('--py', (p * -24) + 'px'); };
    addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(step); }, {passive: true}); step();
  }
}
