// Home page: work coverflow, bento demos, how-it-works.
// Evan (Dec 3): animations play for every visitor, including phones with Reduce Motion turned on
const reduce = false;

/* ---------- work coverflow: 3D fan, hover lift and tilt, tap to pop up ---------- */
const stage = document.getElementById('cfstage');
if (stage){
  const all = [...stage.querySelectorAll('.cf')], pills = [...document.querySelectorAll('.wfil [data-f]')], live = document.getElementById('cflive');
  let list = all.slice(), at = 2, paused = false, seen = false, hold = 0;
  function place(){
    const w = stage.clientWidth, mob = w < 640;
    const X = mob ? [0, 58, 98, 128] : [0, 66, 118, 160], S = [1, .84, .7, .6], R = mob ? [0, 16, 24, 28] : [0, 20, 30, 34], Z = [0, -120, -240, -330];
    all.forEach(el => { if (!list.includes(el)){ el.classList.add('out'); el.classList.remove('on'); el.setAttribute('aria-hidden', 'true'); el.querySelector('.cfi').tabIndex = -1; } });
    list.forEach((el, i) => {
      let o = i - at; const n = list.length;
      if (o > n / 2) o -= n; if (o < -n / 2) o += n;            // wrap so the fan stays balanced
      const a = Math.min(Math.abs(o), 3), s = Math.sign(o);
      el.classList.remove('out'); el.classList.toggle('on', a === 0); el.classList.toggle('far', Math.abs(o) >= 3);
      el.style.setProperty('--x', s * X[a] + '%'); el.style.setProperty('--s', S[a]); el.style.setProperty('--ry', (-s * R[a]) + 'deg'); el.style.setProperty('--z', Z[a] + 'px');
      el.style.zIndex = 10 - a; el.setAttribute('aria-hidden', a === 0 ? 'false' : 'true'); el.querySelector('.cfi').tabIndex = a === 0 ? 0 : -1;
    });
    const cur = list[at]; if (cur && live) live.textContent = (at + 1) + ' of ' + list.length + ': ' + cur.querySelector('.cfi').getAttribute('aria-label');
  }
  const go = d => { if (!list.length) return; at = (at + d + list.length) % list.length; place(); };
  const nudge = () => { hold = Date.now() + 9000; };
  document.getElementById('cfprev').onclick = () => { nudge(); go(-1); };
  document.getElementById('cfnext').onclick = () => { nudge(); go(1); };
  // a side card comes to the centre first; the centre card pops up (handled by the shared player)
  stage.addEventListener('click', e => { const c = e.target.closest('.cf'); if (c && !c.classList.contains('on')){ e.preventDefault(); e.stopPropagation(); nudge(); at = list.indexOf(c); place(); } }, true);
  stage.addEventListener('keydown', e => { if (e.key === 'ArrowLeft'){ nudge(); go(-1); } if (e.key === 'ArrowRight'){ nudge(); go(1); } });
  // hover: the card lifts towards you and tilts after the pointer
  all.forEach(el => {
    const card = el.querySelector('.cfi');
    card.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = card.getBoundingClientRect(); const px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
      el.style.setProperty('--tx', (py * -10).toFixed(2) + 'deg'); el.style.setProperty('--ty', (px * 12).toFixed(2) + 'deg'); el.style.setProperty('--gx', (px * 100 + 50) + '%'); el.style.setProperty('--gy', (py * 100 + 50) + '%'); el.classList.add('hov'); });
    card.addEventListener('pointerleave', () => { el.classList.remove('hov'); el.style.setProperty('--tx', '0deg'); el.style.setProperty('--ty', '0deg'); });
  });
  // swipe
  let sx = null;
  stage.addEventListener('pointerdown', e => { sx = e.clientX; });
  stage.addEventListener('pointerup', e => { if (sx === null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 40){ nudge(); go(dx < 0 ? 1 : -1); } });
  pills.forEach(b => b.onclick = () => {
    pills.forEach(x => x.setAttribute('aria-pressed', x === b)); const f = b.dataset.f;
    list = all.filter(el => el.dataset.tags.split(' ').includes(f)); at = Math.floor((list.length - 1) / 2); nudge(); place();
  });
  stage.addEventListener('pointerenter', () => paused = true); stage.addEventListener('pointerleave', () => paused = false);
  stage.addEventListener('focusin', () => paused = true); stage.addEventListener('focusout', () => paused = false);
  // the fan deals itself out the first time it comes into view, then turns every few seconds
  new IntersectionObserver(es => { seen = es[0].isIntersecting; if (seen && !stage.classList.contains('dealt')) stage.classList.add('dealt'); }, {threshold: .3}).observe(stage);
  setInterval(() => { if (seen && !paused && !document.hidden && Date.now() > hold && list.length > 1) go(1); }, 4200);
  place(); requestAnimationFrame(() => stage.classList.add('ready'));
  addEventListener('resize', place);
}

/* ---------- bento: cards rise in with a spring, then each one plays its little demo ---------- */
const sleep = ms => new Promise(r => setTimeout(r, ms));
const io = (el, fn, th = .25) => new IntersectionObserver(es => fn(es[0].isIntersecting), {threshold: th}).observe(el);
const bxg = document.getElementById('bxg');
if (bxg){
  io(bxg, on => { if (on) bxg.classList.add('in'); }, .12);

  // feature tags: one lights up at a time
  const tags = [...document.querySelectorAll('#tg span')]; let ti = 0, tOn = false;
  io(document.getElementById('tg'), on => tOn = on);
  setInterval(() => { if (!tOn || document.hidden) return; tags.forEach((t, i) => t.classList.toggle('on', i === ti)); ti = (ti + 1) % tags.length; }, 1300);

  // approval card: the cursor clicks Approve, the reply goes live
  const apv = document.getElementById('apv'), yes = document.getElementById('apvY'), cur = document.getElementById('apvC'), st = document.getElementById('apvS');
  let aOn = false, aRun = false;
  async function approve(){
    if (aRun) return; aRun = true;
    while (aOn){
      apv.classList.remove('ok'); st.textContent = 'Waiting for you';
      cur.style.transition = 'none'; cur.style.left = (apv.clientWidth - 22) + 'px'; cur.style.top = (apv.clientHeight + 4) + 'px'; void cur.offsetWidth; cur.style.transition = '';
      await sleep(900);
      cur.style.left = (yes.offsetLeft + yes.offsetWidth / 2 - 4) + 'px'; cur.style.top = (yes.offsetTop + yes.offsetHeight / 2 - 2) + 'px';
      await sleep(1000); yes.classList.add('prs'); await sleep(170); yes.classList.remove('prs');
      apv.classList.add('ok'); st.textContent = 'Live ✓'; yes.textContent = 'Approved';
      await sleep(3200); yes.textContent = 'Approve';
    }
    aRun = false;
  }
  io(apv, on => { aOn = on; if (on) approve(); }, .5);

  // booking phone: tap a day, a time, confirm; the confirmation slides up; the reminder arrives
  const C = document.getElementById('bkC'), tap = document.getElementById('bkTap'), days = [...document.querySelectorAll('#bkD span')], times = [...document.querySelectorAll('#bkT span')];
  const go = document.getElementById('bkG'), okS = document.getElementById('bkO'), rem = document.getElementById('bkR');
  let bOn = false, bRun = false;
  const at = el => { let x = el.offsetWidth / 2, y = el.offsetHeight / 2, e = el; while (e && e !== C){ x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; } tap.style.left = x + 'px'; tap.style.top = y + 'px'; };
  const press = async el => { at(el); await sleep(600); tap.classList.remove('hit'); void tap.offsetWidth; tap.classList.add('hit'); el.classList.add('prs'); await sleep(160); el.classList.remove('prs'); };
  async function book(){
    if (bRun) return; bRun = true;
    while (bOn){
      [...days, ...times].forEach(x => x.classList.remove('sel')); go.classList.remove('rdy'); okS.classList.remove('on'); rem.classList.remove('on');
      tap.classList.remove('on'); at(days[1]); await sleep(700); tap.classList.add('on');
      await press(days[3]); days[3].classList.add('sel'); await sleep(450);
      await press(times[4]); times[4].classList.add('sel'); go.classList.add('rdy'); await sleep(450);
      await press(go); await sleep(200); tap.classList.remove('on'); okS.classList.add('on');
      await sleep(1800); rem.classList.add('on');
      await sleep(3600);
    }
    bRun = false;
  }
  io(C, on => { bOn = on; if (on) book(); }, .3);

  // the booking phone turns a little toward the pointer
  const mp = document.getElementById('bxmp'), ph = mp.querySelector('.ip17');
  mp.parentElement.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = mp.getBoundingClientRect(); ph.style.setProperty('--ry', (((e.clientX - r.left) / r.width - .5) * 16).toFixed(2) + 'deg'); ph.style.setProperty('--rx', (-((e.clientY - r.top) / r.height - .5) * 10).toFixed(2) + 'deg'); });
  mp.parentElement.addEventListener('pointerleave', () => { ph.style.setProperty('--ry', '0deg'); ph.style.setProperty('--rx', '0deg'); });
}
const hwl = document.getElementById('hwl');
if (hwl) io(hwl, on => { if (on) hwl.classList.add('in'); }, .2);
// the three small step screens replay every few seconds while the section is on screen
if (hwl){
  let on = false, t = 0;
  const replay = () => { hwl.classList.remove('play'); void hwl.offsetWidth; hwl.classList.add('play'); };
  io(hwl, v => { on = v; if (v && !t){ replay(); t = setInterval(() => { if (on && !document.hidden) replay(); }, 7000); } }, .2);
}
