/* 瓜點聲活｜主視覺 3D 切西瓜（Three.js）
 * 一整顆西瓜：在西瓜上劃一刀，就沿著那條線切開；可以一直切成很多塊，瓜塊會掉落、彈跳。
 * 拖西瓜外面的空白處＝轉動桌面；點一下瓜塊＝讓它跳一下；「再來一顆」＝重新開始。
 * 鍵盤：Enter 隨機切一刀，左右鍵轉動。
 * 切面顏色（紅肉、白肉、綠皮、瓜籽）是用原本西瓜裡的 3D 位置算出來的，所以從任何角度切都對得起來。
 * 不支援 WebGL 時保留原本的 SVG 插畫。
 */
import * as THREE from '../assets/vendor/three.module.min.js';

const canvas = document.getElementById('melon3d');
const art = canvas && canvas.closest('.hero-art');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

const C = { ink: '#1E2A1F', rind: '#6CAD32', stripe: '#2E7D46' };
const SX = 1.12;            // 西瓜左右略長
const MAX_PIECES = 48;      // 塊數上限（手機效能）
const MIN_R = 0.1;          // 太小的塊不再切

// 3D 畫在一張比西瓜格子大的透明畫布（.melon-view，不擋滑鼠），瓜籽飛出格子也不會被裁掉；
// 原本的 #melon3d 留在原位，只負責接收切瓜、轉動等操作
const view = canvas && document.createElement('canvas');
if (view) { view.className = 'melon-view'; view.setAttribute('aria-hidden', 'true'); canvas.before(view); }
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas: view, antialias: true, alpha: true, powerPreference: 'low-power' });
} catch (e) { renderer = null; }
if (renderer) init();
else document.documentElement.classList.remove('pre3d');   // 跑不了 3D：退回 2D 半顆西瓜

function init() {
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
  const rcam = camera.clone();   // 實際畫圖用：和 camera 一樣，只是視野往四周延伸到大畫布
  const camBase = new THREE.Vector3(0, 3, 8.6), look = new THREE.Vector3(0, 0.8, 0);
  // 平塗＋粗黑框（和官網插畫同一套）：只有兩階明暗，外面再套一層黑色外框
  scene.add(new THREE.AmbientLight(0xffffff, 1.55));
  const sun = new THREE.DirectionalLight(0xffffff, 1.4);
  sun.position.set(-3, 5, 4);
  scene.add(sun);
  const steps = new Uint8Array([150, 255]);
  const grad = new THREE.DataTexture(steps, steps.length, 1, THREE.RedFormat);
  grad.minFilter = grad.magFilter = THREE.NearestFilter;
  grad.needsUpdate = true;

  const rindTex = new THREE.CanvasTexture(stripeCanvas());
  rindTex.colorSpace = THREE.SRGBColorSpace; rindTex.anisotropy = 4;
  const rindMat = new THREE.MeshToonMaterial({ map: rindTex, gradientMap: grad });
  const fleshMat = fleshMaterial(grad);
  const inkMat = new THREE.MeshBasicMaterial({ color: C.ink, side: THREE.BackSide });
  const shadowGeo = new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2);
  // 影子用模板緩衝：好幾塊的影子疊在一起也不會越疊越黑，看起來是一整片
  const shadowMat = new THREE.MeshBasicMaterial({ color: C.ink, transparent: true, opacity: 0.13, depthWrite: false,
    stencilWrite: true, stencilRef: 1, stencilFunc: THREE.NotEqualStencilFunc, stencilZPass: THREE.ReplaceStencilOp });

  const table = new THREE.Group();     // 桌面：拖空白處時整個轉
  scene.add(table);

  /* ---------- 瓜塊 ---------- */
  let pieces = [];
  const tmpV = new THREE.Vector3(), tmpQ = new THREE.Quaternion();

  // tris：每個頂點 {p, n, uv}，每三個一個三角形；flags：每個三角形 0＝瓜皮、1＝切面
  function makePiece(tris, flags, from) {
    const order = [...flags.keys()].sort((a, b) => flags[a] - flags[b]);
    const pos = [], nrm = [], uv = [];
    let rindCount = 0;
    order.forEach(t => {
      if (flags[t] === 0) rindCount += 3;
      for (let k = 0; k < 3; k++) {
        const v = tris[t * 3 + k];
        pos.push(v.p.x, v.p.y, v.p.z); nrm.push(v.n.x, v.n.y, v.n.z); uv.push(v.uv[0], v.uv[1]);
      }
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.addGroup(0, rindCount, 0);
    geo.addGroup(rindCount, pos.length / 3 - rindCount, 1);

    // 重心、半徑、拿來偵測落地的取樣點
    const c = new THREE.Vector3(), n = pos.length / 3;
    for (let i = 0; i < n; i++) c.x += pos[i * 3], c.y += pos[i * 3 + 1], c.z += pos[i * 3 + 2];
    c.divideScalar(n);
    let r = 0; const samples = [], step = Math.max(1, Math.floor(n / 160));
    for (let i = 0; i < n; i++) {
      tmpV.set(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]);
      r = Math.max(r, tmpV.distanceTo(c));
      if (i % step === 0) samples.push(tmpV.clone());
    }

    const mesh = new THREE.Mesh(geo, [rindMat, fleshMat]);
    // 黑色外框：同一塊幾何放大一點、只畫背面
    const hull = new THREE.Mesh(geo, inkMat), k = 1 + 0.045 / Math.max(r, 0.25);
    hull.scale.setScalar(k); hull.position.copy(c).multiplyScalar(1 - k);
    mesh.add(hull);
    if (from) { mesh.position.copy(from.position); mesh.quaternion.copy(from.quaternion); }
    const shadow = new THREE.Mesh(shadowGeo, shadowMat);
    shadow.position.y = 0.003;
    table.add(mesh, shadow);
    mesh.userData = { c, r, samples, shadow, v: new THREE.Vector3(), w: new THREE.Vector3(), asleep: false, still: 0 };
    pieces.push(mesh);
    return mesh;
  }

  function wholeMelon() {
    const g = new THREE.SphereGeometry(1, 44, 30).toNonIndexed();
    g.scale(SX, 1, 1);
    const p = g.attributes.position, nm = g.attributes.normal, uv = g.attributes.uv;
    const tris = [], flags = [], e1 = new THREE.Vector3(), e2 = new THREE.Vector3();
    for (let i = 0; i < p.count; i += 3) {
      const t = [0, 1, 2].map(k => ({ p: new THREE.Vector3().fromBufferAttribute(p, i + k), n: new THREE.Vector3().fromBufferAttribute(nm, i + k), uv: [uv.getX(i + k), uv.getY(i + k)] }));
      // 去掉兩極退化的三角形
      if (e1.subVectors(t[1].p, t[0].p).cross(e2.subVectors(t[2].p, t[0].p)).lengthSq() < 1e-12) continue;
      tris.push(...t); flags.push(0);
    }
    const m = makePiece(tris, flags);
    m.position.set(0, 1, 0);
    m.rotation.y = -0.4;
  }

  function reset() {
    pieces.forEach(m => { table.remove(m, m.userData.shadow); m.geometry.dispose(); });
    seeds.forEach(s => table.remove(s));
    pieces = []; seeds.length = 0; cuts = 0; round++;
    wholeMelon();
    resetBtn.hidden = true;
    clearTimeout(hintT);
    park.x = park.y = 0; if (dragon) { cancelAnimationFrame(flying); dragon.style.transition = "translate .42s cubic-bezier(.3, 1.4, .5, 1), rotate .3s"; dragon.style.rotate = ""; setPos(0, 0); }
    canvas.setAttribute('aria-label', LABEL);
    say('一顆新的西瓜！');
    kick();
  }

  /* ---------- 平面切割：凸多面體切成兩塊 ---------- */
  function slice(mesh, planeLocal) {
    const geo = mesh.geometry, P = geo.attributes.position, Nm = geo.attributes.normal, U = geo.attributes.uv;
    const fleshStart = geo.groups[1].start, n = planeLocal.normal, d = -planeLocal.constant;
    const sides = [{ tris: [], flags: [] }, { tris: [], flags: [] }], cross = [];
    const vert = i => ({ p: new THREE.Vector3().fromBufferAttribute(P, i), n: new THREE.Vector3().fromBufferAttribute(Nm, i), uv: [U.getX(i), U.getY(i)] });
    const lerp = (a, b, t) => ({ p: a.p.clone().lerp(b.p, t), n: a.n.clone().lerp(b.n, t).normalize(), uv: [a.uv[0] + (b.uv[0] - a.uv[0]) * t, a.uv[1] + (b.uv[1] - a.uv[1]) * t] });
    const sd = v => { const s = n.dot(v.p) - d; return Math.abs(s) < 1e-6 ? 1e-6 : s; };
    const emit = (side, poly, flag) => { for (let k = 1; k + 1 < poly.length; k++) { side.tris.push(poly[0], poly[k], poly[k + 1]); side.flags.push(flag); } };

    for (let i = 0; i < P.count; i += 3) {
      const flag = i >= fleshStart ? 1 : 0;
      const v = [vert(i), vert(i + 1), vert(i + 2)], s = v.map(sd);
      if (s[0] > 0 && s[1] > 0 && s[2] > 0) { emit(sides[0], v, flag); continue; }
      if (s[0] < 0 && s[1] < 0 && s[2] < 0) { emit(sides[1], v, flag); continue; }
      const front = [], back = [];
      for (let k = 0; k < 3; k++) {
        const a = v[k], b = v[(k + 1) % 3], sa = s[k], sb = s[(k + 1) % 3];
        (sa > 0 ? front : back).push(a);
        if ((sa > 0) !== (sb > 0)) { const m = lerp(a, b, sa / (sa - sb)); front.push(m); back.push(m); cross.push(m.p); }
      }
      emit(sides[0], front, flag); emit(sides[1], back, flag);
    }
    if (!sides[0].tris.length || !sides[1].tris.length || cross.length < 3) return null;

    // 切面：交點去重 → 繞中心排序 → 扇形三角化
    const pts = [];
    cross.forEach(p => { if (!pts.some(q => q.distanceToSquared(p) < 1e-10)) pts.push(p); });
    if (pts.length < 3) return null;
    const ctr = pts.reduce((a, p) => a.add(p), new THREE.Vector3()).divideScalar(pts.length);
    const u = new THREE.Vector3().subVectors(pts[0], ctr).normalize(), w = new THREE.Vector3().crossVectors(n, u);
    const ang = p => { const q = new THREE.Vector3().subVectors(p, ctr); return Math.atan2(q.dot(w), q.dot(u)); };
    pts.sort((a, b) => ang(a) - ang(b));
    [[sides[0], n.clone().negate()], [sides[1], n.clone()]].forEach(([side, out]) => {
      for (let k = 0; k < pts.length; k++) {
        let a = pts[k], b = pts[(k + 1) % pts.length];
        const nn = new THREE.Vector3().subVectors(a, ctr).cross(new THREE.Vector3().subVectors(b, ctr));
        if (nn.dot(out) < 0) [a, b] = [b, a];
        const mk = p => ({ p: p.clone(), n: out, uv: [0, 0] });
        side.tris.push(mk(ctr), mk(a), mk(b)); side.flags.push(1);
      }
    });
    return { sides, ctr };
  }

  /* ---------- 物理（簡化版：重力、落地彈跳、互相推開） ---------- */
  const G = 12;
  let bound = 1.6;   // 桌面是一個圓：半徑依畫面寬度算，瓜塊整塊都留在畫面裡（resize 時更新）
  function centroidWorld(m, out) { return out.copy(m.userData.c).applyQuaternion(m.quaternion).add(m.position); }
  function step(dt) {
    let moving = false;
    const cw = pieces.map(m => centroidWorld(m, new THREE.Vector3()));
    // 互相推開（看水平距離）
    for (let i = 0; i < pieces.length; i++) for (let j = i + 1; j < pieces.length; j++) {
      const a = pieces[i], b = pieces[j], dx = cw[j].x - cw[i].x, dz = cw[j].z - cw[i].z, dist = Math.hypot(dx, dz) || 1e-3;
      const min = (a.userData.r + b.userData.r) * 0.55;
      if (dist < min && Math.abs(cw[j].y - cw[i].y) < min) {
        const push = (min - dist) * 0.5 * Math.min(1, dt * 10), ux = dx / dist, uz = dz / dist;
        a.position.x -= ux * push; a.position.z -= uz * push; b.position.x += ux * push; b.position.z += uz * push;
        if (push > 0.002) { a.userData.asleep = b.userData.asleep = false; }
      }
    }
    pieces.forEach(m => {
      const u = m.userData;
      if (!u.asleep) {
        moving = true;
        u.v.y -= G * dt;
        m.position.addScaledVector(u.v, dt);
        // 繞重心轉
        const ang = u.w.length();
        if (ang > 1e-4) {
          const before = centroidWorld(m, new THREE.Vector3());
          tmpQ.setFromAxisAngle(tmpV.copy(u.w).divideScalar(ang), ang * dt);
          m.quaternion.premultiply(tmpQ).normalize();
          m.position.add(before.sub(centroidWorld(m, new THREE.Vector3())));
        }
        if (u.tip && u.tip.left > 0) {
          const d = Math.min(u.tip.left, u.tip.rate * dt), before = centroidWorld(m, new THREE.Vector3());
          u.tip.left -= d; u.still = 0;
          tmpQ.setFromAxisAngle(u.tip.axis, d);
          m.quaternion.premultiply(tmpQ).normalize();
          m.position.add(before.sub(centroidWorld(m, new THREE.Vector3())));
        }
        // 落地
        let minY = Infinity;
        for (const s of u.samples) { const y = tmpV.copy(s).applyQuaternion(m.quaternion).add(m.position).y; if (y < minY) minY = y; }
        if (minY < 0) {
          m.position.y -= minY;
          if (u.v.y < 0) u.v.y *= u.v.y < -2 ? -0.32 : 0;
          u.v.x *= Math.pow(0.02, dt); u.v.z *= Math.pow(0.02, dt);
          u.w.multiplyScalar(Math.pow(0.01, dt));
          u.still = u.v.lengthSq() < 0.01 && u.w.lengthSq() < 0.02 ? u.still + dt : 0;
          if (u.still > 0.35) { u.asleep = true; u.v.set(0, 0, 0); u.w.set(0, 0, 0); }
        }
        // 桌面邊界（圓形，轉桌面時也不會轉出畫面）
        const c = centroidWorld(m, tmpV), lim = Math.max(0.1, bound - u.r * 0.85), d = Math.hypot(c.x, c.z);
        if (d > lim) {
          const k = lim / d; m.position.x -= c.x * (1 - k); m.position.z -= c.z * (1 - k);
          const nx = c.x / d, nz = c.z / d, vn = u.v.x * nx + u.v.z * nz;
          if (vn > 0) { u.v.x -= 1.4 * vn * nx; u.v.z -= 1.4 * vn * nz; }
        }
      }
      // 影子跟著瓜塊
      const c = centroidWorld(m, tmpV), h = Math.max(0, c.y - u.r * 0.6);
      u.shadow.position.x = c.x; u.shadow.position.z = c.z;
      u.shadow.scale.setScalar(u.r * 1.35 * Math.max(0.4, 1 - h * 0.3));
    });
    return moving;
  }

  /* ---------- 瓜籽 ---------- */
  const seedGeo = new THREE.SphereGeometry(1, 12, 10).scale(0.05, 0.085, 0.035);
  const seedMat = new THREE.MeshBasicMaterial({ color: C.ink });
  const seeds = [];
  function burst(at, nrm) {
    if (reduce) return;
    for (let i = 0; i < 8; i++) {
      const m = new THREE.Mesh(seedGeo, seedMat);
      m.position.copy(at).add(new THREE.Vector3((Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 0.4));
      m.userData = { v: new THREE.Vector3((Math.random() - 0.5) * 4, 2.8 + Math.random() * 2.6, (Math.random() - 0.2) * 3.2).addScaledVector(nrm, (Math.random() - 0.5) * 5), s: Math.random() * 12, life: 0, rest: false };
      table.add(m); seeds.push(m);
    }
  }
  function stepSeeds(dt) {
    for (let i = seeds.length - 1; i >= 0; i--) {
      const m = seeds[i], d = m.userData;
      d.life += dt;
      if (!d.rest) {
        d.v.y -= G * dt; m.position.addScaledVector(d.v, dt); m.rotation.x += d.s * dt; m.rotation.y += d.s * dt;
        if (m.position.y < 0.025) { m.position.y = 0.025; if (Math.abs(d.v.y) < 1) { d.rest = true; m.rotation.set(Math.PI / 2, 0, m.rotation.z); } else { d.v.y *= -0.4; d.v.x *= 0.6; d.v.z *= 0.6; } }
      }
      if (d.life > 2.9) m.scale.setScalar(Math.max(0.001, 1 - (d.life - 2.9) / 0.4));
      if (d.life > 3.3) { table.remove(m); seeds.splice(i, 1); }
    }
  }

  /* ---------- 刀痕（畫在上面一層 2D 畫布） ---------- */
  const fx = document.createElement('canvas');
  fx.className = 'melon-fx'; fx.setAttribute('aria-hidden', 'true');
  canvas.after(fx);
  const fg = fx.getContext('2d');
  let trail = [];
  function drawTrail(t) {
    const dpr = fx.width / Math.max(1, fx.clientWidth);
    fg.clearRect(0, 0, fx.width, fx.height);
    trail = trail.filter(p => t - p.t < 0.28);
    if (trail.length < 2) return trail.length > 0;
    fg.lineCap = 'round'; fg.lineJoin = 'round';
    for (let i = 1; i < trail.length; i++) {
      const a = trail[i - 1], b = trail[i], life = 1 - (t - b.t) / 0.28;
      fg.strokeStyle = `rgba(255,255,255,${life})`; fg.lineWidth = (2 + 7 * life) * dpr;
      fg.beginPath(); fg.moveTo(a.x * dpr, a.y * dpr); fg.lineTo(b.x * dpr, b.y * dpr); fg.stroke();
    }
    return true;
  }

  /* ---------- 尺寸 ---------- */
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    // 大畫布延伸到整個主視覺（每邊最多 320px）
    const hr = (art.closest('.hero') || art).getBoundingClientRect(), cr = canvas.getBoundingClientRect();
    const L = Math.round(Math.min(320, Math.max(0, cr.left - hr.left))), T = Math.round(Math.min(320, Math.max(0, cr.top - hr.top)));
    const R = Math.round(Math.min(320, Math.max(0, hr.right - cr.right))), B = Math.round(Math.min(320, Math.max(0, hr.bottom - cr.bottom)));
    Object.assign(view.style, { left: -L + 'px', top: -T + 'px', width: w + L + R + 'px', height: h + T + B + 'px' });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
    renderer.setSize(w + L + R, h + T + B, false);
    viewBox = { L, T, R, B };
    const dpr = Math.min(devicePixelRatio || 1, 2);
    fx.width = w * dpr; fx.height = h * dpr;
    camera.aspect = w / h;
    camBase.z = camera.aspect < 1.1 ? 8.8 / Math.min(1, camera.aspect) : 8.6;
    // 地面上看得到的半寬（扣掉一點邊）＝桌面半徑
    const hw = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camBase.z * camera.aspect;
    bound = Math.min(hw * 0.72, 2.1);
    camera.updateProjectionMatrix();
    rcam.fov = camera.fov; rcam.aspect = camera.aspect;
    rcam.setViewOffset(w, h, -viewBox.L, -viewBox.T, w + viewBox.L + viewBox.R, h + viewBox.T + viewBox.B);
    rcam.updateProjectionMatrix();
  }
  let viewBox = { L: 0, T: 0, R: 0, B: 0 };
  const ro = new ResizeObserver(resize); ro.observe(canvas); ro.observe(art.closest('.hero') || art);
  resize();

  /* ---------- 操作 ---------- */
  const LABEL = canvas.getAttribute('aria-label');
  let mode = null, rotY = 0, rotV = 0, lastTouch = -9, cuts = 0, round = 0, shakeT = -9;   // round：第幾顆瓜
  let downX = 0, downY = 0, downT = 0, lastX = 0, lastMove = 0, downHit = null;
  let now = performance.now() / 1000;
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const local = e => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, w: r.width, h: r.height }; };
  function pick(e) {
    const p = local(e);
    ndc.set((p.x / p.w) * 2 - 1, -(p.y / p.h) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(pieces, false)[0];
    return hit ? hit.object : null;
  }

  // 太陽在畫布後面：點到太陽的位置（又沒點到瓜）就交給太陽
  const sunEl = art.querySelector('.scene .sun');
  const onSun = e => { if (!sunEl) return false; const r = sunEl.getBoundingClientRect(); return Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2)) < r.width * 0.36; };
  const sunLines = ['好熱～來吃西瓜！', '太陽公公曬得瓜好甜', '後龍的夏天就是這麼熱！', '快切一塊消暑吧'];
  let si = 0;
  function sunPoke() {
    sunEl.classList.remove('poke'); void sunEl.getBoundingClientRect(); sunEl.classList.add('poke');
    say(sunLines[si++ % sunLines.length]);
  }

  canvas.addEventListener('pointerdown', e => {
    downHit = pick(e);
    if (!downHit && onSun(e)) { sunPoke(); return; }
    canvas.setPointerCapture(e.pointerId);
    mode = downHit ? 'cut' : 'rot';
    const p = local(e);
    downX = lastX = p.x; downY = p.y; downT = performance.now(); lastMove = downT; rotV = 0;
    trail = mode === 'cut' ? [{ x: p.x, y: p.y, t: now }] : [];
    canvas.classList.add(mode === 'cut' ? 'cutting' : 'grabbing');
    kick();
  });
  canvas.addEventListener('pointermove', e => {
    if (!mode) {
      if (e.pointerType === 'mouse') { const h = !!pick(e), s = !h && onSun(e); canvas.classList.toggle('knife', h); canvas.classList.toggle('sunny', s); canvas.classList.toggle('grab', !h && !s); }
      return;
    }
    const p = local(e), t = performance.now();
    if (mode === 'cut') trail.push({ x: p.x, y: p.y, t: now });
    else { const dx = p.x - lastX; rotY += dx * 0.01; rotV = dx * 0.01 / (Math.max(16, t - lastMove) / 1000); lastTouch = now; }
    lastX = p.x; lastMove = t;
    kick();
  });
  const up = e => {
    if (!mode) return;
    const p = local(e), moved = Math.hypot(p.x - downX, p.y - downY);
    if (mode === 'cut') {
      if (moved > 28) cutAlong({ x: downX, y: downY }, p, p.w, p.h);
      else if (downHit && performance.now() - downT < 400) hop(downHit);
    } else if (performance.now() - lastMove > 80) rotV = 0;
    mode = null; downHit = null;
    canvas.classList.remove('cutting', 'grabbing');
    lastTouch = now; kick();
  };
  canvas.addEventListener('pointerup', up);
  // 手機：手指按在瓜上＝切（不捲動頁面）；按在空白處＝可以上下捲動頁面、左右拖曳轉動
  canvas.addEventListener('touchstart', e => {
    const t = e.touches[0];
    if (t && pick({ clientX: t.clientX, clientY: t.clientY })) e.preventDefault();
  }, { passive: false });
  canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); randomCut(); }
    else if (e.key === 'ArrowLeft') { rotY -= 0.3; lastTouch = now; kick(); }
    else if (e.key === 'ArrowRight') { rotY += 0.3; lastTouch = now; kick(); }
  });

  const resetBtn = document.createElement('button');
  resetBtn.type = 'button'; resetBtn.className = 'melon-reset'; resetBtn.textContent = '再來一顆'; resetBtn.hidden = true;
  fx.after(resetBtn);
  resetBtn.addEventListener('click', reset);

  // 螢幕上兩點 → 通過鏡頭的切割平面（世界座標）
  const tmpPlane = new THREE.Plane(), inv = new THREE.Matrix4();
  function worldPlane(a, b, w, h) {
    const pa = new THREE.Vector3((a.x / w) * 2 - 1, -(a.y / h) * 2 + 1, 0.5).unproject(camera);
    const pb = new THREE.Vector3((b.x / w) * 2 - 1, -(b.y / h) * 2 + 1, 0.5).unproject(camera);
    const c = camera.position;
    const nrm = new THREE.Vector3().subVectors(pa, c).cross(new THREE.Vector3().subVectors(pb, c)).normalize();
    return new THREE.Plane().setFromNormalAndCoplanarPoint(nrm, c);
  }
  function toScreen(v, w, h) { const p = v.clone().project(camera); return { x: (p.x + 1) / 2 * w, y: (1 - p.y) / 2 * h }; }
  function segDist(p, a, b) {
    const dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2));
    return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy);
  }

  function cutAlong(a, b, w, h) {
    // 把刀痕往兩端延長一點，劃短一點也能整塊切過
    const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy);
    const ea = { x: a.x - dx / L * 40, y: a.y - dy / L * 40 }, eb = { x: b.x + dx / L * 40, y: b.y + dy / L * 40 };
    const wp = worldPlane(a, b, w, h);
    table.updateMatrixWorld(true);
    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
    const targets = pieces.filter(m => {
      if (m.userData.r < MIN_R) return false;
      const cw = centroidWorld(m, new THREE.Vector3()).applyMatrix4(table.matrixWorld);
      const sc = toScreen(cw, w, h), edge = toScreen(cw.clone().addScaledVector(right, m.userData.r), w, h);
      return segDist(sc, ea, eb) < Math.hypot(edge.x - sc.x, edge.y - sc.y) * 0.95;
    });
    doCuts(targets, wp);
    // 刀劃過小瓜龍身邊：嚇一跳
    if (dragon && !eating) {
      const cr = canvas.getBoundingClientRect(), dr = dragon.getBoundingClientRect();
      const dc = { x: dr.left + dr.width / 2 - cr.left, y: dr.top + dr.height / 2 - cr.top };
      if (segDist(dc, a, b) < dr.width * 0.55) say(['哇！差點切到我！', '刀子不要過來啦～', '我不是西瓜！'][cuts % 3]);
    }
  }
  function randomCut() {
    const big = pieces.filter(m => m.userData.r >= MIN_R).sort((p, q) => q.userData.r - p.userData.r)[0];
    if (!big) return;
    table.updateMatrixWorld(true);
    const cw = centroidWorld(big, new THREE.Vector3()).applyMatrix4(table.matrixWorld);
    const nrm = new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize();
    doCuts([big], new THREE.Plane().setFromNormalAndCoplanarPoint(nrm, cw));
  }

  function doCuts(targets, wp) {
    let made = 0;
    const nTable = wp.normal.clone().applyQuaternion(table.quaternion.clone().invert());
    for (const m of targets) {
      if (pieces.length >= MAX_PIECES) break;
      m.updateMatrixWorld(true);
      inv.copy(m.matrixWorld).invert();
      const res = slice(m, tmpPlane.copy(wp).applyMatrix4(inv));
      if (!res) continue;
      const u = m.userData;
      pieces.splice(pieces.indexOf(m), 1);
      table.remove(m, u.shadow); m.geometry.dispose();
      res.sides.forEach((s, i) => {
        const np = makePiece(s.tris, s.flags, m), sign = i === 0 ? 1 : -1, k = reduce ? 0.3 : 1;
        np.userData.v.copy(u.v).addScaledVector(nTable, sign * 0.8 * k).add(new THREE.Vector3(0, 1.6 * k, 0));
        np.userData.w.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(0.5 * k);
        // 切面翻向上方：算出切面朝外的方向，在 0.5 秒內轉到大約朝上，紅色果肉一定看得到
        const face = nTable.clone().multiplyScalar(-sign), up = new THREE.Vector3(0, 1, 0);
        const axis = face.clone().cross(up), ang = Math.acos(Math.max(-1, Math.min(1, face.dot(up)))) * 0.78;
        if (axis.lengthSq() > 1e-6 && ang > 0.15) np.userData.tip = { axis: axis.normalize(), left: ang, rate: ang / (reduce ? 0.25 : 0.5) };
      });
      burst(res.ctr.clone().applyQuaternion(m.quaternion).add(m.position), nTable);
      made++;
    }
    if (!made) return;
    cuts++; shakeT = now; sound();
    resetBtn.hidden = false;
    const n = pieces.length;
    say(cuts === 1 ? '切開了！紅通通～' : n >= MAX_PIECES ? '切成西瓜丁啦！按「再來一顆」' : n >= 16 ? `${n} 塊了！可以打果汁了` : n >= 8 ? `${n} 塊！大家一起吃～` : `喀嚓！${n} 塊了`);
    canvas.setAttribute('aria-label', `3D 西瓜：已經切成 ${n} 塊。在瓜上劃一刀可以繼續切，拖空白處轉動`);
    hintLater();
    kick();
  }
  function hop(m) {
    const u = m.userData;
    u.asleep = false; u.v.y = reduce ? 1 : 3.2; u.w.set((Math.random() - 0.5) * 3, (Math.random() - 0.5) * 3, (Math.random() - 0.5) * 3);
    if (!cuts) say('在我身上劃一刀！');
    kick();
  }

  const bubble = document.getElementById('bubble'), dragon = document.getElementById('dragon');
  // 氣泡位置＝小瓜龍的位移，但不超出主視覺：左右貼邊、頂到上緣就改放到小瓜龍下面
  function placeBubble() {
    if (!bubble || !dragon) return;
    const [x, y] = (dragon.style.translate || '0px 0px').split(' ').map(v => parseFloat(v) || 0);
    if (!x && !y) { bubble.style.translate = ''; return; }
    const hr = (art.closest('.hero') || art).getBoundingClientRect(), ar = art.getBoundingClientRect();
    const l = ar.left + bubble.offsetLeft, t = ar.top + bubble.offsetTop, w = bubble.offsetWidth, h = bubble.offsetHeight;
    const bx = Math.max(hr.left + 8 - l, Math.min(hr.right - 8 - w - l, x));
    let by = y;
    if (t + by < hr.top + 8) by = ar.top + dragon.offsetTop + dragon.offsetHeight * 0.82 + y - t;
    by = Math.min(hr.bottom - 8 - h - t, by);
    bubble.style.translate = `${bx.toFixed(0)}px ${by.toFixed(0)}px`;
  }
  function say(t) {
    if (bubble) { bubble.textContent = t; placeBubble(); }
    if (dragon && !reduce) { dragon.classList.remove('jump'); void dragon.offsetWidth; dragon.classList.add('jump'); }
  }

  /* ---------- 小瓜龍互動 ----------
   * 1. 身體往游標那邊歪，像在看你在做什麼
   * 2. 瓜切開之後點小瓜龍：牠會跳到最近的一塊旁邊，把它吃掉
   * 3. 刀劃過牠身邊：嚇一跳
   * 4. 切好放著不動：提示可以點牠
   */
  let eating = false, hintT = 0, yi = 0;
  const yum = ['好甜！', '喀滋喀滋～', '這塊最紅！', '再一塊就好…', '後龍西瓜讚啦！'];
  // 小瓜龍可以拖：放在瓜塊上＝吃掉那塊；放在空地＝停在那裡，再點一下跳回原位
  const park = { x: 0, y: 0 };
  let flying = 0;   // 被丟出去時的動畫
  // 對話氣泡跟著小瓜龍一起移動：同樣的位移；小瓜龍是動畫移動時氣泡也用同一條彈跳曲線，拖曳／飛行時直接跟上
  const setPos = (x, y) => {
    const t = x || y ? `${x.toFixed(0)}px ${y.toFixed(0)}px` : '';
    dragon.style.translate = t;
    if (bubble) {
      bubble.style.transition = dragon.style.transition.includes('translate') ? 'translate .42s cubic-bezier(.3, 1.4, .5, 1)' : 'none';
      placeBubble();
    }
  };
  let drag = null, dragged = false;
  if (dragon) {
    dragon.draggable = false;
    dragon.style.transition = 'translate .42s cubic-bezier(.3, 1.4, .5, 1), rotate .3s';
    art.addEventListener('pointermove', e => {
      if (eating || drag || reduce || e.pointerType !== 'mouse') return;
      const r = dragon.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2);
      dragon.style.rotate = Math.max(-12, Math.min(12, dx / 25)).toFixed(1) + 'deg';
    });
    art.addEventListener('pointerleave', () => { if (!eating && !drag) dragon.style.rotate = ''; });

    dragon.addEventListener('pointerdown', e => {
      if (eating || !art.classList.contains('has-3d')) return;
      cancelAnimationFrame(flying);
      e.preventDefault();
      dragon.setPointerCapture(e.pointerId);
      drag = { sx: e.clientX, sy: e.clientY, ox: park.x, oy: park.y, lx: e.clientX };
      dragged = false;
    });
    // 小瓜龍的活動範圍＝整個主視覺（hero）。回傳 translate 能用的上下左右界線
    const hero = art.closest('.hero') || art;
    function limits() {
      const hr = hero.getBoundingClientRect(), r = dragon.getBoundingClientRect();
      const [tx, ty] = (dragon.style.translate || '0px 0px').split(' ').map(v => parseFloat(v) || 0);
      const home = { l: r.left - tx, t: r.top - ty, r: r.right - tx, b: r.bottom - ty };
      return { x0: hr.left - home.l, x1: hr.right - home.r, y0: hr.top + 40 - home.t, y1: hr.bottom - 6 - home.b };
    }
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    dragon.addEventListener('pointermove', e => {
      if (!drag) return;
      const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
      if (!dragged && Math.hypot(dx, dy) < 6) return;
      if (!dragged) { dragged = true; drag.lim = limits(); dragon.classList.add('held'); dragon.style.transition = 'rotate .15s'; say('哇～放我下來！'); }
      const L = drag.lim, x = clamp(drag.ox + dx, L.x0, L.x1), y = clamp(drag.oy + dy, L.y0, L.y1);
      setPos(x, y);
      // 記下最近的速度，放手時用來「丟」
      const t = performance.now(), dt = Math.max(8, t - (drag.lt || t - 16));
      drag.vx = (drag.vx || 0) * 0.5 + (x - (drag.x ?? drag.ox)) / dt * 0.5;
      drag.vy = (drag.vy || 0) * 0.5 + (y - (drag.y ?? drag.oy)) / dt * 0.5;
      drag.lt = t;
      dragon.style.rotate = clamp((e.clientX - drag.lx) * 1.5, -25, 25).toFixed(1) + 'deg';
      drag.lx = e.clientX; drag.x = x; drag.y = y;
    });
    const drop = () => {
      if (!drag) return;
      const d = drag; drag = null;
      dragon.classList.remove('held');
      if (!dragged) return;
      park.x = d.x ?? 0; park.y = d.y ?? 0;
      // 放開時嘴巴就在瓜上：直接吃
      const dr = dragon.getBoundingClientRect(), mouth = { x: dr.left + dr.width / 2, y: dr.top + dr.height * 0.6 };
      const hit = nearest(mouth), stale = performance.now() - (d.lt || 0) > 90;
      const vx = stale ? 0 : d.vx || 0, vy = stale ? 0 : d.vy || 0;
      if (Math.hypot(vx, vy) < 0.5 && hit && hit.d < Math.max(60, dr.width * 0.8)) {
        dragon.style.transition = 'translate .42s cubic-bezier(.3, 1.4, .5, 1), rotate .3s';
        dragon.style.rotate = '';
        eat(hit.m, true);
        return;
      }
      fly(vx, vy, d.lim);
    };
    // 丟出去：有重力，撞到主視覺的邊會彈回來，最後落在底部；落地時旁邊有瓜就順便吃
    function fly(vx, vy, L) {
      cancelAnimationFrame(flying);
      dragon.style.transition = 'none';
      const g = 0.0028;                 // px / ms²
      let x = park.x, y = park.y, spin = parseFloat(dragon.style.rotate) || 0, last = performance.now(), bounces = 0;
      vx = clamp(vx, -3, 3); vy = clamp(vy, -3, 3);
      if (reduce) { y = L.y1; vx = vy = 0; }
      if (Math.hypot(vx, vy) > 1) say(['呀啊啊啊～', '我會飛！', '咻————'][Math.floor(Math.random() * 3)]);
      const tick = t => {
        const dt = Math.min(32, t - last); last = t;
        vy += g * dt; x += vx * dt; y += vy * dt;
        if (x < L.x0) { x = L.x0; vx = -vx * 0.6; }
        if (x > L.x1) { x = L.x1; vx = -vx * 0.6; }
        if (y < L.y0) { y = L.y0; vy = -vy * 0.5; }
        if (y > L.y1) {
          y = L.y1; vx *= 0.75;
          if (vy > 0.35) { vy = -vy * 0.42; bounces++; } else vy = 0;
        }
        spin = vy === 0 && y >= L.y1 ? spin * 0.8 : spin + vx * dt * 0.35;
        setPos(x, y); dragon.style.rotate = (spin % 360).toFixed(1) + 'deg';
        park.x = x; park.y = y;
        if (y >= L.y1 && vy === 0 && Math.abs(vx) < 0.02) return land(x, y, bounces);
        flying = requestAnimationFrame(tick);
      };
      flying = requestAnimationFrame(tick);
    }
    function land(x, y, bounces) {
      park.x = x; park.y = y;
      dragon.style.transition = 'translate .42s cubic-bezier(.3, 1.4, .5, 1), rotate .3s';
      dragon.style.rotate = '';
      const dr = dragon.getBoundingClientRect(), hit = nearest({ x: dr.left + dr.width / 2, y: dr.top + dr.height * 0.6 });
      if (hit && hit.d < Math.max(60, dr.width * 0.8)) eat(hit.m, true);
      else say(bounces > 1 ? '頭好暈…點我回家' : '我在這裡等你切瓜～');
    }
    dragon.addEventListener('pointerup', drop);
    dragon.addEventListener('pointercancel', drop);
    dragon.addEventListener('dragstart', e => e.preventDefault());
    // 點一下：剛拖完不算；停在別處＝跳回家；瓜切開了＝去吃一塊；都不是就交給 app.js 原本的台詞
    dragon.addEventListener('click', e => {
      if (dragged) { dragged = false; e.stopImmediatePropagation(); return; }
      if (park.x || park.y) { e.stopImmediatePropagation(); park.x = park.y = 0; setPos(0, 0); say('回家囉！'); return; }
      if (pieces.length < 2 && !(cuts && pieces.length)) return;
      e.stopImmediatePropagation();
      eat();
    }, true);
  }
  function hintLater() {
    clearTimeout(hintT);
    hintT = setTimeout(() => { if (pieces.length > 1 && !eating && !drag) say('點我或把我拖到瓜上，我幫你吃一塊！'); }, 4500);
  }
  // 離某個螢幕位置最近的瓜塊
  function nearest(pt) {
    const cr = canvas.getBoundingClientRect();
    table.updateMatrixWorld(true);
    let best = null;
    pieces.forEach(m => {
      if (m.userData.eaten) return;
      const s = toScreen(centroidWorld(m, new THREE.Vector3()).applyMatrix4(table.matrixWorld), cr.width, cr.height);
      const x = cr.left + s.x, y = cr.top + s.y, d = Math.hypot(x - pt.x, y - pt.y);
      if (!best || d < best.d) best = { m, d, x, y };
    });
    return best;
  }
  // 吃瓜：target 沒給就找最近的一塊、跳過去吃；here＝已經被拖到瓜旁邊，直接吃
  function eat(target, here) {
    if (eating || !pieces.length) return;
    clearTimeout(hintT);
    const dr = dragon.getBoundingClientRect();
    const home = { x: dr.left + dr.width / 2, y: dr.bottom - dr.height * 0.2 };
    const hit = target ? { m: target } : nearest(home);
    if (!hit) return;
    eating = true;
    const best = hit.m, thisRound = round;
    if (!here) {
      const dx = (hit.x - home.x) * 0.75, dy = (hit.y - home.y) * 0.75;
      dragon.style.rotate = (dx > 0 ? 10 : -10) + 'deg';
      if (!reduce) setPos(park.x + dx, park.y + dy);
    } else if (!reduce) {
      dragon.classList.remove('jump'); void dragon.offsetWidth; dragon.classList.add('jump');
    }
    setTimeout(() => {
      if (round !== thisRound) return;   // 吃到一半按了「再來一顆」
      resetBtn.hidden = false;            // 沒切就整顆吃掉，也要能再來一顆
      best.userData.eaten = performance.now() / 1000;
      munch();
      burst(centroidWorld(best, new THREE.Vector3()), new THREE.Vector3(0, 1, 0));
      kick();
    }, reduce || here ? 0 : 430);
    setTimeout(() => {
      setPos(park.x, park.y); dragon.style.rotate = '';
      eating = false;
      if (round !== thisRound) return;
      const left = pieces.length;
      say(left ? `${yum[yi++ % yum.length]} 還剩 ${left} 塊` : '吃飽了！按「再來一顆」');
      canvas.setAttribute('aria-label', left ? `3D 西瓜：還剩 ${left} 塊` : LABEL);
      if (left > 1) hintLater();
    }, reduce ? 400 : here ? 700 : 1150);
  }
  // 被吃的瓜塊：繞自己的重心縮小，然後消失
  function stepEaten(t) {
    let busy = false;
    for (let i = pieces.length - 1; i >= 0; i--) {
      const m = pieces[i], u = m.userData;
      if (!u.eaten) continue;
      busy = true;
      const k = Math.max(0, 1 - (t - u.eaten) / 0.35);
      const c0 = centroidWorld(m, new THREE.Vector3());
      m.scale.setScalar(Math.max(0.001, k));
      m.position.sub(centroidWorld(m, new THREE.Vector3()).sub(c0));
      u.shadow.scale.setScalar(u.r * 1.35 * Math.max(0.001, k));
      if (k <= 0) { pieces.splice(i, 1); table.remove(m, u.shadow); m.geometry.dispose(); }
    }
    return busy;
  }
  function munch() {
    if (reduce) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      [0, 0.13].forEach(off => {
        const t = ac.currentTime + off, len = 0.07, buf = ac.createBuffer(1, ac.sampleRate * len, ac.sampleRate), d = buf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2);
        const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
        src.buffer = buf; f.type = 'lowpass'; f.frequency.value = 1400; g.gain.value = 0.5;
        src.connect(f).connect(g).connect(ac.destination); src.start(t);
      });
    } catch (e) { /* 沒有音效也沒關係 */ }
  }

  /* ---------- 切瓜聲（Web Audio 合成，劃下去才會出聲） ---------- */
  let ac;
  function sound() {
    if (reduce) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const t = ac.currentTime, out = ac.createGain();
      out.gain.value = 0.32; out.connect(ac.destination);
      const len = 0.1, buf = ac.createBuffer(1, ac.sampleRate * len, ac.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
      const src = ac.createBufferSource(); src.buffer = buf;
      const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2400 + Math.random() * 1200; bp.Q.value = 0.9;
      src.connect(bp).connect(out); src.start(t);
      const o = ac.createOscillator(), og = ac.createGain();
      o.type = 'triangle'; o.frequency.setValueAtTime(200, t); o.frequency.exponentialRampToValueAtTime(70, t + 0.08);
      og.gain.setValueAtTime(0.5, t); og.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
      o.connect(og).connect(out); o.start(t); o.stop(t + 0.12);
    } catch (e) { /* 沒有音效也沒關係 */ }
  }

  /* ---------- 動畫迴圈：有東西在動、而且看得到才跑 ---------- */
  let running = false, visible = true, last = performance.now(), first = true;
  const covered = () => document.body.classList.contains('lock');   // 彈窗或購物車開著：西瓜先停，把效能讓給前面
  function kick() { if (!running && visible && !document.hidden && !covered()) { running = true; last = performance.now(); requestAnimationFrame(loop); } }
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) kick(); }).observe(canvas);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });
  new MutationObserver(kick).observe(document.body, { attributes: true, attributeFilter: ['class'] });

  function loop(ms) {
    const dt = Math.min(0.033, (ms - last) / 1000); last = ms; now = ms / 1000;

    // 桌面轉動：拖曳慣性；還沒切之前，閒置時輕輕左右擺
    if (mode !== 'rot') {
      rotV *= Math.pow(0.05, dt); rotY += rotV * dt;
      if (!reduce && !cuts && now - lastTouch > 2) rotY += (nearestTurn(rotY) + Math.sin(now * 0.6) * 0.5 - rotY) * Math.min(1, dt * 1.2);
    }
    table.rotation.y = rotY;

    // 物理分兩小步跑，比較穩
    let moving = false;
    for (let k = 0; k < 2; k++) moving = step(dt / 2) || moving;
    stepSeeds(dt);
    const munching = stepEaten(now);

    const sk = now - shakeT, amp = !reduce && sk < 0.2 ? (1 - sk / 0.2) * 0.06 : 0;
    camera.position.set(camBase.x + (Math.random() - 0.5) * amp, camBase.y + (Math.random() - 0.5) * amp, camBase.z);
    camera.lookAt(look);

    rcam.position.copy(camera.position); rcam.quaternion.copy(camera.quaternion);
    renderer.render(scene, rcam);
    const trailing = drawTrail(now);
    if (first) { first = false; art.classList.add('has-3d'); }

    const busy = moving || munching || seeds.length || trailing || mode || Math.abs(rotV) > 0.001 || amp > 0 || (!reduce && !cuts);
    if (!visible || document.hidden || covered() || !busy) { running = false; return; }
    requestAnimationFrame(loop);
  }

  wholeMelon();
  kick();
}

/* ---------- 切面材質：平塗卡通材質，顏色依原本西瓜裡的位置算（紅肉／白邊／淺綠／瓜皮／黑瓜籽） ---------- */
function fleshMaterial(grad) {
  const mat = new THREE.MeshToonMaterial({ gradientMap: grad });
  mat.onBeforeCompile = sh => {
    sh.uniforms.sx = { value: SX };
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vObjP;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvObjP = position;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vObjP;
        uniform float sx;
        vec4 h4(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract(vec4((p.xxy + p.yzz) * p.zyx, (p.x + p.y) * p.z)); }
        vec3 lin(vec3 c) { return pow(c, vec3(2.2)); }
        float seedAt(vec3 q) {
          float cell = .185;
          vec3 id = floor(q / cell);
          vec4 hs = h4(id + 7.);
          vec3 c = (id + .5 + (hs.xyz - .5) * .4) * cell;
          float rc = length(c);
          if (hs.w < .15 || rc < .16 || rc > .76) return 0.;
          vec3 dir = c / rc, v = q - c;
          float a = dot(v, dir), b = length(v - a * dir);
          float tear = 1. + a * 6.;
          return step((a * a) / (.075 * .075) + (b * b) / (.042 * .042 * tear * tear), 1.);
        }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 q = vec3(vObjP.x / sx, vObjP.y, vObjP.z);
        float r = length(q);
        vec3 col = vec3(.878, .388, .416);                    // 官網紅 #E0636A
        col = mix(col, vec3(1., .992, .969), step(.8, r));    // 白邊 #FFFDF7
        col = mix(col, vec3(.66, .83, .42), step(.885, r));   // 淺綠
        col = mix(col, vec3(.18, .49, .27), step(.935, r));   // 瓜皮 #2E7D46
        col = mix(col, vec3(.118, .165, .122), step(.955, r) * step(r, .975)); // 皮和肉之間一條墨線
        col = mix(col, vec3(.118, .165, .122), seedAt(q));    // 瓜籽 #1E2A1F
        diffuseColor.rgb = lin(col);`);
  };
  return mat;
}

/* ---------- 小工具 ---------- */
function nearestTurn(r) { return Math.round(r / (Math.PI * 2)) * Math.PI * 2; }

function stripeCanvas() {
  const W = 1024, H = 512, cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  g.fillStyle = C.rind; g.fillRect(0, 0, W, H);
  const n = 14, stepW = W / n;
  g.fillStyle = C.stripe;
  for (let k = 0; k < n; k++) {
    const x0 = k * stepW + stepW / 2, ph = k * 1.7;
    g.beginPath();
    for (let y = 0; y <= H; y += 4) {
      const c = x0 + Math.sin(y * 0.045 + ph) * 10 + Math.sin(y * 0.11 + ph * 2) * 5;
      const w = 20 + Math.abs((y % 28) - 14) * 0.8;   // 鋸齒邊，和官網插畫的西瓜一樣
      y === 0 ? g.moveTo(c - w, y) : g.lineTo(c - w, y);
    }
    for (let y = H; y >= 0; y -= 4) {
      const c = x0 + Math.sin(y * 0.045 + ph) * 10 + Math.sin(y * 0.11 + ph * 2) * 5;
      const w = 20 + Math.abs(((y + 14) % 28) - 14) * 0.8;
      g.lineTo(c + w, y);
    }
    g.closePath(); g.fill();
  }
  g.fillStyle = 'rgba(255,255,230,0)';
  for (let i = 0; i < 260; i++) g.fillRect(Math.random() * W, Math.random() * H, 3, 2);
  return cv;
}
