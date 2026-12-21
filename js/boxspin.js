/* 瓜盒旋轉展示：八個角度的模擬照攤平成各面貼圖，組回立體盒子。
   貼圖檔名 面_角度：1＝45°、2＝90°…7＝315°、8＝0°（正面）。兩個角度之間交叉淡化，光影才會跟著轉。 */
(() => {
  const root = document.getElementById('boxSpin');
  if (!root) return;
  const V = '20261221q';
  const HAS = { front: [7, 8, 1], right: [1, 2, 3], back: [3, 4, 5], left: [5, 6, 7], top: [8, 1, 2, 3, 4, 5, 6, 7] };
  const cube = root.querySelector('.bs-cube'), imgs = {};
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let yaw = 35, vel = 0, auto = !still, drag = null, seen = false, loaded = false, raf = 0, last = 0, goal = null;

  function load() {
    if (loaded) return;
    loaded = true;
    const waits = [];
    for (const f in HAS) {
      const el = document.createElement('div');
      el.className = 'bs-face bs-' + f;
      imgs[f] = {};
      HAS[f].forEach(n => {
        const im = new Image();
        im.alt = ''; im.draggable = false; im.decoding = 'async';
        im.src = `assets/boxspin/${f}_${n}.webp?v=${V}`;
        imgs[f][n] = im;
        el.appendChild(im);
        waits.push(im.decode().catch(() => {}));
      });
      cube.appendChild(el);
    }
    draw();
    Promise.all(waits).then(() => { root.classList.add('ready'); play(); });
  }

  function draw() {
    const y = ((yaw % 360) + 360) % 360, i = Math.floor(y / 45) % 8, t = y / 45 - Math.floor(y / 45);
    cube.style.transform = `rotateX(-12deg) rotateY(${-y}deg)`;
    const a = i || 8, b = (i + 1) % 8 || 8;
    for (const f in imgs) {
      const lo = imgs[f][a] ? a : b, hi = imgs[f][b] ? b : a;
      if (!imgs[f][lo]) continue; // 這一面背對鏡頭
      for (const n in imgs[f]) {
        const s = imgs[f][n].style;
        s.opacity = +n === lo ? 1 : +n === hi ? t : 0;
        s.zIndex = +n === hi && hi !== lo ? 2 : 1;
      }
    }
    root.setAttribute('aria-valuenow', Math.round(y) % 360);
    root.setAttribute('aria-valuetext', ['正面', '右側蓋子', '背面', '左側'][Math.round(y / 90) % 4] + `，${Math.round(y) % 360} 度`);
  }

  function tick(now) {
    raf = 0;
    const dt = Math.min(50, now - last || 16); last = now;
    if (goal !== null) {
      const d = goal - yaw;
      if (Math.abs(d) < .2) { yaw = goal; goal = null; } else yaw += d * Math.min(1, dt / 160);
    } else if (!drag) {
      if (auto) yaw += dt * .018;
      else { yaw += vel * dt; vel *= Math.pow(.995, dt); if (Math.abs(vel) < .004) vel = 0; }
    }
    draw();
    play();
  }
  const play = () => { if (!raf && seen && loaded && (auto || vel || goal !== null)) { raf = requestAnimationFrame(tick); } else if (!raf) last = 0; };
  const stop = () => { auto = false; goal = null; vel = 0; root.classList.add('used'); };

  root.addEventListener('pointerdown', e => {
    if (e.button) return;
    stop();
    drag = { x: e.clientX, t: e.timeStamp };
    root.setPointerCapture(e.pointerId);
  });
  root.addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dt = Math.max(1, e.timeStamp - drag.t), k = 200 / root.clientWidth * (root.clientWidth < 600 ? 1.1 : 1.6);
    yaw -= dx * k; vel = vel * .6 - dx * k / dt * .4;
    drag = { x: e.clientX, t: e.timeStamp };
    draw();
  });
  const up = e => { if (!drag) return; if (e.timeStamp - drag.t > 80 || still) vel = 0; vel = Math.max(-.5, Math.min(.5, vel)); drag = null; play(); };
  root.addEventListener('pointerup', up);
  root.addEventListener('pointercancel', up);
  const go = y => { stop(); let d = ((y - yaw) % 360 + 540) % 360 - 180; if (still) { yaw += d; draw(); } else { goal = yaw + d; play(); } };
  root.addEventListener('keydown', e => {
    const s = { ArrowRight: 15, ArrowUp: 15, ArrowLeft: -15, ArrowDown: -15 }[e.key];
    if (s) { e.preventDefault(); stop(); yaw += s; draw(); }
    if (e.key === 'Home') { e.preventDefault(); go(0); }
  });
  document.querySelectorAll('[data-spin]').forEach(b => b.addEventListener('click', () => go(+b.dataset.spin)));

  new IntersectionObserver(es => { if (es[es.length - 1].isIntersecting) load(); }, { rootMargin: '600px' }).observe(root);
  new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; play(); }).observe(root);
})();
