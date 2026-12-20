/* 瓜點聲活｜主視覺上方的三角旗彩帶
 * 依畫面實際寬度畫（不拉伸），繩子掛在遮雨棚紅色半圓的底部，每三個半圓垂一段；
 * 三角旗的上緣貼著繩子，隨繩子的弧度轉，再輕輕擺動。
 */
(function () {
  const svg = document.querySelector('.bunting');
  if (!svg) return;
  const NS = 'http://www.w3.org/2000/svg', INK = '#1E2A1F';
  const COLORS = ['#E0636A', '#6CAD32', '#D5CB62', '#457E9A'];
  const el = (tag, attrs) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); return n; };

  function draw() {
    const W = Math.round(svg.getBoundingClientRect().width), H = Math.round(svg.getBoundingClientRect().height);
    if (!W || !H) return;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.replaceChildren();
    const small = H < 60;
    const span = 264, sag = small ? 14 : 24, top = 2;                 // 遮雨棚半圓 88px 一個，紅色中心在 22 + 88k
    const fw = small ? 22 : 32, fh = small ? 24 : 34, gap = small ? 40 : 54;
    const rope = el('g', { fill: 'none', stroke: INK, 'stroke-width': 3, 'stroke-linecap': 'round' });
    const flags = el('g', { stroke: INK, 'stroke-width': 2.6, 'stroke-linejoin': 'round' });
    let c = 0;
    for (let x0 = 22 - span; x0 < W; x0 += span) {
      const x1 = x0 + span, cx = (x0 + x1) / 2, cy = top + sag * 2;   // 二次貝茲：中間最低點＝top + sag
      rope.append(el('path', { d: `M${x0} ${top} Q${cx} ${cy} ${x1} ${top}` }));
      const n = Math.floor((span - 24) / gap), step = 1 / (n + 1);
      for (let i = 1; i <= n; i++) {
        const t = i * step, u = 1 - t;
        const px = u * u * x0 + 2 * u * t * cx + t * t * x1, py = u * u * top + 2 * u * t * cy + t * t * top;
        if (px < -fw || px > W + fw) { c++; continue; }
        const dx = 2 * u * (cx - x0) + 2 * t * (x1 - cx), dy = 2 * u * (cy - top) + 2 * t * (top - cy);
        const ang = Math.atan2(dy, dx) * 180 / Math.PI;
        const g = el('g', { transform: `translate(${px.toFixed(1)} ${py.toFixed(1)}) rotate(${ang.toFixed(1)})` });
        const f = el('path', { d: `M${-fw / 2} 0 H${fw / 2} L0 ${fh} Z`, fill: COLORS[c++ % COLORS.length], class: 'flag' });
        f.style.animationDelay = `${(-(px % 700) / 700 * 3).toFixed(2)}s`;
        g.append(f); flags.append(g);
      }
    }
    svg.append(rope, flags);
  }
  draw();
  new ResizeObserver(draw).observe(svg);
})();
