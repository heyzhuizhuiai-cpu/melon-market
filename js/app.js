/* 瓜點聲活｜市集官網・主程式（展示用購物流程：購物車存在這支裝置，不會真的送出訂單） */
(function () {
  const D = window.MM;
  const $ = (q, el = document) => el.querySelector(q);
  const $$ = (q, el = document) => Array.from(el.querySelectorAll(q));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const money = n => 'NT$' + n.toLocaleString('en-US');
  const byId = id => D.products.find(p => p.id === id);
  // 購物車的 key：一般商品是 'P03'；有規格的是 'P01:3'（只寫 'P01' 就是第一個規格）
  const optOf = (p, oid) => p.opts && (p.opts.find(o => o.id === oid) || p.opts[0]);
  const keyOf = (p, o) => o ? `${p.id}:${o.id}` : p.id;
  function item(key) {
    const [id, oid] = key.split(':'), p = byId(id);
    if (!p) return null;
    const o = optOf(p, oid);
    if (!o) return { ...p, key };
    return { ...p, key: keyOf(p, o), price: o.price, sub: o.sub, name: o === p.opts[0] ? p.name : `${p.name}・${o.label}` };
  }
  const CKEY = 'mm-cart-v1';

  const visual = (p, cls = '') => p.img
    ? `<img src="${p.img}" alt="${esc(p.name)}" loading="lazy" class="${p.img.endsWith('.png') ? 'contain' : ''} ${cls}">`
    : '';

  /* ---------- 活動資訊・FAQ・手冊連結 ---------- */
  // 活動資訊：開幕日卡（含倒數、加到行事曆）、地點交通小地圖、入場玩法
  {
    const E = D.event, open = new Date(E.openDate + 'T00:00:00+08:00');
    $('#vDate').textContent = '暫定日期，會依西瓜產期調整';
    $('#vAfter').textContent = E.after;
    $('#vPlace').textContent = E.place;
    $('#vTraffic').textContent = E.traffic;
    $('#vDay').textContent = open.getDate();
    $('#vWk').textContent = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'][open.getDay()];
    $('#vCount').textContent = Math.max(0, Math.ceil((open - Date.now()) / 864e5));
    $('#vRoute').href = 'https://www.google.com/maps/dir/?api=1&travelmode=walking&origin=' + encodeURIComponent('後龍車站') + '&destination=' + encodeURIComponent('後龍鎮公所');
    $('#vGuide').href = E.guide;
    $('#vIcs').addEventListener('click', () => {
      const d = E.openDate.replace(/-/g, ''), n = new Date(open.getTime() + 864e5), d2 = n.toISOString().slice(0, 10).replace(/-/g, '');
      const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//melon-notes//market//ZH', 'BEGIN:VEVENT',
        'UID:melon-market-' + d + '@melon-notes', 'DTSTAMP:' + d + 'T000000Z', 'DTSTART;VALUE=DATE:' + d, 'DTEND;VALUE=DATE:' + d2,
        'SUMMARY:瓜點聲活｜後龍夏日西瓜文創市集開幕', 'LOCATION:' + E.place, 'DESCRIPTION:' + E.after + '（日期依產期公告）',
        'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
      a.download = 'melon-market.ics'; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    });
  }
  // 常見問題：Q 編號＋主題標籤的手風琴；第一題預設展開；同時只開一題；左側標籤可篩選
  $('#faqList').innerHTML = D.faq.map(([q, a, tag], i) => `
    <details data-tag="${esc(tag || '')}"${i ? '' : ' open'}>
      <summary><span class="faq-n">Q${i + 1}</span><span class="faq-q">${esc(q)}</span><span class="faq-pm" aria-hidden="true"></span></summary>
      <div class="faq-a"><p>${esc(a)}</p>${tag ? `<span class="faq-t">#${esc(tag)}</span>` : ''}</div>
    </details>`).join('');
  {
    const items = [...document.querySelectorAll('#faqList details')];
    items.forEach(d => d.addEventListener('toggle', () => { if (d.open) items.forEach(o => { if (o !== d) o.open = false; }); }));
    const tags = ['全部', ...new Set(D.faq.map(f => f[2]).filter(Boolean))];
    const box = $('#faqTags');
    box.innerHTML = tags.map((t, i) => `<button type="button" class="chip${i ? '' : ' on'}" aria-pressed="${!i}">${esc(t)}</button>`).join('');
    box.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      box.querySelectorAll('button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
      const t = b.textContent, shown = items.filter(d => { const ok = t === '全部' || d.dataset.tag === t; d.hidden = !ok; return ok; });
      if (t !== '全部' && shown.length) shown[0].open = true;
    });
  }
  $('#guideLink').href = D.event.guide;
  // 直接打開手冊的某一頁
  document.querySelectorAll('[data-guide]').forEach(a => { a.href = D.event.guide + a.dataset.guide; a.target = '_blank'; a.rel = 'noopener'; });
  const footGuide = $('#footGuide'); if (footGuide) footGuide.href = D.event.guide;

  // 小瓜龍貼圖：順序照 stickers.items
  const S = D.stickers;
  $('#stkLead').textContent = S.note;
  // 彩色方塊剪影（k01～k16），點一下揭開成完整貼圖，再點一次蓋回去
  $('#stkGrid').innerHTML = S.items.map((it, i) => `<li class="stk lock c${(i + (i >> 2)) % 4}"><button type="button" aria-pressed="false" aria-label="第 ${i + 1} 張貼圖，點一下揭開"><img class="k" src="${esc(it.src.replace(/s(\d+)\.webp$/, 'k$1.webp?2'))}" alt="" loading="lazy"><small>點我揭開</small><img class="s" src="${esc(it.src)}" alt="" width="370" height="320" loading="lazy"></button></li>`).join('');
  $('#stkGrid').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const i = [...$('#stkGrid').children].indexOf(b.parentNode), open = !b.parentNode.classList.toggle('lock');
    b.setAttribute('aria-pressed', open);
    b.setAttribute('aria-label', open ? S.items[i].alt : `第 ${i + 1} 張貼圖，點一下揭開`);
  });
  const stkLink = $('#stkLink');
  if (S.lineUrl) { stkLink.href = S.lineUrl; stkLink.textContent = '到 LINE 貼圖小舖下載'; }
  else { stkLink.removeAttribute('href'); stkLink.setAttribute('aria-disabled', 'true'); stkLink.classList.add('soon'); stkLink.textContent = 'LINE 貼圖・即將上架'; }

  // 聯絡我們：看不到時先停住風車和小瓜龍（彈窗打開時由 body.lock 統一暫停）
  { const c = $('#contact'); c.classList.add('off'); new IntersectionObserver(([en]) => c.classList.toggle('off', !en.isIntersecting)).observe(c); }

  /* ---------- 開幕倒數（日期暫定） ---------- */
  (function () {
    const [y, m, d] = D.event.openDate.split('-').map(Number);
    const days = Math.ceil((new Date(y, m - 1, d) - new Date()) / 864e5);
    if (days > 0) { $('#cd').textContent = days; $('#cdDate').textContent = `暫定 ${y}/${m}/${d}，依產期公告`; }
    else { $('#count').innerHTML = '<span class="count-t">市集開跑中！</span><small>每個產季週末都在</small>'; }
  })();

  /* ---------- 商店 ---------- */
  let cat = 'all';
  const sel = {};   // 每個商品目前選的規格
  const view = {};  // 每個商品目前看的樣貌（第幾張照片）
  function setView(id, k) {
    const p = byId(id), n = p.views.length; view[id] = k = (k + n) % n;
    const card = $(`#card-${id}`), im = card.querySelector('.card-img img');
    im.src = p.views[k].src; im.alt = `${p.name}・${p.views[k].label}`;
    card.querySelector('.view-l').textContent = p.views[k].label;
    card.querySelectorAll('[data-view]').forEach((b, i) => b.setAttribute('aria-pressed', i === k));
    const row = card.querySelector('.views'), on = row && row.children[k];   // 手機縮圖排可左右滑，選到的捲到中間
    if (on && row.scrollWidth > row.clientWidth) row.scrollTo({ left: on.offsetLeft - row.offsetLeft - (row.clientWidth - on.offsetWidth) / 2, behavior: 'smooth' });
  }
  $('#grid').addEventListener('click', e => {
    const b = e.target.closest('[data-view]'); if (!b) return;
    const [id, k] = b.dataset.view.split(':'); setView(id, +k);
  });
  // 手機：在照片上左右滑也能換；滑動時不要打開介紹
  {
    let t0 = null;
    $('#grid').addEventListener('touchstart', e => {
      const b = e.target.closest('.card-img'), p = b && byId(b.dataset.lb || b.dataset.pd);
      t0 = p && p.views && e.touches.length === 1 ? { id: p.id, x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
    }, { passive: true });
    $('#grid').addEventListener('touchend', e => {
      if (!t0) return;
      const dx = e.changedTouches[0].clientX - t0.x, dy = e.changedTouches[0].clientY - t0.y, id = t0.id; t0 = null;
      if (Math.abs(dx) < 30 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      if (e.cancelable) e.preventDefault();
      setView(id, (view[id] || 0) + (dx < 0 ? 1 : -1));
    });
  }
  /* ---------- 商品照片放大檢視 ----------
     點照片打開；再點一下放大到那個位置，放大後可以拖著看，沒放大時左右滑換張 */
  const lb = $('#lb');
  if (lb) {
    const pic = lb.querySelector('.lb-pic'), im = pic.querySelector('img'), zb = lb.querySelector('.lb-zoom'), Z = 2.6;
    let id = null, k = 0, on = false, x = 0, y = 0, drag = null;
    const draw = () => {
      const w = pic.clientWidth, h = pic.clientHeight;
      x = Math.max(w * (1 - Z), Math.min(0, x)); y = Math.max(h * (1 - Z), Math.min(0, y)); // 不讓照片露出邊界
      im.style.transform = on ? `translate(${x}px, ${y}px) scale(${Z})` : '';
    };
    const zoom = (v, px = .5, py = .5) => {
      on = v; x = pic.clientWidth * (.5 - px * Z); y = pic.clientHeight * (.5 - py * Z);
      lb.classList.toggle('is-zoom', on); zb.setAttribute('aria-pressed', on); zb.textContent = on ? '看整張' : '再放大'; draw();
    };
    const show = n => {
      const p = byId(id), len = p.views.length, v = p.views[k = (n + len) % len], big = v.src.replace('.webp', '_l.jpg');
      zoom(false); setView(id, k);
      im.src = v.src; im.alt = `${p.name}・${v.label}`;   // 先放小圖，大圖載好再換，不會空一塊
      const pre = new Image(); pre.onload = () => { if (byId(id).views[k] === v) im.src = big; }; pre.src = big;
      lb.querySelector('.lb-t').textContent = v.label; lb.querySelector('.lb-n').textContent = `${k + 1} / ${len}`;
      lb.querySelector('.lb-d').textContent = v.note || '';
      lb.querySelectorAll('[data-lbk]').forEach((b, i) => { b.setAttribute('aria-pressed', i === k); if (i === k) b.scrollIntoView({ block: 'nearest', inline: 'center' }); });
    };
    $('#grid').addEventListener('click', e => {
      const b = e.target.closest('[data-lb]'); if (!b) return;
      id = b.dataset.lb; const p = byId(id);
      lb.querySelector('.lb-s').innerHTML = p.views.map((v, i) => `<button type="button" data-lbk="${i}" aria-label="${esc(v.label)}"><img src="${v.src.replace('.webp', '_t.webp')}" alt=""></button>`).join('');
      lb.showModal(); show(view[id] || 0); layerSync();
    });
    lb.addEventListener('close', () => layerSync());
    lb.addEventListener('click', e => {
      if (e.target === lb || e.target.closest('.lb-x')) return lb.close();
      if (e.target.closest('.lb-more')) { lb.close(); return productDetail(id); }
      if (e.target.closest('.lb-zoom')) return zoom(!on);
      const s = e.target.closest('[data-step]'), t = e.target.closest('[data-lbk]');
      if (s) show(k + +s.dataset.step); else if (t) show(+t.dataset.lbk);
    });
    lb.addEventListener('keydown', e => {
      const m = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (!m) return;
      if (on) { e.preventDefault(); x += m[0] * 80; y += m[1] * 80; draw(); }
      else if (m[0]) { e.preventDefault(); show(k - m[0]); }
    });
    pic.addEventListener('pointerdown', e => {
      if (e.button || !e.isPrimary) return;
      drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, x, y, moved: false }; pic.setPointerCapture(e.pointerId);
    });
    pic.addEventListener('pointermove', e => {
      if (!drag || drag.id !== e.pointerId) return;
      const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
      if (Math.hypot(dx, dy) > 6) drag.moved = true;
      if (on && drag.moved) { lb.classList.add('is-drag'); x = drag.x + dx; y = drag.y + dy; draw(); }
    });
    pic.addEventListener('pointerup', e => {
      const d = drag; drag = null; lb.classList.remove('is-drag'); if (!d) return;
      const dx = e.clientX - d.sx, dy = e.clientY - d.sy;
      if (d.moved) { if (!on && Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) show(k + (dx < 0 ? 1 : -1)); return; }
      const r = pic.getBoundingClientRect(); zoom(!on, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
    });
    pic.addEventListener('pointercancel', () => { drag = null; lb.classList.remove('is-drag'); });
    addEventListener('resize', () => { if (on) draw(); });
  }
  // 取貨方式標籤：只有一種方式時明講「只宅配」「限市集自取」
  const howOf = p => p.ship && p.pickup ? ['可宅配', '可自取'] : [p.ship ? '只宅配' : '限市集自取'];
  function renderShop() {
    $('#chips').innerHTML = D.cats.map(c => `<button class="chip" role="tab" aria-selected="${c.id === cat}" data-cat="${c.id}">${c.name}</button>`).join('');
    const list = D.products.filter(p => cat === 'all' || p.cat === cat);
    $('#grid').classList.toggle('few', list.length < 3);   // 只有一兩個商品時改成橫式大卡，不留一大片空白
    $('#grid').innerHTML = list.map((p, i) => {
      const o = optOf(p, sel[p.id]), it = item(keyOf(p, o));
      const opts = p.opts ? `<div class="opts" role="radiogroup" aria-label="${esc(p.name)} 規格">${p.opts.map(x => `
          <button type="button" role="radio" aria-checked="${x === o}" data-opt="${p.id}:${x.id}">${esc(x.label)}${x.save ? `<em>${esc(x.save)}</em>` : ''}</button>`).join('')}</div>` : '';
      return `
      <article class="card c${i % 4}${p.views ? ' wide' : ''}" id="card-${p.id}">
        <button type="button" class="card-img" ${p.views ? `data-lb="${p.id}" aria-haspopup="dialog" aria-label="放大看「${esc(p.name)}」的照片"` : `data-pd="${p.id}" aria-label="看「${esc(p.name)}」的詳細介紹"`}>${visual(p.views ? { ...p, img: p.views[view[p.id] || 0].src } : p)}${p.tag ? `<span class="tag">${esc(p.tag)}</span>` : ''}${p.views ? `<span class="view-l" aria-hidden="true">${esc(p.views[view[p.id] || 0].label)}</span>` : ''}${p.views ? '<span class="view-z" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="10" cy="10" r="6.5"/><path d="M15 15l6 6M10 7v6M7 10h6"/></svg></span>' : '<span class="card-more" aria-hidden="true">看介紹</span>'}</button>
        ${p.views ? `<div class="views" role="group" aria-label="看${esc(p.name)}的不同樣貌">${p.views.map((v, k) => `<button type="button" data-view="${p.id}:${k}" aria-pressed="${k === (view[p.id] || 0)}" aria-label="${esc(v.label)}" title="${esc(v.label)}"><img src="${v.src.replace('.webp', '_t.webp')}" alt="" loading="lazy"></button>`).join('')}</div>` : ''}
        <div class="card-b">
          <p class="card-k">${p.store ? `<span>${esc(p.store)}・</span><span>示意店家</span>` : esc(D.cats.find(c => c.id === p.cat).name)}</p>
          <h3><button type="button" class="card-name" data-pd="${p.id}">${esc(p.name)}</button></h3>
          ${opts}
          <p class="sub">${esc(it.sub)}</p>
          ${list.length < 3 || i === list.length - 2 ? `<p class="desc">${esc(p.desc)}</p>` : ''}
          <div class="meta">${howOf(p).map(t => `<span${t.startsWith('可') ? '' : ' class="only"'}>${t}</span>`).join('')}</div>
          <div class="card-f"><span class="p">${money(it.price)}</span><button class="btn sm" data-add="${it.key}">加入購物車</button></div>
        </div>
      </article>`;
    }).join('');
  }
  // 商品詳細：點圖片或名稱，用同一個對話框（和結帳共用）
  function productDetail(id) {
    if (id === 'P01') return boxDetail(); // 瓜盒有專屬的完整介紹
    const p = D.products.find(x => x.id === id); if (!p) return;
    const o = optOf(p, sel[p.id]), it = item(keyOf(p, o));
    const how = [...howOf(p), ...(p.shipIncl ? ['含運費'] : [])];
    openModal(`
      <div class="pd">
        <div class="pd-img">${visual(p)}${p.tag ? `<span class="tag">${esc(p.tag)}</span>` : ''}</div>
        <div class="pd-b">
          <p class="card-k">${p.store ? `<span>${esc(p.store)}・</span><span>示意店家</span>` : esc(D.cats.find(c => c.id === p.cat).name)}</p>
          <h3 class="pd-h" id="modalT">${esc(p.name)}</h3>
          <p class="pd-sub">${esc(it.sub)}</p>
          ${p.opts ? `<div class="opts" role="radiogroup" aria-label="${esc(p.name)} 規格">${p.opts.map(x => `
            <button type="button" role="radio" aria-checked="${x === o}" data-dopt="${p.id}:${x.id}">${esc(x.label)}${x.save ? `<em>${esc(x.save)}</em>` : ''}</button>`).join('')}</div>` : ''}
          <p class="pd-d">${esc(p.desc)}</p>
          ${p.secret ? `<div class="pd-secret"><span class="pd-shadow" aria-hidden="true"><img src="assets/xiaogualong_sticker.webp" alt=""><b>?</b></span><p><i>隱藏款・限量</i><b>${esc(p.secret[0])}</b><span>${esc(p.secret[1])}</span></p></div>` : ''}
          <ul class="pd-how">${how.map(h => `<li>${h}</li>`).join('')}</ul>
          <div class="pd-f"><span class="pd-p">${money(it.price)}</span><button class="btn" data-add="${it.key}">加入購物車</button></div>
        </div>
      </div>`);
  }
  // 瓜盒完整介紹：3D 展示、三個用途、可放大的照片
  function boxDetail() {
    openModal($('#boxTpl').innerHTML);
    boxFoot(); box3d(); boxMat();
  }
  function boxFoot() {
    const p = D.products.find(x => x.id === 'P01'), o = optOf(p, sel.P01), it = item(keyOf(p, o));
    $('#boxFoot').innerHTML = `
      <span class="bd-sub">${esc(it.sub)}</span>
      <span class="pd-p">${money(it.price)}</span><button class="btn" data-add="${it.key}">加入購物車</button>`;
  }
  // 載好前先顯示拆解圖和載入畫面；3D 真的畫好（box3d:ready）才換上去
  function box3d() {
    const view = $('#boxView'), frame = document.createElement('iframe');
    frame.title = '3D 瓜盒：可以拖曳旋轉，切換完整外觀、分層爆炸圖、拆開後功能、變喇叭動畫';
    frame.className = 'box-3d';
    const done = ok => {
      clearTimeout(slow); removeEventListener('message', hear);
      if (!view.isConnected) return;
      view.classList.add(ok ? 'is-3d' : 'no-3d');
      if (!ok) { frame.remove(); view.querySelector('.box-load b').textContent = '3D 沒有載入成功，先看圖片'; }
    };
    const hear = e => { if (e.source === frame.contentWindow && /^box3d:/.test(e.data)) done(e.data === 'box3d:ready'); };
    const slow = setTimeout(() => done(false), 40000);
    addEventListener('message', hear);
    frame.addEventListener('load', () => {
      try { frame.contentWindow.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); }); } catch (e) {}
    });
    // 先讓彈窗和載入動畫出現，再開始載 3D
    requestAnimationFrame(() => setTimeout(() => {
      if (!view.isConnected) return done(false);
      frame.src = 'box3d.html?embed&mode=steps&v=20261227a'; view.appendChild(frame);
    }, 60));
  }
  // 照片：點哪裡放大哪裡，放大後拖曳看細節，再點一下還原
  function boxMat() {
    $('#boxDesc').textContent = D.products.find(x => x.id === 'P01').desc;
    const mat = $('#boxMat'), pic = mat.querySelector('.mat-pic'), zoom = mat.querySelector('.mat-zoom'), btn = mat.querySelector('.mat-back');
    const Z = 2.8;
    let on = false, x = 0, y = 0, drag = null;
    const draw = () => {
      const w = pic.clientWidth, h = pic.clientHeight;
      x = Math.max(w * (1 - Z), Math.min(0, x)); y = Math.max(h * (1 - Z), Math.min(0, y)); // 不讓照片露出邊界
      zoom.style.transform = on ? `translate(${x}px, ${y}px) scale(${Z})` : '';
    };
    // px、py：要放大到正中央的位置（0–1）
    const set = (v, px = .5, py = .5) => {
      on = v; x = pic.clientWidth * (.5 - px * Z); y = pic.clientHeight * (.5 - py * Z);
      mat.classList.toggle('is-zoom', on); btn.setAttribute('aria-pressed', on); btn.textContent = on ? '看整張' : '放大看細節';
      draw();
    };
    pic.addEventListener('pointerdown', e => {
      if (e.button || e.target === btn) return;
      drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, x, y, moved: false };
      if (on) pic.setPointerCapture(e.pointerId);
    });
    pic.addEventListener('pointermove', e => {
      if (!drag || drag.id !== e.pointerId) return;
      const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
      if (Math.hypot(dx, dy) > 6) drag.moved = true;
      if (on && drag.moved) { mat.classList.add('is-drag'); x = drag.x + dx; y = drag.y + dy; draw(); }
    });
    pic.addEventListener('pointerup', e => {
      const d = drag; drag = null; mat.classList.remove('is-drag');
      if (!d || d.moved) return;
      const r = pic.getBoundingClientRect();
      set(!on, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
    });
    pic.addEventListener('pointercancel', () => { drag = null; mat.classList.remove('is-drag'); });
    btn.addEventListener('click', () => set(!on, .4, .45));
    btn.addEventListener('keydown', e => { // 鍵盤：放大後用方向鍵移動
      const k = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
      if (!on || !k) return;
      e.preventDefault(); x += k[0] * 80; y += k[1] * 80; draw();
    });
  }
  document.addEventListener('click', e => { if (e.target.closest('[data-boxmore]')) boxDetail(); });
  $('#grid').addEventListener('click', e => { const b = e.target.closest('[data-pd]'); if (b) productDetail(b.dataset.pd); });
  $('#modalBody').addEventListener('click', e => {
    const b = e.target.closest('[data-dopt]'); if (!b) return;
    const [id, oid] = b.dataset.dopt.split(':');
    sel[id] = oid; renderShop();
    if (id === 'P01') boxFoot(); else productDetail(id);
    $(`[data-dopt="${id}:${oid}"]`).focus();
  });
  $('#chips').addEventListener('click', e => { const b = e.target.closest('[data-cat]'); if (b) { cat = b.dataset.cat; renderShop(); } });
  $('#grid').addEventListener('click', e => {
    const b = e.target.closest('[data-opt]'); if (!b) return;
    const [id, oid] = b.dataset.opt.split(':');
    sel[id] = oid; renderShop();
    $(`[data-opt="${id}:${oid}"]`).focus();
  });
  // 規格用左右鍵切換（radiogroup 的鍵盤習慣）
  $('#grid').addEventListener('keydown', e => {
    const b = e.target.closest('[data-opt]'); if (!b || !/Arrow(Left|Right)/.test(e.key)) return;
    const sib = e.key === 'ArrowRight' ? b.nextElementSibling : b.previousElementSibling;
    if (sib) { e.preventDefault(); sib.click(); }
  });
  renderShop();

  /* ---------- 購物車 ---------- */
  const getCart = () => { try { return JSON.parse(localStorage.getItem(CKEY)) || {}; } catch (e) { return {}; } };
  // 瓜盒以前有規格（P01:1 單盒、P01:3 三入），舊購物車換算成單盒數量
  {
    const c = getCart(), old = Object.keys(c).filter(k => k.includes(':') && !(byId(k.split(':')[0]) || {}).opts);
    old.forEach(k => { const [id, n] = k.split(':'); c[id] = (c[id] || 0) + c[k] * (+n || 1); delete c[k]; });
    if (old.length) localStorage.setItem(CKEY, JSON.stringify(c));
  }
  const setCart = c => { localStorage.setItem(CKEY, JSON.stringify(c)); renderCart(); };
  const lines = () => Object.entries(getCart()).map(([k, q]) => ({ p: item(k), q })).filter(l => l.p && l.q > 0);
  // 購物車同時有「只宅配」和「限自取」時分兩組結帳；兩種都可以的商品先放自取（免運），via 記住使用者改過的
  const via = {};
  const isMixed = ls => ls.some(l => !l.p.pickup) && ls.some(l => !l.p.ship);
  const wayOf = p => !p.pickup ? 'ship' : !p.ship ? 'pickup' : via[p.key] || 'pickup';
  const groupLines = g => lines().filter(l => wayOf(l.p) === g);
  function totals(method, ls = lines()) {
    const sub = ls.reduce((s, l) => s + l.p.price * l.q, 0);
    const needFee = method === 'ship' && ls.some(l => !l.p.shipIncl);
    const ship = needFee && sub < D.shipping.freeOver ? D.shipping.fee : 0;
    return { ls, sub, ship, total: sub + ship, n: ls.reduce((s, l) => s + l.q, 0) };
  }
  function add(key) {
    const it = item(key); if (!it) return;
    const c = getCart(); c[it.key] = (c[it.key] || 0) + 1; setCart(c);
    toast(isMixed(lines()) ? `已加入：${it.name}（宅配和自取分開結帳）` : `已加入：${it.name}`);
    const b = $('#cartBtn'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); document.documentElement.classList.remove('nav-min');
  }
  function renderCart() {
    const t = totals('ship');
    $('#cartN').textContent = t.n;
    const mixed = isMixed(t.ls);
    const row = ({ p, q }) => `
      <div class="line"><div class="th">${visual(p)}</div>
        <div><b>${esc(p.name)}</b><small>${money(p.price)}${p.ship ? '' : '・限自取'}${p.pickup ? '' : '・只宅配'}</small>${mixed && p.ship && p.pickup ? `<button type="button" class="mv" data-via="${p.key}">${wayOf(p) === 'ship' ? '改市集自取' : '改宅配'}</button>` : ''}</div>
        <div class="qty"><button data-q="${p.key}" data-d="-1" aria-label="減少 ${esc(p.name)}">−</button><span>${q}</span><button data-q="${p.key}" data-d="1" aria-label="增加 ${esc(p.name)}">＋</button></div></div>`;
    // 宅配組離免運還差多少
    const more = t => t.ship && t.ls.every(l => l.p.ship) ? `<p class="fs"><i style="--p:${Math.round(t.sub / D.shipping.freeOver * 100)}%"></i>再買 <b>${money(D.shipping.freeOver - t.sub)}</b> 就免運</p>` : '';
    const group = (g, name) => {
      const s = totals(g, groupLines(g));
      return `<section class="cg ${g}" aria-label="${name}">
        <h3 class="cg-h"><span>${name}</span><small>${s.n} 件</small></h3>
        ${s.ls.map(row).join('')}
        ${more(s)}<div class="sum"><span>${s.ship ? `含運費 ${money(s.ship)}` : '免運'}</span><b>${money(s.total)}</b></div>
        <button class="btn full" data-co="${g}">結帳這一組</button></section>`;
    };
    $('#cartBody').innerHTML = !t.ls.length
      ? `<div class="empty"><img src="assets/xiaogualong.webp" alt=""><p>購物車是空的<br>去商店逛逛吧！</p></div>`
      : mixed
        ? `<p class="cg-tip">有些商品只能宅配、有些只能到市集拿，所以幫你分成兩組，分開結帳。</p>${group('ship', '宅配到府')}${group('pickup', '市集自取')}`
        : t.ls.map(row).join('');
    const rule = `<p class="hint">宅配運費 ${money(D.shipping.fee)}，滿 ${money(D.shipping.freeOver)} 免運；西瓜類已含運。市集自取免運。</p>`;
    $('#cartFoot').innerHTML = !t.ls.length ? `<a class="btn full ghost" href="#shop" id="goShop">去逛商店</a>` : mixed ? rule : `
      <div class="sum"><span>小計</span><span>${money(t.sub)}</span></div>
      ${more(t) || rule}
      <button class="btn full" id="checkout">前往結帳</button>`;
  }
  $('#cartBody').addEventListener('click', e => {
    const co = e.target.closest('[data-co]'); if (co) { closeDrawer(); openCheckout(co.dataset.co); return; }
    const mv = e.target.closest('[data-via]');
    if (mv) {
      const k = mv.dataset.via; via[k] = wayOf(item(k)) === 'ship' ? 'pickup' : 'ship'; renderCart();
      const nb = $(`#cartBody [data-via="${k}"]`); if (nb) nb.focus();
      return;
    }
    const b = e.target.closest('[data-q]'); if (!b) return;
    const c = getCart(); c[b.dataset.q] = Math.max(0, (c[b.dataset.q] || 0) + +b.dataset.d);
    if (!c[b.dataset.q]) delete c[b.dataset.q];
    setCart(c);
  });

  /* ---------- 手機「返回」先關視窗 ----------
     打開購物車、彈窗或大圖時多放一筆瀏覽紀錄，按返回只關視窗，不會離開網站 */
  let layerOn = false, layerSkip = false, layerT = 0;
  const layerAny = () => !$('#modal').hidden || $('#drawer').classList.contains('open') || !!($('#lb') && $('#lb').open);
  // 視窗開著時，後面的網頁先鎖住：按 Tab 和螢幕報讀都只會停在視窗裡
  function lockBack() {
    const top = !$('#modal').hidden ? $('#modal') : $('#drawer').classList.contains('open') ? $('#drawer') : null;
    [...document.body.children].forEach(el => { if (!el.matches('script, template, .scrim, .toast, dialog')) el.inert = !!top && el !== top; });
  }
  const isLayer = () => !!(history.state && history.state.mmLayer);
  function layerSync() {           // 等一下再比對：購物車換到結帳這種「關一個、開一個」只算同一層
    clearTimeout(layerT);
    layerT = setTimeout(() => {
      const open = layerAny();
      if (open && !layerOn) {
        layerOn = true;
        if (!isLayer()) { history.scrollRestoration = 'manual'; history.pushState({ mmLayer: 1 }, ''); }
      } else if (!open && layerOn) {
        layerOn = false;
        if (isLayer()) { layerSkip = true; history.back(); } else history.scrollRestoration = 'auto';   // 點了站內連結就已經換了一筆紀錄
      }
    }, 0);
  }
  addEventListener('popstate', () => {
    if (isLayer()) return;
    history.scrollRestoration = 'auto';
    if (layerSkip) { layerSkip = false; return; }
    if (!layerOn) return;
    layerOn = false;
    if ($('#lb') && $('#lb').open) $('#lb').close();
    if (!$('#modal').hidden) closeModal();
    if ($('#drawer').classList.contains('open')) closeDrawer();
  });

  let lastFocus = null;
  function openDrawer() {
    lastFocus = document.activeElement; $('#toast').classList.remove('on');   // 別讓提示蓋住購物車
    $('#scrim').hidden = false; $('#drawer').classList.add('open'); $('#drawer').setAttribute('aria-hidden', 'false');
    lockBack(); document.body.classList.add('lock'); setTimeout(() => $('#cartClose').focus(), 50); layerSync();
  }
  function closeDrawer() {
    $('#scrim').hidden = true; $('#drawer').classList.remove('open'); $('#drawer').setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lock'); lockBack(); if (lastFocus) lastFocus.focus(); layerSync();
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
  let modalFrom = null; // 關閉後把焦點還給原本點的按鈕
  function openModal(html) {
    if ($('#modal').hidden) modalFrom = document.activeElement;
    $('#modalBody').innerHTML = html; $('#modal').hidden = false; document.body.classList.add('lock'); lockBack();
    $('#modal .modal-box').scrollTop = 0; layerSync();
    setTimeout(() => { const f = $('#modalBody input, #modalBody button, #modalBody a'); ($('#modalBody .bd') || !f ? $('#modalClose') : f).focus({ preventScroll: true }); }, 50);
  }
  function closeModal() {
    $('#modal').hidden = true; document.body.classList.remove('lock'); lockBack();
    if ($('#modalBody .bd')) $('#modalBody').innerHTML = ''; // 停掉 3D，不在背景耗電
    if (modalFrom && modalFrom.isConnected) modalFrom.focus({ preventScroll: true });
    layerSync();
  }
  $('#modalClose').addEventListener('click', closeModal);
  $('#modal').addEventListener('click', e => { if (e.target.id === 'modal' || e.target.closest('[data-close]')) closeModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (!$('#modal').hidden) closeModal(); else if ($('#drawer').classList.contains('open')) closeDrawer(); } });

  function summary(method, ls) {
    const t = totals(method, ls);
    return `<div class="mini">${t.ls.map(l => `<div><span>${esc(l.p.name)} × ${l.q}</span><span>${money(l.p.price * l.q)}</span></div>`).join('')}
      <div><span>運費</span><span>${t.ship ? money(t.ship) : '免運'}</span></div>
      <div style="font-weight:900;margin-top:4px"><span>合計</span><span style="color:var(--red3)">${money(t.total)}</span></div></div>`;
  }
  // g：分組結帳時是 'ship' 或 'pickup'，沒分組就結整車
  function openCheckout(g) {
    const ls = g ? groupLines(g) : lines();
    const canShip = ls.every(l => l.p.ship), canPick = ls.every(l => l.p.pickup);
    const method = canShip ? 'ship' : 'pickup';
    openModal(`<h2 id="modalT">填寫訂購資料</h2><p class="hint">展示用流程：按下送出不會真的下單或付款。</p>
      <form class="form" id="form" novalidate>
        <fieldset style="border:0"><legend style="font-weight:700;margin-bottom:6px">取貨方式</legend><div class="radio">
          <label><input type="radio" name="m" value="ship" ${method === 'ship' ? 'checked' : ''} ${canShip ? '' : 'disabled'}><span><b>宅配到府</b><small>${canShip ? '冷藏／常溫宅配' : '有「限自取」商品'}</small></span></label>
          <label><input type="radio" name="m" value="pickup" ${method === 'pickup' ? 'checked' : ''} ${canPick ? '' : 'disabled'}><span><b>市集自取</b><small>${canPick ? '到服務台報訂單編號' : '有「只宅配」商品'}</small></span></label>
        </div></fieldset>
        <label>姓名<input name="name" autocomplete="name" required><span class="err"></span></label>
        <label>手機<input name="tel" type="tel" inputmode="tel" autocomplete="tel" placeholder="09xxxxxxxx" required><span class="err"></span></label>
        <label>Email <small>（選填，寄訂單確認）</small><input name="mail" type="email" autocomplete="email"><span class="err"></span></label>
        <label id="addrBox">收件地址<input name="addr" autocomplete="street-address"><span class="err"></span></label>
        <label>備註 <small>（選填）</small><textarea name="note" placeholder="例：西瓜希望週末到貨"></textarea></label>
        <div id="sum">${summary(method, ls)}</div>
        <button class="btn red full">送出訂單（展示）</button>
      </form>`);
    const form = $('#form');
    const sync = () => { const m = form.m.value; $('#addrBox').hidden = m !== 'ship'; $('#sum').innerHTML = summary(m, ls); };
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
      done(m, form.name.value.trim(), ls);
    });
  }
  function done(m, name, ls) {
    const d = new Date(), no = `MN-${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}-${String(Math.floor(Math.random() * 9000) + 1000)}`;
    const sum = summary(m, ls);
    const c = getCart(); ls.forEach(l => delete c[l.p.key]); setCart(c);
    const rest = lines(), next = rest.length ? wayOf(rest[0].p) : '';
    openModal(`<div class="done"><img src="assets/xiaogualong.webp" alt="">
      <h2 id="modalT">訂購完成！</h2><p>${esc(name)}，謝謝你支持後龍西瓜。</p>
      <code>${no}</code>
      <p class="hint">${m === 'ship' ? '出貨前會再通知到貨日。' : '市集當天到服務台報這組編號領取。'}</p>
      ${sum}
      <p class="warn">這是課程展示用的流程，訂單沒有真的送出，也沒有扣款。</p>
      ${rest.length ? `<button class="btn full" id="coNext" style="margin-top:14px">接著結帳：${next === 'ship' ? '宅配到府' : '市集自取'} ${rest.reduce((s, l) => s + l.q, 0)} 件</button>` : ''}
      <button class="btn full${rest.length ? ' ghost' : ''}" data-close style="margin-top:14px">繼續逛逛</button></div>`);
    if (rest.length) $('#coNext').addEventListener('click', () => openCheckout());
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

  // 跑馬燈：依螢幕寬度重複文字，讓「前半段」永遠比畫面寬，移動 -50% 時才能無縫接回
  {
    const track = document.querySelector('.marquee > div');
    if (track) {
      const unit = '吃瓜・聽瓜・集瓜章　★　後龍西瓜節　★　會唱歌的瓜盒　★　產地直送　★　';
      const fill = () => {
        track.textContent = unit;
        const n = Math.max(1, Math.ceil(innerWidth * 1.2 / track.offsetWidth));
        track.textContent = unit.repeat(n * 2);
        track.style.animationDuration = (28 * n) + 's'; // 速度固定，不因重複次數變快
      };
      fill();
      let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(fill, 200); });
      document.fonts && document.fonts.ready.then(fill);
    }
  }

  // 選單：標示目前看到的區塊；手機版那排會自動捲到目前的按鈕
  {
    const links = [...document.querySelectorAll('.nav-links a')];
    const secs = links.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
    let cur = null;
    const mark = () => {
      const y = scrollY + innerHeight * 0.35;
      let hit = null;
      secs.forEach((s, i) => { if (s.offsetTop <= y) hit = links[i]; });
      if (hit === cur) return;
      cur = hit;
      links.forEach(a => a.classList.toggle('on', a === hit));
    };
    // 等頁面停下來才捲選單那排，兩邊不同時動，捲動時少一件事要畫
    let rowT;
    const row = () => {
      const p = cur && cur.parentElement;
      if (p && p.scrollWidth > p.clientWidth) p.scrollTo({ left: cur.offsetLeft - (p.clientWidth - cur.offsetWidth) / 2, behavior: 'smooth' });
    };
    addEventListener('scroll', () => { requestAnimationFrame(mark); clearTimeout(rowT); rowT = setTimeout(row, 180); }, { passive: true });
    mark(); row();
  }

  // 手機：往下滑收起品牌那排、只留選單；往上滑、回到頂端或加入購物車時再出現
  {
    const root = document.documentElement, phone = matchMedia('(max-width: 860px)'), nav = $('#nav');
    let y0 = scrollY;
    const min = on => root.classList.toggle('nav-min', on && phone.matches);
    addEventListener('scroll', () => {
      const y = Math.max(0, Math.min(scrollY, root.scrollHeight - innerHeight)), d = y - y0;
      if (y < 160) { min(false); y0 = y; return; }
      if (Math.abs(d) < 14) return;
      min(d > 0); y0 = y;
    }, { passive: true });
    // 點站內連結：先決定選單高度，位置才會剛好；頁面還在捲時先停住，不然新的點擊會被忽略
    document.addEventListener('click', e => {
      const l = e.target.closest('a[href^="#"]'), t = l && l.hash.length > 1 && document.querySelector(l.hash);
      if (!t || !phone.matches || l.classList.contains('skip') || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault(); if (location.hash !== l.hash) history.pushState(null, '', l.hash);
      min(t.id !== 'top' && t.getBoundingClientRect().top > 0);
      scrollTo({ top: scrollY, behavior: 'instant' });
      requestAnimationFrame(() => requestAnimationFrame(() => t.scrollIntoView()));
    }, true);
    nav.addEventListener('focusin', e => { if (!e.target.closest('.nav-links') && e.target.matches(':focus-visible')) min(false); });
    phone.addEventListener('change', () => min(false));
  }

  /* ---------- 12 家合作店家 ---------- */
  const stGrid = $('#stGrid');
  if (stGrid && D.stores) {
    const stCls = { 冰品: 'ice', 甜點: 'sweet', 農產: 'farm', 餐酒: 'bar', 小吃: 'eat' };
    let stCat = '全部';
    const parts = a => a.map(x => `<span>${esc(x)}</span>`).join('');   // 每段盡量不拆開，只在段落之間換行
    const renderStores = () => {
      $('#stChips').innerHTML = ['全部', ...D.storeCats].map(c => {
        const n = c === '全部' ? D.stores.length : D.stores.filter(s => s.cat === c).length;
        return `<button class="chip" type="button" aria-pressed="${c === stCat}" data-stcat="${c}">${c}<small>${n}</small></button>`;
      }).join('');
      stGrid.innerHTML = D.stores.filter(s => stCat === '全部' || s.cat === stCat).map(s => `
        <li class="st-card ${stCls[s.cat] || ''}${s.alc ? " alc" : ""}">
          <span class="st-g" aria-hidden="true">${esc(s.glyph)}</span>
          <div>
            <p class="st-cat">${esc(s.cat)}</p>
            <h3>${parts(s.br ? [s.name.slice(0, s.br), s.name.slice(s.br)] : [s.name])}</h3>
            <p class="st-item">${parts(s.item.split(/(?<=[・ ])|(?=（)/))}</p>${s.alc ? `<p class="st-alc"><b>禁止酒駕</b><b><i>飲酒過量，</i><i>有害健康</i></b><span><i>未滿 18 歲</i><i>請選無酒精版</i></span></p>` : ""}
            <p class="st-meta"><span><b>聲音</b>${esc(s.sound)}</span><span><b>營業</b>${esc(s.hours)}</span></p>
          </div>
        </li>`).join('');
    };
    renderStores();
    $('#stChips').addEventListener('click', e => { const b = e.target.closest('[data-stcat]'); if (b) { stCat = b.dataset.stcat; renderStores(); } });
    const stMap = $('#stMap'); if (stMap) stMap.href = D.event.guide + '#/map';
  }
})();

/* 品牌形象影片：點了才載入；播完回到封面 */
(function () {
  const v = document.getElementById('filmV'), p = document.getElementById('filmPlay'); if (!v || !p) return;
  const box = v.parentNode, off = () => { box.classList.remove('on'); v.controls = false; };
  p.addEventListener('click', () => { box.classList.add('on'); v.controls = true; const r = v.play(); if (r) r.catch(off); v.focus({ preventScroll: true }); });
  v.addEventListener('ended', () => { if (document.fullscreenElement === v) document.exitFullscreen(); v.load(); off(); });
  // 掃 QR 直接進來（#film）：不要從最上面慢慢捲，立刻停在影片；上面的版面載好後再對一次。使用者自己動過就不再對
  if (location.hash === '#film') {
    let own = false; ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(k => addEventListener(k, () => { own = true; }, { passive: true, once: true }));
    const jump = () => { if (!own) box.parentNode.scrollIntoView({ behavior: 'instant' }); };
    jump(); addEventListener('load', () => { jump(); setTimeout(jump, 600); setTimeout(jump, 1800); });
  }
})();
