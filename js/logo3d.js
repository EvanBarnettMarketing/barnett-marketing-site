// Barnett Marketing 3D logo: glossy extruded mark with a blue-to-violet gradient.
// createLogo3D(canvas, {fill, maxDpr, preserve, base, carve}) -> {intro(ms), settle(ms), carve(p), start(), stop(), still(), renderAt(ms), setPointer(x,y), resize()}
// carve: true starts the mark solid (the arrow gap filled in); carve(p) removes the fill up to p (0..1 along the arrow path).
import * as THREE from './three.module.min.js';
import { RoomEnvironment } from './RoomEnvironment.js';
import { LOGO } from './logo-path.js';
import { FILL } from './logo-fill.js';

const ease = t => 1 - Math.pow(1 - t, 3);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export function createLogo3D(canvas, opts = {}){
  const renderer = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!opts.preserve});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, opts.maxDpr || 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .98;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;

  const toShape = f => { const pts = []; for (let i = 0; i < f.length; i += 2) pts.push(new THREE.Vector2(f[i] - 140, 96.5 - f[i + 1])); return new THREE.Shape(pts); };
  // gradient: electric blue (left) -> violet -> orchid (right), a little lighter at the top (by position, so pieces match)
  const stops = [new THREE.Color('#1F4FFF'), new THREE.Color('#5A3DFF'), new THREE.Color('#A43DFF')], c = new THREE.Color();
  function extrude(shapes, flat){
    // flat: no bevel, full thickness, a hair proud of the face, so the fill slices meet the mark and each other without seams
    const geo = flat ? new THREE.ExtrudeGeometry(shapes, {depth: 42, bevelEnabled: false, curveSegments: 4})
      : new THREE.ExtrudeGeometry(shapes, {depth: 24, bevelEnabled: true, bevelThickness: 9, bevelSize: 5, bevelSegments: 12, curveSegments: 4});
    geo.deleteAttribute('uv');
    geo.translate(0, 0, flat ? -20.8 : -12); geo.computeVertexNormals();
    const P = geo.attributes.position, C = new Float32Array(P.count * 3);
    for (let i = 0; i < P.count; i++){
      const t = clamp((P.getX(i) + 150) / 300 * .82 + (P.getY(i) + 100) / 200 * .18, 0, 1);
      if (t < .5) c.copy(stops[0]).lerp(stops[1], t * 2); else c.copy(stops[1]).lerp(stops[2], (t - .5) * 2);
      C[i * 3] = c.r; C[i * 3 + 1] = c.g; C[i * 3 + 2] = c.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(C, 3));
    return geo;
  }
  const geo = extrude(LOGO.map(toShape), false);
  const mat = new THREE.MeshPhysicalMaterial({vertexColors: true, roughness: .14, metalness: 0, clearcoat: 1, clearcoatRoughness: .04,
    iridescence: .3, iridescenceIOR: 1.3, envMapIntensity: .75, emissive: new THREE.Color('#2A1696'), emissiveIntensity: .22});
  const mesh = new THREE.Mesh(geo, mat), group = new THREE.Group(); group.add(mesh); scene.add(group);
  // the arrow gap as solid slices, removed one by one as the arrow passes
  // side walls lose depth ties to faces (no seam lines where slices overlap)
  const matWall = mat.clone(); matWall.polygonOffset = true; matWall.polygonOffsetFactor = 4; matWall.polygonOffsetUnits = 8;
  const slices = opts.carve ? FILL.map(f => { const m = new THREE.Mesh(extrude([toShape(f.p)], true), [mat, matWall]); m.userData.t = f.t; group.add(m); return m; }) : [];

  const key = new THREE.DirectionalLight('#FFD6B8', 1.6); key.position.set(240, 260, 320); scene.add(key);
  const rim = new THREE.DirectionalLight('#B57CFF', 4.2); rim.position.set(-320, 140, -260); scene.add(rim);
  const rim2 = new THREE.DirectionalLight('#FF9ED2', 2.2); rim2.position.set(340, -60, -220); scene.add(rim2);
  const fillL = new THREE.DirectionalLight('#7FA8FF', 1.0); fillL.position.set(-220, -160, 260); scene.add(fillL);
  scene.add(new THREE.AmbientLight('#FFFFFF', .12));
  const sweep = new THREE.PointLight('#FFFFFF', 0, 900, 1.4); sweep.position.set(-260, 80, 180); scene.add(sweep);

  const cam = new THREE.PerspectiveCamera(26, 1, 10, 6000); scene.add(cam);
  const fill = opts.fill || .84;
  function fit(){
    const w = canvas.clientWidth || canvas.width, h = canvas.clientHeight || canvas.height;
    renderer.setSize(w, h, false); cam.aspect = w / h;
    const k = 2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    cam.position.set(0, 0, Math.max(300 / (fill * cam.aspect * k), 212 / (fill * k))); cam.lookAt(0, 0, 0); cam.updateProjectionMatrix();
  }
  fit();

  const BASE = opts.base || {rx: .07, ry: -.32, rz: .012};
  let settleStart = -1, settleMs = 700;
  let introStart = -1, introMs = 2000, px = 0, py = 0, sx = 0, sy = 0, raf = 0, running = false, t0 = performance.now();
  function pose(now){
    const t = (now - t0) / 1000;
    let k = 1;
    if (introStart >= 0) k = clamp((now - introStart) / introMs, 0, 1);
    const e = ease(k);
    sx += (px - sx) * .06; sy += (py - sy) * .06;
    group.rotation.set(BASE.rx + (1 - e) * .38 + sy * .1, BASE.ry - (1 - e) * 1.15 + sx * .22 + Math.sin(t * .55) * .045 * e, BASE.rz);
    group.position.set(0, -(1 - e) * 70 + Math.sin(t * .8) * 3 * e, -(1 - e) * 120);
    group.scale.setScalar(.78 + .22 * e);
    // settle(): ease to a flat, face-on pose (used when the logo lands in the nav)
    if (settleStart >= 0){
      const q = ease(clamp((now - settleStart) / settleMs, 0, 1)), r = group.rotation;
      r.set(r.x * (1 - q), r.y * (1 - q), r.z * (1 - q)); group.position.multiplyScalar(1 - q);
      group.scale.setScalar(group.scale.x + (1 - group.scale.x) * q);
    }
    mat.emissiveIntensity = matWall.emissiveIntensity = .22 + (1 - e) * .3;
    // light sweep: crosses the face once near the end of the intro, then every ~9 s
    const ls = introStart >= 0 ? (now - introStart) / 1000 - 1.25 : 99, cyc = ls > 2 ? ((ls - 2) % 9) : ls;
    const s = clamp(cyc / 1.3, 0, 1);
    sweep.position.x = -300 + 600 * s; sweep.intensity = (cyc >= 0 && cyc <= 1.3) ? Math.sin(Math.PI * s) * 1.4e4 : 0;
  }
  function frame(now){ pose(now); renderer.render(scene, cam); if (running) raf = requestAnimationFrame(frame); }
  return {
    intro(ms){ introMs = ms || 2000; introStart = performance.now(); settleStart = -1; },
    settle(ms){ settleMs = ms || 700; settleStart = performance.now(); },
    carve(p){ slices.forEach(m => { m.visible = m.userData.t > p; }); },
    still(){ introStart = performance.now() - 1e5; pose(performance.now()); renderer.render(scene, cam); },
    start(){ if (!running){ running = true; raf = requestAnimationFrame(frame); } },
    stop(){ running = false; cancelAnimationFrame(raf); },
    renderAt(ms){ introStart = 0; t0 = 0; pose(ms); renderer.render(scene, cam); },
    setPointer(x, y){ px = x; py = y; },
    resize(){ fit(); },
    canvas
  };
}
