/* 瓜點聲活｜市集官網・主程式（展示用購物流程：購物車存在這支裝置，不會真的送出訂單） */
(function () {
  const D = window.MM;
  const $ = (q, el = document) => el.querySelector(q);
  const $$ = (q, el = document) => Array.from(el.querySelectorAll(q));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const money = n => 'NT$' + n.toLocaleString('en-US');
  const byId = id => D.products.find(p => p.id === id);
  const CKEY = 'mm-cart-v1';

  /* ---------- 商品插圖（沒有照片的商品用品牌風格 SVG） ---------- */
  const ART = {
    melon: `<svg viewBox="0 0 200 160"><ellipse cx="100" cy="92" rx="78" ry="58" fill="#2E7D46" stroke="#1E2A1F" stroke-width="5"/>
      ${[-52, -26, 0, 26, 52].map(x => `<path d="M${100 + x} 36 C${100 + x * 1.5} 70 ${100 + x * 1.5} 115 ${100 + x} 148" fill="none" stroke="#135E32" stroke-width="9"/>`).join('')}
      <path d="M100 36 q4 -16 16 -18" fill="none" stroke="#1E2A1F" stroke-width="5" stroke-linecap="round"/></svg>`,
    mini: `<svg viewBox="0 0 200 160">${[[66, 96], [134, 96]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="44" fill="#6CAD32" stroke="#1E2A1F" stroke-width="5"/>
      ${[-24, 0, 24].map(d => `<path d="M${x + d} ${y - 42} C${x + d * 1.5} ${y - 10} ${x + d * 1.5} ${y + 10} ${x + d} ${y + 42}" fill="none" stroke="#2E7D46" stroke-width="7"/>`).join('')}`).join('')}</svg>`,
    gift: `<svg viewBox="0 0 200 160"><rect x="36" y="58" width="128" height="86" rx="8" fill="#E0636A" stroke="#1E2A1F" stroke-width="5"/>
      <rect x="28" y="40" width="144" height="26" rx="6" fill="#F8F3E6" stroke="#1E2A1F" stroke-width="5"/><rect x="90" y="40" width="20" height="104" fill="#D5CB62" stroke="#1E2A1F" stroke-width="4"/>
      <path d="M100 40 C80 14 58 22 70 38 M100 40 C120 14 142 22 130 38" fill="none" stroke="#1E2A1F" stroke-width="5" stroke-linecap="round"/>
      <text x="100" y="112" text-anchor="middle" font-size="22" font-weight="900" fill="#fff" font-family="sans-serif">三寶</text></svg>`,
    bun: `<svg viewBox="0 0 200 160"><path d="M30 112 C30 52 170 52 170 112 Z" fill="#EDD096" stroke="#1E2A1F" stroke-width="5"/>
      <path d="M30 112 h140 v18 a8 8 0 0 1 -8 8 h-124 a8 8 0 0 1 -8 -8z" fill="#D9B56E" stroke="#1E2A1F" stroke-width="5"/>
      <path d="M58 76 l84 0 M48 96 l104 0 M78 62 l-12 48 M122 62 l12 48 M100 58 v52" stroke="#C99A4A" stroke-width="4"/>
      <circle cx="78" cy="88" r="5" fill="#1E2A1F"/><circle cx="122" cy="88" r="5" fill="#1E2A1F"/><path d="M70 50 l-6 -18 l14 12 M130 50 l6 -18 l-14 12" fill="#E0636A" stroke="#1E2A1F" stroke-width="4"/></svg>`,
    ice: `<svg viewBox="0 0 200 160"><path d="M52 84 h96 l-14 58 h-68 z" fill="#F8F3E6" stroke="#1E2A1F" stroke-width="5"/>
      <path d="M46 86 C46 30 154 30 154 86 Z" fill="#E0636A" stroke="#1E2A1F" stroke-width="5"/>
      <path d="M46 86 h108" stroke="#6CAD32" stroke-width="8"/>${[[80, 62], [104, 52], [124, 68], [94, 74]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="4" ry="6" fill="#1E2A1F"/>`).join('')}
      <path d="M120 40 l20 -26" stroke="#1E2A1F" stroke-width="6" stroke-linecap="round"/></svg>`
  };
  const visual = (p, cls = '') => p.img
    ? `<img src="${p.img}" alt="${esc(p.name)}" loading="lazy" class="${p.img.endsWith('.png') ? 'contain' : ''} ${cls}">`
    : ART[p.art] || '';

  /* ---------- 活動資訊・FAQ・手冊連結 ---------- */
  $('#infoList').innerHTML = [['日期', D.event.date], ['延續', D.event.after], ['地點', D.event.place], ['交通', D.event.traffic], ['入場', '免費入場；集章、聲音地圖用手機打開數位手冊']]
    .map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('');
  $('#faqList').innerHTML = D.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('');
  $('#guideLink').href = D.event.guide;

  /* ---------- 商店 ---------- */
  let cat = 'all';
  function renderShop() {
    $('#chips').innerHTML = D.cats.map(c => `<button class="chip" role="tab" aria-selected="${c.id === cat}" data-cat="${c.id}">${c.name}</button>`).join('');
    const list = D.products.filter(p => cat === 'all' || p.cat === cat);
    $('#grid').innerHTML = list.map(p => `
      <article class="card">
        <div class="card-img">${visual(p)}${p.tag ? `<span class="tag">${esc(p.tag)}</span>` : ''}</div>
        <div class="card-b">
          <h3>${esc(p.name)}</h3>
          <p class="sub">${esc(p.sub)}</p>
          <p class="desc">${esc(p.desc)}</p>
          <div class="meta">${p.store ? `<span class="st">${esc(p.store)}・示意店家</span>` : ''}${p.ship ? '<span>可宅配</span>' : '<span class="only">限市集自取</span>'}${p.pickup && p.ship ? '<span>可自取</span>' : ''}${!p.pickup ? '<span class="only">只宅配</span>' : ''}</div>
          <div class="card-f"><span class="p">${money(p.price)}</span><button class="btn sm" data-add="${p.id}">加入購物車</button></div>
        </div>
      </article>`).join('');
  }
  $('#chips').addEventListener('click', e => { const b = e.target.closest('[data-cat]'); if (b) { cat = b.dataset.cat; renderShop(); } });
  renderShop();

  /* ---------- 購物車 ---------- */
  const getCart = () => { try { return JSON.parse(localStorage.getItem(CKEY)) || {}; } catch (e) { return {}; } };
  const setCart = c => { localStorage.setItem(CKEY, JSON.stringify(c)); renderCart(); };
  const lines = () => Object.entries(getCart()).map(([id, q]) => ({ p: byId(id), q })).filter(l => l.p && l.q > 0);
  function totals(method) {
    const ls = lines();
    const sub = ls.reduce((s, l) => s + l.p.price * l.q, 0);
    const needFee = method === 'ship' && ls.some(l => !l.p.shipIncl);
    const ship = needFee && sub < D.shipping.freeOver ? D.shipping.fee : 0;
    return { ls, sub, ship, total: sub + ship, n: ls.reduce((s, l) => s + l.q, 0) };
  }
  function add(id) {
    const c = getCart(); c[id] = (c[id] || 0) + 1; setCart(c);
    toast(`已加入：${byId(id).name}`);
    const b = $('#cartBtn'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
  }
  function renderCart() {
    const t = totals('ship');
    $('#cartN').textContent = t.n;
    $('#cartBody').innerHTML = t.ls.length ? t.ls.map(({ p, q }) => `
      <div class="line"><div class="th">${visual(p)}</div>
        <div><b>${esc(p.name)}</b><small>${money(p.price)}${p.ship ? '' : '・限自取'}</small></div>
        <div class="qty"><button data-q="${p.id}" data-d="-1" aria-label="減少 ${esc(p.name)}">−</button><span>${q}</span><button data-q="${p.id}" data-d="1" aria-label="增加 ${esc(p.name)}">＋</button></div></div>`).join('')
      : `<div class="empty"><img src="assets/xiaogualong.png" alt=""><p>購物車是空的<br>去商店逛逛吧！</p></div>`;
    $('#cartFoot').innerHTML = t.ls.length ? `
      <div class="sum"><span>小計</span><span>${money(t.sub)}</span></div>
      <p class="hint">宅配運費 ${money(D.shipping.fee)}，滿 ${money(D.shipping.freeOver)} 免運；西瓜類已含運。市集自取免運。</p>
      <button class="btn full" id="checkout">前往結帳</button>` : `<a class="btn full ghost" href="#shop" id="goShop">去逛商店</a>`;
  }
  $('#cartBody').addEventListener('click', e => {
    const b = e.target.closest('[data-q]'); if (!b) return;
    const c = getCart(); c[b.dataset.q] = Math.max(0, (c[b.dataset.q] || 0) + +b.dataset.d);
    if (!c[b.dataset.q]) delete c[b.dataset.q];
    setCart(c);
  });

  let lastFocus = null;
  function openDrawer() {
    lastFocus = document.activeElement;
    $('#scrim').hidden = false; $('#drawer').classList.add('open'); $('#drawer').setAttribute('aria-hidden', 'false');
    document.body.classList.add('lock'); setTimeout(() => $('#cartClose').focus(), 50);
  }
  function closeDrawer() {
    $('#scrim').hidden = true; $('#drawer').classList.remove('open'); $('#drawer').setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lock'); if (lastFocus) lastFocus.focus();
  }
  $('#cartBtn').addEventListener('click', openDrawer);
  $('#cartClose').addEventListener('click', closeDrawer);
  $('#scrim').addEventListener('click', closeDrawer);
  $('#cartFoot').addEventListener('click', e => {
    if (e.target.id === 'checkout') { closeDrawer(); openCheckout(); }
    if (e.target.id === 'goShop') closeDrawer();
  });
  document.addEventListener('click', e => { const b = e.target.closest('[data-add]'); if (b) add(b.dataset.add); });

  /* ---------- 結帳（展示用） ---------- */
  function openModal(html) {
    $('#modalBody').innerHTML = html; $('#modal').hidden = false; document.body.classList.add('lock');
    setTimeout(() => { const f = $('#modalBody input, #modalBody button, #modalBody a'); (f || $('#modalClose')).focus(); }, 50);
  }
  function closeModal() { $('#modal').hidden = true; document.body.classList.remove('lock'); }
  $('#modalClose').addEventListener('click', closeModal);
  $('#modal').addEventListener('click', e => { if (e.target.id === 'modal' || e.target.closest('[data-close]')) closeModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (!$('#modal').hidden) closeModal(); else if ($('#drawer').classList.contains('open')) closeDrawer(); } });

  function summary(method) {
    const t = totals(method);
    return `<div class="mini">${t.ls.map(l => `<div><span>${esc(l.p.name)} × ${l.q}</span><span>${money(l.p.price * l.q)}</span></div>`).join('')}
      <div><span>運費</span><span>${t.ship ? money(t.ship) : '免運'}</span></div>
      <div style="font-weight:900;margin-top:4px"><span>合計</span><span style="color:var(--red)">${money(t.total)}</span></div></div>`;
  }
  function openCheckout() {
    const ls = lines();
    const canShip = ls.every(l => l.p.ship), canPick = ls.every(l => l.p.pickup);
    const method = canShip ? 'ship' : 'pickup';
    openModal(`<h2 id="modalT">填寫訂購資料</h2><p class="hint">展示用流程：按下送出不會真的下單或付款。</p>
      <form class="form" id="form" novalidate>
        <fieldset style="border:0"><legend style="font-weight:700;margin-bottom:6px">取貨方式</legend><div class="radio">
          <label><input type="radio" name="m" value="ship" ${method === 'ship' ? 'checked' : ''} ${canShip ? '' : 'disabled'}><span><b>宅配到府</b><small>${canShip ? '冷藏／常溫宅配' : '購物車有「限自取」商品'}</small></span></label>
          <label><input type="radio" name="m" value="pickup" ${method === 'pickup' ? 'checked' : ''} ${canPick ? '' : 'disabled'}><span><b>市集自取</b><small>${canPick ? '到服務台報訂單編號' : '西瓜宅配只能寄送'}</small></span></label>
        </div></fieldset>
        ${!canShip && !canPick ? '<p class="warn">購物車同時有「限自取」和「只宅配」的商品，請分兩次下單。</p>' : ''}
        <label>姓名<input name="name" autocomplete="name" required><span class="err"></span></label>
        <label>手機<input name="tel" type="tel" inputmode="tel" autocomplete="tel" placeholder="09xxxxxxxx" required><span class="err"></span></label>
        <label>Email <small>（選填，寄訂單確認）</small><input name="mail" type="email" autocomplete="email"><span class="err"></span></label>
        <label id="addrBox">收件地址<input name="addr" autocomplete="street-address"><span class="err"></span></label>
        <label>備註 <small>（選填）</small><textarea name="note" placeholder="例：西瓜希望週末到貨"></textarea></label>
        <div id="sum">${summary(method)}</div>
        <button class="btn red full" ${!canShip && !canPick ? 'disabled' : ''}>送出訂單（展示）</button>
      </form>`);
    const form = $('#form');
    const sync = () => { const m = form.m.value; $('#addrBox').hidden = m !== 'ship'; $('#sum').innerHTML = summary(m); };
    form.addEventListener('change', sync); sync();
    form.addEventListener('submit', e => {
      e.preventDefault();
      const m = form.m.value, checks = [
        ['name', v => v.trim().length >= 2, '請填姓名'],
        ['tel', v => /^09\d{8}$/.test(v.replace(/[\s-]/g, '')), '請填 09 開頭的 10 碼手機'],
        ['mail', v => !v || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v), 'Email 格式不對'],
        ['addr', v => m !== 'ship' || v.trim().length >= 6, '請填完整地址']
      ];
      let bad = null;
      checks.forEach(([k, ok, msg]) => {
        const el = form[k], good = ok(el.value);
        el.setAttribute('aria-invalid', String(!good)); el.nextElementSibling.textContent = good ? '' : msg;
        if (!good && !bad) bad = el;
      });
      if (bad) { bad.focus(); return; }
      done(m, form.name.value.trim());
    });
  }
  function done(m, name) {
    const d = new Date(), no = `MN-${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}-${String(Math.floor(Math.random() * 9000) + 1000)}`;
    const sum = summary(m);
    localStorage.removeItem(CKEY); renderCart();
    openModal(`<div class="done"><img src="assets/xiaogualong.png" alt="">
      <h2 id="modalT">訂購完成！</h2><p>${esc(name)}，謝謝你支持後龍西瓜。</p>
      <code>${no}</code>
      <p class="hint">${m === 'ship' ? '出貨前會再通知到貨日。' : '市集當天到服務台報這組編號領取。'}</p>
      ${sum}
      <p class="warn">這是課程展示用的流程，訂單沒有真的送出，也沒有扣款。</p>
      <button class="btn full" data-close style="margin-top:14px">繼續逛逛</button></div>`);
  }

  /* ---------- 小互動 ---------- */
  const lines2 = ['西瓜節見！', '我會唱歌喔', '吃瓜嗎？', '來蓋章！', '後龍的海風好舒服'];
  let li = 0;
  $('#dragon').addEventListener('click', () => {
    const d = $('#dragon'); d.classList.remove('jump'); void d.offsetWidth; d.classList.add('jump');
    $('#bubble').textContent = lines2[li++ % lines2.length];
  });
  let tt;
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 1800); }

  renderCart();
})();
