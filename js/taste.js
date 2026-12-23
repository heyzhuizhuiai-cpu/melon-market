/* 瓜點聲活｜「一口後龍」口味切換（參考 Ripe 果昔網站）
 * 點上方口味（或左右鍵、手機在照片上滑），底色、瓜皮、背後的聲音大字、飄浮小物、照片和文案一起換。
 * 點小瓜龍會播出這一口的聲音；電腦版這一區剛好一屏，滑進來會自動對齊。
 * 在畫面上時每 5.5 秒自動換下一個；使用者一碰就停。系統開啟「減少動態」時不自動換、不飄動。
 */
(function () {
  const D = window.MM, sec = document.getElementById('taste');
  if (!D || !sec || !D.tastes) return;
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const money = n => 'NT$' + n.toLocaleString('en-US');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const T = D.tastes.map(t => ({ ...t, p: D.products.find(p => p.id === t.pid) })).filter(t => t.p);
  const N_BITS = 14;
  let greeted = false, cur = -1, timer = null, auto = !reduce, visible = false;

  // 縮圖
  $('tasteThumbs').innerHTML = T.map((t, i) => `
    <button type="button" aria-pressed="false" data-i="${i}" style="--c:${t.bg}">
      <span class="tt-img"><img src="${t.photo || t.p.photo || t.p.img}" alt="" loading="lazy"></span><span>${esc(t.thumb)}</span>
    </button>`).join('');
  const thumbs = [...$('tasteThumbs').children];

  // 飄浮小物
  const bits = $('tasteBits');
  bits.innerHTML = Array.from({ length: N_BITS }, (_, i) => `<i style="--d:${(i * 0.53) % 4}s;--s:${0.7 + (i * 37 % 10) / 14}"></i>`).join('');
  const bitEls = [...bits.children];
  function scatter() {
    // 固定排法：左右留白處各五顆，其餘在下方大字附近，都不碰文字
    const P = [[2,12],[5.5,20],[3,46],[6.5,60],[2.5,74],[95,10],[97.5,22],[94,42],[97,58],[94.5,72],[14,90],[24,93],[63,91],[86,89]];
    bitEls.forEach((b, i) => { const [x, y] = P[i]; b.classList.toggle('side', i < 10); b.style.left = x + '%'; b.style.top = y + '%'; b.style.setProperty('--r', Math.round(Math.random() * 360) + 'deg'); });
    margins();
  }
  // 左右兩側的小物只放在文字和照片以外的留白；留白太窄就收起來
  function margins() {
    const b = bits.getBoundingClientRect(), L = $('tasteT').getBoundingClientRect().left - b.left, R = b.right - $('tasteThumbs').getBoundingClientRect().right;
    bitEls.slice(0, 10).forEach((el, i) => {
      const m = (i < 5 ? L : R) - 40, k = [.1, .8, .35, 1, .2][i % 5];   // 40：小物本身加上飄動的距離
      el.style.visibility = m < 4 ? 'hidden' : '';
      el.style.left = (i < 5 ? 8 + m * k : b.width - 32 - m * k) + 'px';
    });
  }
  addEventListener('resize', margins);

  // ── 動態 ──
  const body = sec.querySelector('.taste-body'), wipe = $('tasteWipe'), dragon = $('tasteDragon'), dImg = dragon.firstElementChild;
  let wipeAn = null, wipeTo = null;
  function paint(color, from) {
    if (wipeAn) { wipeAn.onfinish = null; wipeAn.cancel(); wipeAn = null; body.style.setProperty('--body', wipeTo); }
    wipeTo = color;
    if (reduce || !from) { wipe.style.background = 'none'; body.style.setProperty('--body', color); return; }
    const b = body.getBoundingClientRect(), f = from.getBoundingClientRect(), x = f.left + f.width / 2 - b.left, y = f.top + f.height / 2 - b.top;
    const r = Math.hypot(Math.max(x, b.width - x), Math.max(y, b.height - y));
    wipe.style.background = color;
    wipeAn = wipe.animate([{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${r}px at ${x}px ${y}px)` }], { duration: 750, easing: 'cubic-bezier(.45, 0, .2, 1)' });
    wipeAn.onfinish = () => { body.style.setProperty('--body', color); wipe.style.background = 'none'; wipeAn = null; };
  }
  function hop() {
    if (reduce) return;
    dImg.animate([{ transform: 'none' }, { transform: 'scale(1.1, .86)', offset: .18 }, { transform: 'translateY(-34px) scale(.95, 1.07) rotate(-6deg)', offset: .48 }, { transform: 'scale(1.07, .92)', offset: .78 }, { transform: 'none' }], { duration: 620, easing: 'ease-out' });
    for (let i = 0; i < 5; i++) {
      const s = document.createElement('span'), dx = -30 - i * 24, up = -60 - (i % 3) * 26;
      s.className = 'tf-seed'; dragon.appendChild(s);
      s.animate([{ opacity: 1, transform: 'none' }, { opacity: 1, transform: `translate(${dx * .55}px, ${up}px) rotate(${-120 - i * 30}deg)`, offset: .45, easing: 'ease-in' }, { opacity: 0, transform: `translate(${dx}px, 60px) rotate(${-300 - i * 40}deg)` }],
        { duration: 850, delay: 160 + i * 45, easing: 'ease-out', fill: 'backwards' }).onfinish = () => s.remove();
    }
  }
  
  // 小瓜龍說出這一口的聲音；點牠會真的發出聲音（只有使用者點才出聲）
  const sayEl = $('tasteSay'); let sayT = 0, ac = null;
  function say(t, ms) { sayEl.firstElementChild.textContent = t.say; sayEl.lastElementChild.textContent = t.note; sayEl.classList.add('on'); clearTimeout(sayT); sayT = setTimeout(() => sayEl.classList.remove('on'), ms); }
  function burst(at, len, freq, q, vol) { const n = ac.sampleRate * len | 0, buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 1.8);
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = buf; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; g.gain.value = vol; s.connect(f).connect(g).connect(ac.destination); s.start(ac.currentTime + at); }
  function pop(at, f0, vol) { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f0 * .35, t + .12); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + .16); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .18); }
  function sound(k) {
    try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume();
      if (k === 0) { pop(0, 420, .35); burst(.02, .22, 900, .8, .25); }
      else if (k === 1) for (let i = 0; i < 4; i++) burst(i * .06, .07, 2200 + i * 350, 1.2, .5);
      else if (k === 2) for (let i = 0; i < 3; i++) burst(i * .2, .18, 5200, .9, .22);
      else { pop(0, 700, .3); burst(.05, 1.1, 6500, .6, .2); }
    } catch (e) {}
  }
  dragon.addEventListener('click', () => { stopAuto(); hop(); say(T[cur], 2600); sound(cur); });
  // 手機：在照片上左右滑換口味
  let sx = null, sy = 0; const picEl = $('tastePic');
  picEl.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  picEl.addEventListener('touchend', e => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = null; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3) show((cur + (dx < 0 ? 1 : -1) + T.length) % T.length, 'user'); }, { passive: true });
  if (!reduce) {
    // 捲動時瓜皮和大字慢慢橫移；只在這一區看得到時計算
    let raf = 0;
    const move = () => { raf = 0; const r = sec.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
      const p = (innerHeight - r.top) / (innerHeight + r.height); sec.style.setProperty('--rx', (-p * 340).toFixed(1) + 'px'); sec.style.setProperty('--wx', (-p * 420).toFixed(1) + 'px'); };
    addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(move); }, { passive: true }); addEventListener('resize', move); move();
  }

  // 選單實際高度（字型載入、縮放後會變），讓這一區剛好填滿剩下的畫面
  const nav = document.querySelector('.nav'), fit = () => sec.style.setProperty('--hdr', nav.offsetHeight + 'px');
  if (nav) { fit(); if (window.ResizeObserver) new ResizeObserver(fit).observe(nav); }

  // 滑進來停在附近時輕輕對齊成一屏；已經要離開就不拉回來
  const wide = matchMedia('(min-width: 861px) and (min-height: 560px)');
  let from = null, idle = 0, restY = scrollY; // restY：上次停下來的位置
  const gap = () => sec.getBoundingClientRect().top - (nav ? nav.offsetHeight : 0);
  const settle = () => {
    const a = from, d = gap(), H = sec.offsetHeight; from = null; restY = scrollY;
    if (a === null || reduce || !wide.matches || document.body.classList.contains('lock') || Math.abs(d) < 2) return;
    const down = a > 2 && d < a && d < H * .45 && d > -H * .2, up = a < -2 && d > a && d > -H * .45 && d < H * .2;
    if (down || up) window.scrollTo({ top: Math.round(scrollY + d), behavior: 'smooth' });
  };
  const arm = () => { if (from === null) from = gap() + scrollY - restY; clearTimeout(idle); idle = setTimeout(settle, 170); };
  addEventListener('wheel', e => { if (!e.ctrlKey) arm(); }, { passive: true });
  addEventListener('keydown', e => { if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' '].includes(e.key) && !e.target.closest('button,input,textarea,select,a')) arm(); });
  addEventListener('scroll', () => { clearTimeout(idle); idle = setTimeout(settle, 170); }, { passive: true });

  function show(i, from) {
    if (i === cur) return;
    const t = T[i], p = t.p, o = p.opts ? p.opts[0] : null, dir = cur < 0 ? 0 : (i > cur ? 1 : -1);
    const first = cur < 0;
    cur = i;
    paint(t.bg, first ? null : thumbs[i]);
    if (!first) { hop(); say(t, 2400); }
    sec.style.setProperty('--bg', t.bg); sec.style.setProperty('--tink', t.ink);
    sec.dataset.bits = t.bits;
    $('tasteWord').textContent = $('tasteWord2').textContent = `${t.word}・`.repeat(8);
    $('tasteH').textContent = t.title;
    $('tasteLine').innerHTML = esc(t.line).split(/(?<=[，；])/).map(s => `<span>${s}</span>`).join('');
    $('tastePrice').textContent = money(o ? o.price : p.price);
    $('tasteSub').textContent = o ? o.sub : p.sub;
    $('tasteAdd').dataset.add = p.id;
    $('tasteAdd').setAttribute('aria-label', `把${p.name}加入購物車`);
    thumbs.forEach((b, k) => b.setAttribute('aria-pressed', k === i));

    // 商品圖：舊的飛出去，新的轉進來
    const pic = $('tastePic');
    [...pic.children].forEach(el => { el.classList.add('out'); el.style.setProperty('--dir', dir || 1); setTimeout(() => el.remove(), reduce ? 0 : 700); });
    const card = document.createElement('div');
    card.className = 'taste-card';
    card.style.setProperty('--dir', dir || 1);
    card.innerHTML = `<img src="${t.photo || p.photo || p.img}" alt="${esc(p.name)}"${first ? ' loading="lazy"' : ''}>`;
    pic.appendChild(card);

    // 文字重新浮現
    const txt = sec.querySelector('.taste-txt');
    txt.classList.remove('swap'); void txt.offsetWidth; txt.classList.add('swap');
    scatter();
    if (from === 'user') stopAuto();
  }

  function next() { show((cur + 1) % T.length); }
  function startAuto() { if (auto && visible && !timer) { timer = setInterval(next, 5500); sec.classList.add('auto'); } }
  function stopAuto() { auto = false; sec.classList.remove('auto'); clearInterval(timer); timer = null; }

  $('tasteThumbs').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) show(+b.dataset.i, 'user'); });
  $('tasteThumbs').addEventListener('keydown', e => {
    const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (k == null) return;
    e.preventDefault();
    const i = (cur + k + T.length) % T.length;
    show(i, 'user'); thumbs[i].focus();
  });
  $('tasteAdd').addEventListener('click', stopAuto);
  sec.addEventListener('pointerdown', stopAuto);

  new IntersectionObserver(([en]) => {
    visible = en.isIntersecting;
    if (visible && !greeted) { greeted = true; say({ say: T[cur].say, note: "點我聽聲音" }, 4500); }
    if (visible) startAuto(); else { clearInterval(timer); timer = null; sec.classList.remove('auto'); }
  }, { threshold: 0.4 }).observe(sec);

  show(0);
})();
