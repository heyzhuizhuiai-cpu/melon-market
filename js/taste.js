/* 瓜點聲活｜「一口後龍」口味切換（參考 Ripe 果昔網站）
 * 點右邊的縮圖（或用左右鍵），整片底色、背後的超大字、飄浮的小物、中間的商品圖和文案一起換。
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
  const N_BITS = 16;
  let cur = -1, timer = null, auto = !reduce, visible = false;

  // 縮圖
  $('tasteThumbs').innerHTML = T.map((t, i) => `
    <button type="button" aria-pressed="false" data-i="${i}" style="--c:${t.bg}">
      <span class="tt-img"><img src="${t.p.img}" alt="" loading="lazy"></span><span>${esc(t.thumb)}</span>
    </button>`).join('');
  const thumbs = [...$('tasteThumbs').children];

  // 飄浮小物
  const bits = $('tasteBits');
  bits.innerHTML = Array.from({ length: N_BITS }, (_, i) => `<i style="--d:${(i * 0.53) % 4}s;--s:${0.7 + (i * 37 % 10) / 14}"></i>`).join('');
  const bitEls = [...bits.children];
  function scatter() {
    bitEls.forEach((b, i) => {
      // 避開文字：放在最左邊、商品圖四周、最右邊三個帶狀區
      const zone = i % 3, x = zone === 0 ? 1 + Math.random() * 5 : zone === 1 ? 36 + Math.random() * 28 : 93 + Math.random() * 5;
      b.style.left = x + '%'; b.style.top = (4 + Math.random() * 88) + '%';
      b.style.setProperty('--r', Math.round(Math.random() * 360) + 'deg');
    });
  }

  function show(i, from) {
    if (i === cur) return;
    const t = T[i], p = t.p, o = p.opts ? p.opts[0] : null, dir = cur < 0 ? 0 : (i > cur ? 1 : -1);
    cur = i;
    sec.style.setProperty('--bg', t.bg); sec.style.setProperty('--tink', t.ink);
    sec.dataset.bits = t.bits;
    $('tasteWord').textContent = $('tasteWord2').textContent = `${t.word}・${t.word}・`;
    $('tasteH').textContent = t.title;
    $('tasteLine').textContent = t.line;
    $('tastePrice').textContent = money(o ? o.price : p.price);
    $('tasteSub').textContent = o ? o.sub : p.sub;
    $('tasteAdd').dataset.add = p.id;
    $('tasteAdd').setAttribute('aria-label', `把${p.name}加入購物車`);
    thumbs.forEach((b, k) => b.setAttribute('aria-pressed', k === i));

    // 商品圖：舊的飛出去，新的轉進來
    const pic = $('tastePic');
    [...pic.children].forEach(el => { el.classList.add('out'); el.style.setProperty('--dir', dir || 1); setTimeout(() => el.remove(), reduce ? 0 : 700); });
    const card = document.createElement('div');
    card.className = 'taste-card' + (p.img.endsWith('.png') ? ' cut' : '');
    card.style.setProperty('--dir', dir || 1);
    card.innerHTML = `<img src="${p.img}" alt="${esc(p.name)}">`;
    pic.appendChild(card);

    // 文字重新浮現
    const txt = sec.querySelector('.taste-txt');
    txt.classList.remove('swap'); void txt.offsetWidth; txt.classList.add('swap');
    scatter();
    if (from === 'user') stopAuto();
  }

  function next() { show((cur + 1) % T.length); }
  function startAuto() { if (auto && visible && !timer) timer = setInterval(next, 5500); }
  function stopAuto() { auto = false; clearInterval(timer); timer = null; }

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
    if (visible) startAuto(); else { clearInterval(timer); timer = null; }
  }, { threshold: 0.4 }).observe(sec);

  show(0);
})();
