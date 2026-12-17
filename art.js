/* ============================================================
   art.js — 生成式线稿插画（Canvas 2D）
   暴露 window.ART = { cover, growth, map, trends, results, tides, dawn }
   每个函数签名 (ctx, w, h, t, pal, opts)
     w,h : CSS 像素尺寸（ctx 已按 DPR 缩放）
     t   : 场景激活后的秒数
     pal : { bg, fg, accent } 十六进制颜色
   ============================================================ */
(function () {
  'use strict';

  var SANS = '"PingFang SC","Hiragino Sans GB","Noto Sans CJK SC","Microsoft YaHei",sans-serif';
  var MONO = '"SF Mono","JetBrains Mono","Cascadia Mono",Consolas,Menlo,monospace';

  var _rgbs = {};
  function rgba(hex, a) {
    var v = _rgbs[hex];
    if (!v) {
      var h = String(hex).trim().replace('#', '');
      if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
      v = [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
      _rgbs[hex] = v;
    }
    return 'rgba(' + v[0] + ',' + v[1] + ',' + v[2] + ',' + a + ')';
  }
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(x) { x = clamp(x, 0, 1); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function rnd(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function font(px, weight, fam) { return (weight || 500) + ' ' + px + 'px ' + (fam || SANS); }

  function text(ctx, s, x, y, o) {
    o = o || {};
    ctx.font = font(o.size || 12, o.weight || 500, o.fam || SANS);
    ctx.textAlign = o.align || 'left';
    ctx.textBaseline = o.base || 'middle';
    if (o.halo) {
      ctx.lineJoin = 'round';
      ctx.lineWidth = o.haloW || 3.4;
      ctx.strokeStyle = rgba(o.halo, o.haloA == null ? 0.86 : o.haloA);
      ctx.strokeText(s, x, y);
    }
    ctx.fillStyle = o.color || '#000';
    ctx.fillText(s, x, y);
  }
  // 折线等距取点：u∈[0,1] 沿折线走完全程，返回 [x, y, 切线角]
  function routePoint(pts, u) {
    var seg = [], total = 0, i, dx, dy, L;
    for (i = 1; i < pts.length; i++) { dx = pts[i][0] - pts[i - 1][0]; dy = pts[i][1] - pts[i - 1][1]; L = Math.sqrt(dx * dx + dy * dy); seg.push(L); total += L; }
    var d = ((u % 1) + 1) % 1 * total;
    for (i = 0; i < seg.length; i++) {
      if (d <= seg[i] || i === seg.length - 1) {
        var k = seg[i] ? clamp(d / seg[i], 0, 1) : 0;
        return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k), Math.atan2(pts[i + 1][1] - pts[i][1], pts[i + 1][0] - pts[i][0])];
      }
      d -= seg[i];
    }
    return [pts[0][0], pts[0][1], 0];
  }
  function poly(ctx, pts) {
    ctx.beginPath();
    for (var i = 0; i < pts.length; i++) { if (i) ctx.lineTo(pts[i][0], pts[i][1]); else ctx.moveTo(pts[i][0], pts[i][1]); }
    ctx.closePath();
  }
  function line(ctx, pts) {
    ctx.beginPath();
    for (var i = 0; i < pts.length; i++) { if (i) ctx.lineTo(pts[i][0], pts[i][1]); else ctx.moveTo(pts[i][0], pts[i][1]); }
  }
  function pulse(ctx, x, y, t, color, maxR) {
    for (var i = 0; i < 2; i++) {
      var ph = (t * 0.5 + i * 0.5) % 1;
      ctx.beginPath();
      ctx.arc(x, y, 3 + ph * maxR, 0, Math.PI * 2);
      ctx.strokeStyle = rgba(color, (1 - ph) * 0.6);
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(x, y, 3.2, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }

  /* ==========================================================
     COVER — 日出 · 陆家嘴天际线 · 海面
     ========================================================== */
  function sphere(ctx, x, y, r, col, bg) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill();
    ctx.beginPath(); ctx.arc(x, y, r * 0.62, 0, Math.PI * 2); ctx.strokeStyle = rgba(bg, 0.28); ctx.lineWidth = 1.2; ctx.stroke();
  }
  function tPearl(ctx, x, base, s, fg, bg) {
    var col = rgba(fg, 0.94);
    ctx.fillStyle = col;
    ctx.fillRect(x - s * 0.03, base - s * 0.9, s * 0.06, s * 0.9);
    ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineWidth = Math.max(2, s * 0.03);
    ctx.beginPath();
    ctx.moveTo(x - s * 0.15, base); ctx.lineTo(x - s * 0.028, base - s * 0.2);
    ctx.moveTo(x + s * 0.15, base); ctx.lineTo(x + s * 0.028, base - s * 0.2);
    ctx.moveTo(x, base); ctx.lineTo(x, base - s * 0.2);
    ctx.stroke();
    sphere(ctx, x, base - s * 0.33, s * 0.105, col, bg);
    sphere(ctx, x, base - s * 0.66, s * 0.072, col, bg);
    sphere(ctx, x, base - s * 0.86, s * 0.036, col, bg);
    ctx.lineWidth = Math.max(1.5, s * 0.014);
    ctx.beginPath(); ctx.moveTo(x, base - s * 0.88); ctx.lineTo(x, base - s); ctx.stroke();
  }
  function tJinmao(ctx, x, base, s, fg) {
    var col = rgba(fg, 0.94);
    var tiers = [[0.30, 0.30], [0.245, 0.16], [0.19, 0.13], [0.14, 0.11], [0.095, 0.09], [0.055, 0.07]];
    var y = base;
    ctx.fillStyle = col;
    for (var i = 0; i < tiers.length; i++) {
      var hw = tiers[i][0] * s * 0.42, hh = tiers[i][1] * s;
      ctx.fillRect(x - hw, y - hh, 2 * hw, hh + 1);
      y -= hh;
    }
    ctx.fillRect(x - s * 0.008, y - s * 0.14, s * 0.016, s * 0.15);
  }
  function tSwfc(ctx, x, base, s, fg) {
    var top = base - s * 0.955;
    ctx.beginPath();
    ctx.moveTo(x - 0.135 * s, base); ctx.lineTo(x - 0.082 * s, top); ctx.lineTo(x - 0.03 * s, top);
    ctx.lineTo(x - 0.015 * s, top + 0.06 * s); ctx.lineTo(x + 0.015 * s, top + 0.06 * s); ctx.lineTo(x + 0.03 * s, top);
    ctx.lineTo(x + 0.082 * s, top); ctx.lineTo(x + 0.135 * s, base); ctx.closePath();
    ctx.fillStyle = rgba(fg, 0.94); ctx.fill();
  }
  function tShanghai(ctx, x, base, s, fg, bg) {
    var top = base - s * 0.985, col = rgba(fg, 0.94);
    ctx.beginPath();
    ctx.moveTo(x - 0.14 * s, base);
    ctx.quadraticCurveTo(x - 0.10 * s, base - 0.52 * s, x - 0.03 * s, top);
    ctx.lineTo(x + 0.03 * s, top);
    ctx.quadraticCurveTo(x + 0.085 * s, base - 0.55 * s, x + 0.145 * s, base);
    ctx.closePath();
    ctx.fillStyle = col; ctx.fill();
    ctx.strokeStyle = rgba(bg, 0.2); ctx.lineWidth = 1.1;
    for (var k = 1; k < 4; k++) {
      var u = k / 4, yy = base - 0.98 * s * u;
      var half = 0.14 * s * (1 - u * 0.80);
      ctx.beginPath(); ctx.moveTo(x - half + 2, yy); ctx.quadraticCurveTo(x, yy + 9 * u, x + half - 2, yy); ctx.stroke();
    }
  }
  function skyline(ctx, cx, hy, H, fg, bg, t) {
    var i, b, x, w, ht;
    // 远处楼群
    for (i = 0; i < 9; i++) {
      var dx = -2.62 + i * 0.135 + rnd(i) * 0.05;
      b = { dx: dx, w: 0.10 + rnd(i + 20) * 0.065, h: 0.2 + rnd(i + 40) * 0.34 };
      x = cx + b.dx * H; w = b.w * H; ht = b.h * H;
      ctx.fillStyle = rgba(fg, 0.8); ctx.fillRect(x - w / 2, hy - ht, w, ht);
      ctx.fillStyle = rgba(bg, 0.16);
      for (var r = 0; r < ht / 10; r++) { if (rnd(r + i * 7) < 0.4) continue; ctx.fillRect(x - w / 2 + 2.5, hy - ht + r * 10 + 4, w - 5, 1.2); }
    }
    for (i = 0; i < 11; i++) {
      var dx2 = 1.12 + i * 0.16 + rnd(i + 60) * 0.06;
      b = { dx: dx2, w: 0.09 + rnd(i + 80) * 0.07, h: 0.18 + rnd(i + 100) * 0.36 };
      x = cx + b.dx * H; w = b.w * H; ht = b.h * H;
      ctx.fillStyle = rgba(fg, 0.8); ctx.fillRect(x - w / 2, hy - ht, w, ht);
      ctx.fillStyle = rgba(bg, 0.16);
      for (var r2 = 0; r2 < ht / 10; r2++) { if (rnd(r2 + i * 5 + 40) < 0.4) continue; ctx.fillRect(x - w / 2 + 2.5, hy - ht + r2 * 10 + 4, w - 5, 1.2); }
    }
    // 天际线主楼（由左至右：东方明珠、金茂、环球金融中心、上海中心）
    tPearl(ctx, cx - 0.52 * H, hy, H * 0.86, fg, bg);
    tJinmao(ctx, cx + 0.06 * H, hy, H * 0.86, fg);
    tSwfc(ctx, cx + 0.40 * H, hy, H * 0.86, fg);
    tShanghai(ctx, cx + 0.76 * H, hy, H * 0.86, fg, bg);
  }
  function water(ctx, w, h, hy, t, fg, accent, cx, R, ratio) {
    var i, x, y;
    ctx.lineCap = 'round';
    // 水波
    var rows = 9;
    for (i = 0; i < rows; i++) {
      y = hy + 10 + i * ((h - hy) * 0.094);
      ctx.strokeStyle = rgba(fg, Math.max(0.06, 0.3 - i * 0.026));
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      var step = 30, off = (i * 13) % step;
      for (x = -off; x < w; x += step) {
        var len = 7 + 13 * Math.abs(Math.sin(x * 0.013 + t * 0.6 + i * 1.3));
        var wob = Math.sin(x * 0.02 + t * 0.8 + i) * 2;
        ctx.moveTo(x, y + wob); ctx.lineTo(x + len, y + wob);
      }
      ctx.stroke();
    }
    // 日光倒影
    for (i = 0; i < 11; i++) {
      y = hy + 7 + i * ((h - hy) * 0.068);
      var ww = R * (0.86 + 0.2 * Math.sin(i * 1.9)) * (1 - i / 14) * (0.82 + 0.18 * Math.sin(t * 1.2 + i * 0.9));
      var dxo = Math.sin(t * 0.8 + i * 1.4) * R * 0.05;
      ctx.strokeStyle = rgba(accent, Math.max(0.08, 0.82 - i * 0.07));
      ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.moveTo(cx - ww / 2 + dxo, y); ctx.lineTo(cx + ww / 2 + dxo, y); ctx.stroke();
    }
    // 小船
    if (ratio) {
      var sx = w * 0.925, sy = hy + (h - hy) * 0.50, L = Math.min(w, h) * 0.045;
      var bob = Math.sin(t * 1.4) * 1.6;
      ctx.save(); ctx.translate(sx, sy + bob);
      ctx.fillStyle = rgba(fg, 0.9);
      ctx.beginPath(); ctx.moveTo(-L * 0.6, 0); ctx.lineTo(L * 0.6, 0); ctx.lineTo(L * 0.46, L * 0.15); ctx.lineTo(-L * 0.48, L * 0.15); ctx.closePath(); ctx.fill();
      ctx.fillRect(-L * 0.22, -L * 0.16, L * 0.26, L * 0.16);
      ctx.fillRect(-L * 0.12, -L * 0.32, L * 0.05, L * 0.18);
      ctx.fillStyle = rgba(accent, 0.9);
      ctx.fillRect(L * 0.08, -L * 0.12, L * 0.14, L * 0.08);
      ctx.fillRect(L * 0.24, -L * 0.12, L * 0.12, L * 0.08);
      ctx.fillRect(L * 0.16, -L * 0.21, L * 0.14, L * 0.08);
      // 烟
      ctx.strokeStyle = rgba(fg, 0.35); ctx.lineWidth = 1.4;
      for (var k = 0; k < 3; k++) {
        var ph = (t * 0.25 + k * 0.33) % 1;
        ctx.beginPath(); ctx.arc(-L * 0.09 - ph * L * 0.28, -L * 0.36 - ph * L * 0.42, 2.5 + ph * 6, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
    }
  }
  function cover(ctx, w, h, t, pal) {
    var bg = pal.bg, fg = pal.fg, accent = pal.accent;
    var portrait = w / h < 1.05;
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    var hy = portrait ? h * 0.66 : h * 0.60;
    var R = Math.min(w, h) * (portrait ? 0.255 : 0.262);
    var cx = portrait ? w * 0.70 : w * 0.76;
    var cy = hy - R * 0.48 - ease(clamp(t / 5, 0, 1)) * R * 0.03 + Math.sin(t * 0.45) * R * 0.012;
    var i;
    // 光环
    for (i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.arc(cx, cy, R * (1.26 + i * 0.2) + Math.sin(t * 0.6 + i) * 3, 0, Math.PI * 2);
      ctx.strokeStyle = rgba(accent, 0.24 - i * 0.065); ctx.lineWidth = 1; ctx.stroke();
    }
    // 太阳
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = rgba(accent, 0.95); ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R);
    ctx.fillStyle = bg;
    for (i = 0; i < 9; i++) {
      var k = i / 9, y = cy + R * (-0.06 + k * 1.15) + Math.sin(t * 0.8 + i * 0.9) * 1.2, th = R * 0.024 + k * k * R * 0.15;
      ctx.fillRect(cx - R, y, 2 * R, th);
    }
    ctx.restore();
    // 地平线
    ctx.strokeStyle = rgba(fg, 0.5); ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(0, hy + 0.5); ctx.lineTo(w, hy + 0.5); ctx.stroke();
    // 天际线
    var H = portrait ? Math.min(h * 0.30, w * 0.56) : Math.min(h * 0.40, w * 0.27);
    skyline(ctx, cx, hy, H, fg, bg, t);
    // 海面
    water(ctx, w, h, hy, t, fg, accent, cx, R, true);
    // 飞鸟
    ctx.strokeStyle = rgba(fg, 0.75); ctx.lineWidth = 1.8; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    var bx0 = w * 0.5, bw = w * 0.5, span = (portrait ? R * 2.0 : R * 2.6);
    var bx1 = portrait ? cx : cx - R;
    for (i = 0; i < 5; i++) {
      var ph = ((t * 0.022 + i * 0.21) % 1);
      var bx = bx1 - R * 1.05 + ph * span * (portrait ? 1.0 : 1.35);
      var by = hy - R * (0.58 + 0.1 * i) - Math.sin(ph * Math.PI) * R * 0.22 + Math.sin(t * 1.3 + i * 2.1) * 6;
      var flap = Math.sin(t * 5.2 + i * 1.7) * 4.2, sz = 9 + (i % 3) * 2.4;
      ctx.beginPath();
      ctx.moveTo(bx - sz, by - flap * 0.5);
      ctx.quadraticCurveTo(bx - sz * 0.4, by - sz * 0.55 - flap, bx, by);
      ctx.quadraticCurveTo(bx + sz * 0.4, by - sz * 0.55 - flap, bx + sz, by - flap * 0.5);
      ctx.stroke();
    }
  }

  /* ==========================================================
     GROWTH — 1990→2024 名义增长曲线（示意）
     ========================================================== */
  function growth(ctx, w, h, t, pal) {
    var bg = pal.bg, fg = pal.fg, accent = pal.accent;
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    var portrait = w / h < 1.05;
    var x0 = portrait ? w * 0.08 : w * 0.585, x1 = portrait ? w * 0.92 : w * 0.945;
    var y0 = portrait ? h * 0.805 : h * 0.80, y1 = portrait ? h * 0.58 : h * 0.285;
    var i;
    // 绘图区细点阵底纹
    ctx.fillStyle = rgba(fg, 0.11);
    for (var dy = y1 + 4; dy < y0 - 10; dy += 30) {
      for (var dx = x0 + 18; dx < x1 - 6; dx += 30) ctx.fillRect(dx, dy, 1.4, 1.4);
    }
    // 网格
    ctx.lineWidth = 1;
    for (i = 0; i <= 4; i++) {
      var gy = lerp(y0, y1, i / 4);
      ctx.strokeStyle = rgba(fg, i === 0 ? 0.36 : 0.09);
      ctx.beginPath(); ctx.moveTo(x0, gy); ctx.lineTo(x1, gy); ctx.stroke();
    }
    for (i = 0; i <= 6; i++) {
      var gx = lerp(x0, x1, i / 6);
      ctx.strokeStyle = rgba(fg, 0.05);
      ctx.beginPath(); ctx.moveTo(gx, y0); ctx.lineTo(gx, y1); ctx.stroke();
    }
    var K = Math.log(17752.28 / 60) / 34;
    var X = function (yr) { return x0 + (yr - 1990) / 34 * (x1 - x0); };
    var V = function (yr) { return 60 * Math.exp(K * (yr - 1990)); };
    var Y = function (v) { return y0 - (v - 60) / (17752.28 - 60) * (y0 - y1); };
    var p = ease(clamp((t - 0.35) / 2.7, 0, 1));
    var yrHead = 1990 + 34 * p;
    var N = 140, u, yy;
    // 曲线下方面积渐变
    if (p > 0.001) {
      var grad = ctx.createLinearGradient(0, y1, 0, y0);
      grad.addColorStop(0, rgba(accent, 0.28)); grad.addColorStop(0.55, rgba(accent, 0.10)); grad.addColorStop(1, rgba(accent, 0));
      ctx.beginPath(); ctx.moveTo(X(1990), y0);
      for (i = 0; i <= N * p; i++) { u = i / N; yy = 1990 + u * 34; ctx.lineTo(X(yy), Y(V(yy))); }
      ctx.lineTo(X(yrHead), y0); ctx.closePath(); ctx.fillStyle = grad; ctx.fill();
    }
    // 曲线下竖线
    var stepPx = 7;
    ctx.lineWidth = 1;
    for (var px = x0 + 4; px < X(yrHead) - 2; px += stepPx) {
      var yr = 1990 + (px - x0) / (x1 - x0) * 34;
      ctx.strokeStyle = rgba(accent, 0.20);
      ctx.beginPath(); ctx.moveTo(px, Y(V(yr))); ctx.lineTo(px, y0); ctx.stroke();
    }
    // 上升光粒
    for (i = 0; i < 30; i++) {
      var pmx = x0 + 10 + rnd(i + 41) * (x1 - x0 - 20);
      var psp = 9 + rnd(i + 7) * 20;
      var pcy = (rnd(i + 19) * 520 + t * psp) % 520;
      var pmy = y0 - 12 - pcy;
      if (pmy < y1 + 6) continue;
      var pal2 = (1 - pcy / 520) * 0.55 * p;
      ctx.beginPath(); ctx.arc(pmx + Math.sin(t * 0.6 + i * 1.7) * 7, pmy, 1 + rnd(i + 3) * 1.5, 0, Math.PI * 2);
      ctx.fillStyle = rgba(i % 3 === 0 ? accent : fg, pal2); ctx.fill();
    }
    // 曲线
    ctx.beginPath();
    for (i = 0; i <= N * p; i++) {
      u = i / N; yy = 1990 + u * 34;
      var qx = X(yy), qy = Y(V(yy));
      if (i) ctx.lineTo(qx, qy); else ctx.moveTo(qx, qy);
    }
    ctx.strokeStyle = accent; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke();
    // 游标头
    var hx = X(yrHead), hyy = Y(V(yrHead));
    if (p < 1) {
      ctx.beginPath(); ctx.arc(hx, hyy, 5, 0, Math.PI * 2); ctx.fillStyle = accent; ctx.fill();
      ctx.beginPath(); ctx.arc(hx, hyy, 5 + ((t * 1.2) % 1) * 16, 0, Math.PI * 2); ctx.strokeStyle = rgba(accent, 0.5 * (1 - ((t * 1.2) % 1))); ctx.lineWidth = 1.5; ctx.stroke();
    } else {
      pulse(ctx, X(2024), Y(17752.28), t, accent, 26);
    }
    // 轴标签
    var years = [1990, 2000, 2010, 2019, 2024];
    for (i = 0; i < years.length; i++) {
      var yv = years[i];
      ctx.strokeStyle = rgba(fg, 0.4); ctx.beginPath(); ctx.moveTo(X(yv), y0); ctx.lineTo(X(yv), y0 + 5); ctx.stroke();
      text(ctx, String(yv), X(yv), y0 + 17, { size: portrait ? 10 : 11.5, weight: 500, fam: MONO, color: rgba(fg, 0.62), align: i === years.length - 1 ? 'right' : (i === 0 ? 'left' : 'center') });
    }
    text(ctx, '名义值 · 当年价', x0 + 4, y1 - 22, { size: portrait ? 10 : 11, weight: 600, fam: MONO, color: rgba(fg, 0.52) });
    // 两端数值
    var show2 = clamp((p - 0.92) / 0.08, 0, 1);
    text(ctx, '1990  GDP 约 60 亿元', x0 + 6, Y(60) - 18, { size: portrait ? 11 : 12.5, weight: 600, color: rgba(fg, 0.86), halo: bg });
    if (show2 > 0) {
      text(ctx, '2024  GDP 17752.28 亿元', x1 - 4, Y(17752.28) + 26, { size: portrait ? 11 : 12.5, weight: 700, color: rgba(accent, show2), align: 'right', halo: bg });
    }
    // 里程碑节点（随曲线生长依次点亮）
    var MS = [
      { yr: 2005, txt: '2005 综改试点' },
      { yr: 2013, txt: '2013 自贸试验区' },
      { yr: 2019, txt: '2019 临港新片区' }
    ];
    for (i = 0; i < MS.length; i++) {
      var mr = MS[i];
      var ap = clamp((p - (mr.yr - 1990) / 34) * 46, 0, 1);
      if (ap <= 0) continue;
      var mxp = X(mr.yr), myp = Y(V(mr.yr));
      ctx.beginPath(); ctx.arc(mxp, myp, 5.4 * ap, 0, Math.PI * 2); ctx.fillStyle = bg; ctx.fill();
      ctx.strokeStyle = rgba(accent, ap); ctx.lineWidth = 1.8; ctx.stroke();
      ctx.beginPath(); ctx.arc(mxp, myp, 2.3 * ap, 0, Math.PI * 2); ctx.fillStyle = rgba(accent, ap); ctx.fill();
      if (!portrait) text(ctx, mr.txt, mxp - 9, myp - 18, { size: 11, weight: 600, color: rgba(fg, 0.9 * ap), align: 'right', halo: bg, haloA: 0.9 * ap });
    }
  }

  /* ==========================================================
     MAP — 浦东 · 临港 示意地图（stage 0 方法 / 1-4 四阶段）
     ========================================================== */
  var GEO = {
    coast: [[44, 11], [50, 11.6], [56, 12.5], [62, 15], [67, 19], [70, 23.5], [71.8, 29], [71.8, 34], [70.5, 38.5], [70, 43], [68.5, 48], [66.5, 53], [65, 58]],
    south: [[65, 58], [61, 60.5], [56, 63.5], [51, 66], [45, 69], [39, 72], [34, 74.5], [27, 79.5]],
    river: [[27, 79.5], [29.5, 74], [27.5, 69], [30.5, 64], [28.5, 59], [33, 55], [30.5, 50], [34.5, 46.5], [34, 42], [37.5, 39], [37, 35], [39, 32], [43, 30.5], [47, 30.5], [48.5, 28], [48, 24], [46, 20.5], [43, 18], [42, 14], [44, 11]],
    dazhi: [[32.5, 50], [45, 48.8], [58, 47.6], [70, 46.5]],
    jinhui: [[32.5, 50], [33.8, 56], [34.6, 62], [35.6, 68], [36.4, 72]],
    lingang: [[32.5, 50], [70, 46.5], [66.5, 53], [65, 58], [61, 60.5], [56, 63.5], [51, 66], [45, 69], [39, 72], [36.4, 72], [35.6, 68], [34.6, 62], [33.8, 56]],
    qidong: [[50.5, 55.6], [65, 52.5], [65, 58], [61, 60.5], [56, 63.5], [51.5, 62.5], [49.5, 59]],
    yangshan: [[73.5, 65.5], [77.5, 62.5], [83.5, 64], [87.5, 67.5], [87, 72], [82.5, 74], [77, 73], [74.5, 70]],
    yangshan2: [[83, 75.5], [88, 75], [90, 78], [87, 80.5], [83, 79.5]],
    bridge: [[57.8, 61], [63, 63.2], [69, 64.8], [75, 66], [78, 66.8]],
    airport: [[62, 32], [70.5, 31], [71, 36], [63, 37]],
    zones: [
      { box: [53, 15.4, 5.6, 4.4], name: '外高桥保税区', short: '外高桥', lx: 60.3, ly: 17.5, align: 'left' },
      { box: [51, 24.6, 5.2, 4.0], name: '金桥出口加工区', short: '金桥', lx: 57.6, ly: 26.6, align: 'left' },
      { box: [42.4, 32.2, 3.4, 3.4], name: '陆家嘴金融贸易区', short: '陆家嘴', lx: 46.9, ly: 34.4, align: 'left' },
      { box: [40.6, 36.8, 5.2, 4.2], name: '张江高科技园区', short: '张江', lx: 43.2, ly: 43.6, align: 'center' }
    ],
    titles: [
      '调研范围 · 浦东新区 + 临港新片区',
      '1990—1999 · 点上突破：四个国家级开发区',
      '2000—2012 · 综合配套改革：全域整合',
      '2013—2018 · 自贸试验区：四片区扩区',
      '2019至今 · 特殊经济功能区：临港新片区'
    ]
  };

  function map(ctx, w, h, t, pal, opts) {
    var bg = pal.bg, fg = pal.fg, accent = pal.accent;
    var stage = (opts && opts.stage) || 0;
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    var portrait = w / h < 1.05;
    var s = portrait ? Math.min(w * 0.94 / 100, h * 0.52 / 80) : Math.min(w * 0.51 / 100, h * 0.90 / 80, 10.6);
    var mapW = 100 * s, mapH = 80 * s;
    var ox = portrait ? (w - mapW) / 2 : w - mapW - w * 0.022;
    var oy = portrait ? h - mapH - h * 0.035 : (h - mapH) / 2;
    var X = function (x) { return ox + x * s; };
    var Y = function (y) { return oy + y * s; };
    var P = function (pts) { return pts.map(function (p) { return [X(p[0]), Y(p[1])]; }); };
    var small = s < 5.4;
    var F = function (k) { return small ? Math.max(9.5, k * 0.86) : k; };
    var i;
    var lwMain = Math.max(1.5, s * 0.22);

    // 海域点阵
    ctx.fillStyle = rgba(fg, 0.14);
    for (var gy = 3; gy <= 79; gy += 4) {
      for (var gx = 4; gx <= 96; gx += 4) {
        ctx.beginPath(); ctx.arc(X(gx + ((gy / 4 | 0) % 2) * 2), Y(gy), small ? 0.7 : 0.85, 0, Math.PI * 2); ctx.fill();
      }
    }

    // 陆地
    var land = GEO.coast.concat(GEO.south.slice(1), GEO.river.slice(1, -1));
    poly(ctx, P(land)); ctx.fillStyle = rgba(fg, stage === 2 ? 0.10 : 0.065); ctx.fill();
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    if (stage === 2) {
      ctx.save(); poly(ctx, P(land)); ctx.clip();
      ctx.fillStyle = rgba(accent, 0.16); ctx.fillRect(ox, oy, mapW, mapH);
      ctx.restore();
    }
    poly(ctx, P(land)); ctx.strokeStyle = rgba(fg, 0.88); ctx.lineWidth = lwMain; ctx.stroke();

    // 水系
    line(ctx, P(GEO.river)); ctx.strokeStyle = rgba(fg, 0.45); ctx.lineWidth = Math.max(1.3, s * 0.2); ctx.stroke();
    line(ctx, P(GEO.dazhi)); ctx.strokeStyle = rgba(fg, 0.36); ctx.lineWidth = Math.max(1, s * 0.14); ctx.stroke();
    line(ctx, P(GEO.jinhui)); ctx.strokeStyle = rgba(fg, 0.36); ctx.lineWidth = Math.max(1, s * 0.14); ctx.stroke();

    // 机场
    poly(ctx, P(GEO.airport)); ctx.fillStyle = rgba(fg, 0.07); ctx.fill(); ctx.strokeStyle = rgba(fg, 0.55); ctx.lineWidth = 1.2; ctx.stroke();
    ctx.strokeStyle = rgba(fg, 0.62); ctx.lineWidth = Math.max(1.4, s * 0.18);
    ctx.beginPath(); ctx.moveTo(X(63.8), Y(34.9)); ctx.lineTo(X(69.2), Y(33.1)); ctx.moveTo(X(64.6), Y(32.1)); ctx.lineTo(X(68.4), Y(35.9)); ctx.stroke();

    // 洋山
    [GEO.yangshan, GEO.yangshan2].forEach(function (pg) {
      poly(ctx, P(pg));
      ctx.fillStyle = rgba(stage === 4 ? accent : fg, stage === 4 ? 0.22 : 0.08); ctx.fill();
      ctx.strokeStyle = stage === 4 ? rgba(accent, 0.95) : rgba(fg, 0.8); ctx.lineWidth = Math.max(1.3, s * 0.18); ctx.stroke();
    });
    // 东海大桥
    line(ctx, P(GEO.bridge)); ctx.strokeStyle = rgba(accent, 0.85); ctx.lineWidth = Math.max(1.8, s * 0.26);
    ctx.setLineDash([Math.max(4, s * 0.95), Math.max(3, s * 0.7)]); ctx.lineDashOffset = -t * 16; ctx.stroke(); ctx.setLineDash([]); ctx.lineDashOffset = 0;

    // 临港新片区范围
    ctx.save(); poly(ctx, P(GEO.lingang)); ctx.clip();
    ctx.fillStyle = rgba(accent, stage === 4 ? 0.15 : 0.09); ctx.fillRect(ox, oy, mapW, mapH);
    ctx.strokeStyle = rgba(accent, 0.32); ctx.lineWidth = 1;
    for (var k = -80; k <= 100; k += 3.2) { ctx.beginPath(); ctx.moveTo(X(k), Y(0)); ctx.lineTo(X(k + 80), Y(80)); ctx.stroke(); }
    ctx.restore();
    poly(ctx, P(GEO.lingang)); ctx.strokeStyle = rgba(accent, stage === 4 ? 0.95 : 0.72); ctx.lineWidth = stage === 4 ? 2.2 : 1.6; ctx.stroke();

    // 先行启动区
    if (stage === 4) {
      poly(ctx, P(GEO.qidong)); ctx.fillStyle = rgba(accent, 0.28); ctx.fill();
      ctx.strokeStyle = accent; ctx.lineWidth = 2.2; ctx.stroke();
    }

    // 四个国家级开发区
    GEO.zones.forEach(function (z) {
      var b = z.box, rx = X(b[0]), ry = Y(b[1]), rw = b[2] * s, rh = b[3] * s;
      if (stage === 1 || stage === 3) {
        ctx.fillStyle = rgba(accent, stage === 3 ? 0.32 : 0.28); ctx.fillRect(rx, ry, rw, rh);
        ctx.strokeStyle = accent; ctx.lineWidth = 1.8; ctx.strokeRect(rx, ry, rw, rh);
      } else {
        ctx.strokeStyle = rgba(fg, 0.38); ctx.lineWidth = 1; ctx.setLineDash([3, 3]); ctx.strokeRect(rx, ry, rw, rh); ctx.setLineDash([]);
      }
    });

    // 滴水湖
    ctx.beginPath(); ctx.arc(X(56), Y(58.2), 2.2 * s, 0, Math.PI * 2);
    ctx.fillStyle = rgba(accent, stage === 4 ? 0.75 : 0.3); ctx.fill();
    ctx.strokeStyle = rgba(fg, stage === 4 ? 0.85 : 0.55); ctx.lineWidth = 1.2; ctx.stroke();
    if (stage === 4) pulse(ctx, X(56), Y(58.2), t, accent, 15);

    // ---------- 动态元素：航船、航线、水纹 ----------
    // 水纹
    [[75, 55, 0.12], [85, 46, 0.8], [87.5, 31, 0.45]].forEach(function (wv) {
      var r0 = s * 0.62, wxp = X(wv[0]), wyp = Y(wv[1]) + Math.sin(t * 1.3 + wv[2] * 9) * 1.4;
      ctx.strokeStyle = rgba(fg, 0.24); ctx.lineWidth = 1.25; ctx.beginPath();
      ctx.arc(wxp - r0, wyp, r0, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
      ctx.beginPath(); ctx.arc(wxp + r0, wyp, r0, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    });
    // 航船：沿东海航道自南向北缓行
    var lane = [[97, 78], [95.6, 60], [95, 44], [92, 28], [90, 11]].map(function (pt) { return [X(pt[0]), Y(pt[1])]; });
    for (var vi = 0; vi < 3; vi++) {
      var vu = (t * 0.034 + vi * 0.34 + 0.06) % 1;
      var vfade = Math.min(1, vu / 0.08, (1 - vu) / 0.08);
      var vp = routePoint(lane, vu), vL = s * (stage === 4 ? 3.05 : 2.75);
      var vGlow = stage === 4 ? 1 : 0.62;
      ctx.save();
      ctx.translate(vp[0], vp[1]);
      ctx.rotate(vp[2] + Math.PI / 2 + Math.sin(t * 0.8 + vi) * 0.045);
      // 尾迹：两条散开的虚线与一点浪花
      ctx.strokeStyle = rgba(accent, 0.42 * vfade * vGlow); ctx.lineWidth = 1.2; ctx.setLineDash([2, 2.8]); ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(vL * 0.1, -vL * 0.5); ctx.lineTo(vL * 0.3, -vL * 1.35);
      ctx.moveTo(-vL * 0.1, -vL * 0.5); ctx.lineTo(-vL * 0.3, -vL * 1.35);
      ctx.stroke(); ctx.setLineDash([]);
      ctx.beginPath(); ctx.arc(0, -vL * 0.62, 1.3, 0, Math.PI * 2); ctx.fillStyle = rgba(accent, 0.55 * vfade * vGlow); ctx.fill();
      // 船体（俯视：尖艏朝前，平艉在后）
      ctx.beginPath();
      ctx.moveTo(0, vL * 0.62); ctx.quadraticCurveTo(vL * 0.17, vL * 0.36, vL * 0.2, vL * 0.16);
      ctx.lineTo(vL * 0.2, -vL * 0.42); ctx.lineTo(-vL * 0.2, -vL * 0.42); ctx.lineTo(-vL * 0.2, vL * 0.16);
      ctx.quadraticCurveTo(-vL * 0.17, vL * 0.36, 0, vL * 0.62); ctx.closePath();
      ctx.fillStyle = rgba(fg, (stage === 4 ? 0.92 : 0.84) * vfade); ctx.fill();
      // 甲板集装箱（两排）
      ctx.fillStyle = rgba(accent, vfade * vGlow);
      ctx.fillRect(-vL * 0.13, -vL * 0.12, vL * 0.11, vL * 0.34);
      ctx.fillRect(vL * 0.02, -vL * 0.12, vL * 0.11, vL * 0.34);
      ctx.fillStyle = rgba(bg, 0.42 * vfade);
      ctx.fillRect(-vL * 0.13, -vL * 0.01, vL * 0.26, vL * 0.035);
      ctx.fillRect(-vL * 0.13, vL * 0.09, vL * 0.26, vL * 0.035);
      // 驾驶楼
      ctx.fillStyle = rgba(bg, 0.5 * vfade);
      ctx.fillRect(-vL * 0.12, -vL * 0.36, vL * 0.24, vL * 0.17);
      ctx.restore();
      if (stage === 4) { ctx.beginPath(); ctx.arc(vp[0], vp[1], 2, 0, Math.PI * 2); ctx.fillStyle = rgba(accent, 0.9 * vfade); ctx.fill(); }
    }
    // 航线：客机自浦东机场向东北海面飞离
    var A0 = [X(66.4), Y(31.2)], A1 = [X(80), Y(15.5)], A2 = [X(99.5), Y(8.2)];
    ctx.strokeStyle = rgba(fg, 0.16); ctx.lineWidth = 1.1; ctx.setLineDash([2, s * 0.42]);
    ctx.beginPath(); ctx.moveTo(A0[0], A0[1]);
    for (var ai = 1; ai <= 24; ai++) { var au = ai / 24, aq = 1 - au; ctx.lineTo(aq * aq * A0[0] + 2 * aq * au * A1[0] + au * au * A2[0], aq * aq * A0[1] + 2 * aq * au * A1[1] + au * au * A2[1]); }
    ctx.stroke(); ctx.setLineDash([]);
    var fu = (t * 0.06 + 0.1) % 1, ffade = Math.min(1, fu / 0.1, (1 - fu) / 0.12);
    var fq = 1 - fu;
    var fx = fq * fq * A0[0] + 2 * fq * fu * A1[0] + fu * fu * A2[0];
    var fy = fq * fq * A0[1] + 2 * fq * fu * A1[1] + fu * fu * A2[1];
    var ftx = 2 * fq * (A1[0] - A0[0]) + 2 * fu * (A2[0] - A1[0]), fty = 2 * fq * (A1[1] - A0[1]) + 2 * fu * (A2[1] - A1[1]);
    var fa = Math.atan2(fty, ftx), fl = s * 1.05;
    ctx.save(); ctx.translate(fx, fy); ctx.rotate(fa);
    ctx.beginPath();
    ctx.moveTo(fl * 1.15, 0); ctx.lineTo(-fl * 0.8, fl * 0.62); ctx.lineTo(-fl * 0.34, 0); ctx.lineTo(-fl * 0.8, -fl * 0.62); ctx.closePath();
    ctx.fillStyle = rgba(fg, 0.74 * ffade); ctx.fill();
    ctx.restore();

    // ---------- 文字 ----------
    var seaCol = rgba(fg, 0.45);
    text(ctx, '长江口', X(55.5), Y(5.4), { size: F(11), weight: 500, color: seaCol, align: 'center' });
    text(ctx, '东海', X(91.5), Y(52), { size: F(11), weight: 500, color: seaCol, align: 'center' });
    text(ctx, '杭州湾', X(40.5), Y(77), { size: F(11), weight: 500, color: seaCol, align: 'center' });
    text(ctx, '黄浦江', X(26.6), Y(66.6), { size: F(9.5), weight: 500, color: rgba(fg, 0.5), align: 'right' });
    text(ctx, '浦东新区', X(52.5), Y(43.8), { size: F(15), weight: 800, color: rgba(fg, 0.13), align: 'center' });
    if (stage === 0) {
      text(ctx, '浦东国际机场', X(66), Y(38.9), { size: F(9.5), weight: 500, color: rgba(fg, 0.58), align: 'center' });
    }
    if (stage === 4) {
      text(ctx, '东海大桥', X(69.5), Y(62.2), { size: F(9.5), weight: 600, color: rgba(accent, 0.9), align: 'center' });
      text(ctx, '滴水湖', X(59.8), Y(57.3), { size: F(10), weight: 600, color: rgba(fg, 0.85), align: 'left', halo: bg });
      text(ctx, '洋山特殊综合保税区', X(80.3), Y(60.4), { size: F(10.5), weight: 700, color: accent, align: 'center', halo: bg });
      // 临港新片区 caption + 引线
      ctx.strokeStyle = rgba(accent, 0.6); ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(X(56.6), Y(72.6)); ctx.lineTo(X(56.2), Y(65.2)); ctx.stroke();
      text(ctx, '临港新片区 873 km²', X(56.6), Y(74), { size: F(12.5), weight: 700, color: accent, align: 'center', halo: bg });
      text(ctx, '先行启动区 119.5 km²', X(57.4), Y(54.6), { size: F(10), weight: 700, color: fg, align: 'center', halo: bg, haloA: 0.9 });
    }
    if (stage === 1 || stage === 3) {
      GEO.zones.forEach(function (z, zi) {
        text(ctx, small ? z.short : z.name, X(z.lx), Y(z.ly), { size: F(10.5), weight: 700, color: rgba(fg, 0.92), align: z.align, halo: bg });
        if (!small) pulse(ctx, X(z.box[0] + z.box[2] / 2), Y(z.box[1] + z.box[3] / 2), t + zi * 0.4, rgba(accent, 1), 12);
      });
      if (stage === 3) text(ctx, '扩区后 120.72 km²', X(57), Y(41.2), { size: F(11.5), weight: 700, color: accent, align: 'center', halo: bg });
    }
    if (stage === 0) {
      var pts = [
        { p: [44.1, 34], t: '陆家嘴', lx: 47.4, ly: 33.2, a: 'left' },
        { p: [55.8, 17.6], t: '外高桥', lx: 60.3, ly: 17.5, a: 'left' },
        { p: [53.6, 26.6], t: '金桥', lx: 57.6, ly: 26.6, a: 'left' },
        { p: [43.2, 38.9], t: '张江', lx: 43.2, ly: 43.6, a: 'center' },
        { p: [56, 58.2], t: '临港 · 滴水湖', lx: 59.2, ly: 61, a: 'left' },
        { p: [80.2, 68.2], t: '洋山港', lx: 80.3, ly: 60.4, a: 'center' }
      ];
      pts.forEach(function (o, oi) {
        pulse(ctx, X(o.p[0]), Y(o.p[1]), t + oi * 0.35, accent, 15);
        text(ctx, o.t, X(o.lx), Y(o.ly), { size: F(11), weight: 700, color: rgba(fg, 0.92), align: o.a, halo: bg });
      });
    }
    if (stage === 2) {
      text(ctx, '2005 · 国家综合配套改革试验区', X(55.6), Y(31), { size: F(11.5), weight: 700, color: accent, align: 'center', halo: bg });
      text(ctx, '2009 · 南汇并入浦东', X(49.5), Y(61.8), { size: F(11.5), weight: 700, color: rgba(fg, 0.9), align: 'center', halo: bg });
    }

    // 指北针
    var nx = ox + mapW - (portrait ? 18 : 26), ny = oy + (portrait ? -4 : mapH * 0.02) + 22;
    ctx.strokeStyle = rgba(fg, 0.42); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(nx, ny, 11, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(nx, ny - 15); ctx.lineTo(nx, ny + 6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(nx, ny - 15); ctx.lineTo(nx - 3.5, ny - 8); ctx.lineTo(nx + 3.5, ny - 8); ctx.closePath(); ctx.fillStyle = accent; ctx.fill();
    text(ctx, 'N', nx + 16, ny - 11, { size: 9.5, weight: 700, fam: MONO, color: rgba(fg, 0.55) });

    // 标题
    var ty = oy + mapH * 0.07;
    ctx.fillStyle = accent; ctx.fillRect(ox, ty - 4, 8, 8);
    text(ctx, GEO.titles[stage], ox + 15, ty, { size: F(12.5), weight: 700, color: rgba(fg, 0.9), halo: bg, align: 'left' });

    // 注记
    text(ctx, '示意图 · 非精确比例', X(98), oy + mapH + (portrait ? 16 : 17), { size: F(9.5), weight: 500, fam: MONO, color: rgba(fg, 0.48), align: 'right' });
  }

  /* ==========================================================
     TRENDS — 流动的浪潮线
     ========================================================== */
  function trends(ctx, w, h, t, pal) {
    var bg = pal.bg, fg = pal.fg, accent = pal.accent;
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    var portrait = w / h < 1.05;
    var lines = portrait ? 9 : 13;
    var i, x;
    for (i = 0; i < lines; i++) {
      var base = lerp(h * 0.09, h * 0.95, i / (lines - 1));
      var amp = h * (0.016 + 0.024 * rnd(i + 3));
      var f1 = 0.0042 + 0.0022 * rnd(i + 11), f2 = 0.011 + 0.006 * rnd(i + 23);
      var sp = 0.35 + 0.5 * rnd(i + 5), ph = i * 1.7;
      var hot = (i === 3 || i === 8);
      ctx.beginPath();
      for (x = 0; x <= w + 12; x += 12) {
        var y = base + amp * Math.sin(x * f1 + t * sp + ph) + amp * 0.45 * Math.sin(x * f2 - t * sp * 1.6 + ph * 2);
        if (x) ctx.lineTo(x, y); else ctx.moveTo(x, y);
      }
      ctx.strokeStyle = hot ? rgba(accent, 0.55) : rgba(fg, 0.15);
      ctx.lineWidth = hot ? 2.2 : 1.2;
      ctx.stroke();
      if (hot) {
        var u = (t * 0.06 + i * 0.31) % 1, xd = u * w;
        var yd = base + amp * Math.sin(xd * f1 + t * sp + ph) + amp * 0.45 * Math.sin(xd * f2 - t * sp * 1.6 + ph * 2);
        var pr = (t * 0.8 + i) % 1;
        ctx.beginPath(); ctx.arc(xd, yd, 4.2, 0, Math.PI * 2); ctx.fillStyle = accent; ctx.fill();
        ctx.beginPath(); ctx.arc(xd, yd, 4 + pr * 15, 0, Math.PI * 2); ctx.strokeStyle = rgba(accent, 0.4 * (1 - pr)); ctx.lineWidth = 1.2; ctx.stroke();
      }
    }
    // 右缘刻度
    ctx.fillStyle = rgba(fg, 0.3);
    for (i = 0; i <= 20; i++) ctx.fillRect(w - 16, lerp(h * 0.08, h * 0.94, i / 20), 6, 1);
  }

  /* ==========================================================
     RESULTS — 上升的柱阵剪影
     ========================================================== */
  function results(ctx, w, h, t, pal) {
    var bg = pal.bg, fg = pal.fg, accent = pal.accent;
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    var portrait = w / h < 1.05;
    var base = h * 0.875, n = portrait ? 34 : 60;
    var x0 = portrait ? w * 0.02 : w * 0.30, x1 = w + 10;
    var gap = (x1 - x0) / n;
    var maxH = portrait ? h * 0.34 : h * 0.60;
    var j, i;
    // 暖色光晕，托出右侧增量区
    var icx = portrait ? w * 0.6 : w * 0.74;
    var glow = ctx.createRadialGradient(icx, base - maxH * 0.32, 8, icx, base - maxH * 0.32, w * 0.46);
    glow.addColorStop(0, rgba(accent, 0.17)); glow.addColorStop(0.5, rgba(accent, 0.055)); glow.addColorStop(1, rgba(accent, 0));
    ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h);
    for (j = 1; j <= 3; j++) {
      var gy = base - j * maxH * 0.27;
      ctx.strokeStyle = rgba(fg, 0.055); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke();
    }
    ctx.strokeStyle = rgba(fg, 0.28); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, base + 0.5); ctx.lineTo(w, base + 0.5); ctx.stroke();
    var refMax = portrait ? 46 : 78;
    var refG = ctx.createLinearGradient(0, base + 3, 0, base + 3 + refMax);
    refG.addColorStop(0, rgba(fg, 0.12)); refG.addColorStop(1, rgba(fg, 0));
    for (i = 0; i < n; i++) {
      var u = i / (n - 1);
      var g = ease(clamp((t * 0.5 - u * 1.25) / 0.7, 0, 1));
      var hh = (Math.pow(u, 2.35) * 0.86 + 0.03 + 0.03 * rnd(i)) * maxH * g;
      var bx = x0 + i * gap, bw = gap * 0.62;
      if (hh < 0.5) continue;
      // 水面倒影
      ctx.fillStyle = refG; ctx.fillRect(bx, base + 3, bw, hh * 0.46);
      ctx.fillStyle = rgba(fg, 0.10 + 0.08 * u);
      ctx.fillRect(bx, base - hh, bw, hh);
      if (i % 2 === 0 && hh > 6) { ctx.fillStyle = rgba(accent, 0.9); ctx.fillRect(bx, base - hh - 5, bw, 2.2); }
    }
    // 向上升腾的光点
    for (i = 0; i < 28; i++) {
      var su = 0.14 + 0.86 * rnd(i + 53);
      var sx = x0 + su * (x1 - x0);
      var cyc = (rnd(i + 29) * 460 + t * (10 + rnd(i + 13) * 16)) % 460;
      var top = base - (Math.pow(su, 2.35) * 0.86 + 0.04) * maxH;
      var sy = top - 8 - cyc;
      if (sy < 8) continue;
      var sa = (1 - cyc / 460) * 0.8 * clamp(t * 0.4 - su * 1.2, 0, 1);
      ctx.beginPath(); ctx.arc(sx + Math.sin(t * 0.8 + i) * 5, sy, 1 + rnd(i + 5) * 1.6, 0, Math.PI * 2);
      ctx.fillStyle = rgba(i % 2 ? accent : fg, sa); ctx.fill();
    }
    // 年份轴
    var yrs = [1990, 2000, 2010, 2024];
    for (i = 0; i < yrs.length; i++) {
      var uy = (yrs[i] - 1990) / 34;
      var ux = x0 + uy * ((w - 10) - x0);
      text(ctx, String(yrs[i]), i === yrs.length - 1 ? w - 8 : ux, base + 18, { size: portrait ? 10 : 11, weight: 500, fam: MONO, color: rgba(fg, 0.5), align: i === yrs.length - 1 ? 'right' : (i === 0 ? 'left' : 'center') });
    }
  }

  /* ==========================================================
     TIDES — 对策页的潮线
     ========================================================== */
  function tides(ctx, w, h, t, pal) {
    var bg = pal.bg, fg = pal.fg, accent = pal.accent;
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    var portrait = w / h < 1.05;
    var n = 15, i, x;
    for (i = 0; i < n; i++) {
      var u = i / (n - 1);
      var base = lerp(h * (portrait ? 0.52 : 0.58), h * 1.0, u);
      var amp = h * (0.006 + 0.02 * u);
      var f1 = 0.0036 + 0.002 * rnd(i + 7), f2 = 0.009 + 0.005 * rnd(i + 17);
      var sp = 0.3 + 0.4 * rnd(i + 2), ph = i * 1.3;
      var hot = (i === 9);
      ctx.beginPath();
      for (x = 0; x <= w + 12; x += 12) {
        var y = base + amp * Math.sin(x * f1 + t * sp + ph) + amp * 0.4 * Math.sin(x * f2 - t * sp * 1.4 + ph * 2);
        if (x) ctx.lineTo(x, y); else ctx.moveTo(x, y);
      }
      ctx.strokeStyle = hot ? rgba(accent, 0.6) : rgba(fg, 0.16);
      ctx.lineWidth = hot ? 2 : 1.1;
      ctx.stroke();
      if (hot) {
        var dx = ((t * 0.05 + 0.15) % 1) * w;
        var dy = base + amp * Math.sin(dx * f1 + t * sp + ph) + amp * 0.4 * Math.sin(dx * f2 - t * sp * 1.4 + ph * 2);
        ctx.beginPath(); ctx.arc(dx, dy, 4, 0, Math.PI * 2); ctx.fillStyle = accent; ctx.fill();
      }
    }
  }

  /* ==========================================================
     DAWN — 结语页：日出 · 岸桥 · 集装箱船
     ========================================================== */
  function crane(ctx, x, base, s, fg, accent, t, i) {
    var col = rgba(fg, 0.92);
    ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineCap = 'butt';
    // 支腿
    ctx.lineWidth = Math.max(2.4, s * 0.03);
    ctx.beginPath();
    ctx.moveTo(x - s * 0.11, base); ctx.lineTo(x - s * 0.11, base - s * 0.62);
    ctx.moveTo(x + s * 0.11, base); ctx.lineTo(x + s * 0.11, base - s * 0.62);
    ctx.stroke();
    // 斜撑
    ctx.lineWidth = Math.max(1, s * 0.012);
    ctx.beginPath();
    ctx.moveTo(x - s * 0.11, base - s * 0.22); ctx.lineTo(x + s * 0.11, base - s * 0.5);
    ctx.moveTo(x + s * 0.11, base - s * 0.22); ctx.lineTo(x - s * 0.11, base - s * 0.5);
    ctx.stroke();
    // 门架横梁
    ctx.fillRect(x - s * 0.17, base - s * 0.655, s * 0.34, s * 0.05);
    // 塔尖
    ctx.beginPath();
    ctx.moveTo(x - s * 0.055, base - s * 0.655); ctx.lineTo(x - s * 0.022, base - s * 1.0);
    ctx.lineTo(x + s * 0.022, base - s * 1.0); ctx.lineTo(x + s * 0.055, base - s * 0.655);
    ctx.closePath(); ctx.fill();
    // 大臂（伸向海侧）
    ctx.lineWidth = s * 0.042; ctx.lineCap = 'butt';
    ctx.beginPath(); ctx.moveTo(x - s * 0.56, base - s * 0.845); ctx.lineTo(x + s * 0.12, base - s * 0.80); ctx.stroke();
    // 拉索
    ctx.lineWidth = Math.max(1, s * 0.009);
    ctx.beginPath();
    ctx.moveTo(x, base - s * 0.99); ctx.lineTo(x - s * 0.50, base - s * 0.842);
    ctx.moveTo(x, base - s * 0.99); ctx.lineTo(x - s * 0.26, base - s * 0.835);
    ctx.moveTo(x, base - s * 0.99); ctx.lineTo(x + s * 0.10, base - s * 0.803);
    ctx.stroke();
    // 吊具 + 集装箱
    var sway = Math.sin(t * 0.7 + i * 1.3) * s * 0.008;
    var tipX = x - s * 0.42 + sway, tipY = base - s * 0.43;
    ctx.lineWidth = Math.max(1, s * 0.01);
    ctx.beginPath(); ctx.moveTo(x - s * 0.42, base - s * 0.842); ctx.lineTo(tipX, tipY - s * 0.035); ctx.stroke();
    ctx.fillRect(tipX - s * 0.085, tipY - s * 0.035, s * 0.17, s * 0.02);
    ctx.fillStyle = accent;
    ctx.fillRect(tipX - 0.055 * s, tipY - s * 0.012, s * 0.11, s * 0.052);
  }
  function ship(ctx, xs, ys, L, fg, bg, accent, t) {
    ctx.save(); ctx.translate(xs, ys + Math.sin(t * 1.2) * 1.5);
    var y0 = 0, y1 = L * 0.085;
    ctx.fillStyle = rgba(fg, 0.93);
    ctx.beginPath();
    ctx.moveTo(0, y0); ctx.lineTo(L, y0); ctx.lineTo(L * 0.935, y1); ctx.lineTo(L * 0.075, y1); ctx.closePath(); ctx.fill();
    // 船尾上层建筑
    ctx.fillRect(L * 0.83, -L * 0.12, L * 0.085, L * 0.12);
    ctx.fillRect(L * 0.845, -L * 0.175, L * 0.05, L * 0.055);
    ctx.fillRect(L * 0.86, -L * 0.26, L * 0.012, L * 0.09);
    // 集装箱
    var cols = 7, cw = L * 0.074, ch = L * 0.036, gap = L * 0.006;
    for (var c = 0; c < cols; c++) {
      var stacks = 2 + (Math.floor(rnd(c + 3) * 3));
      for (var r = 0; r < stacks; r++) {
        if (c > 4 && r > 1) continue;
        var cx = L * 0.07 + c * (cw + gap), cy = -ch - (r + 1) * (ch + gap);
        ctx.fillStyle = (rnd(c * 5 + r * 11) > 0.72) ? rgba(accent, 0.9) : rgba(fg, 0.78);
        ctx.fillRect(cx, cy, cw, ch);
      }
    }
    ctx.restore();
  }
  function dawn(ctx, w, h, t, pal) {
    var bg = pal.bg, fg = pal.fg, accent = pal.accent;
    var portrait = w / h < 1.05;
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    var hy = portrait ? h * 0.68 : h * 0.625;
    var R = Math.min(w, h) * (portrait ? 0.19 : 0.195);
    var cx = portrait ? w * 0.68 : w * 0.72;
    var rise = ease(clamp(t / 7, 0, 1));
    var cy = hy - R * (0.30 + 0.30 * rise) + Math.sin(t * 0.5) * R * 0.01;
    var i;
    // 光弧（地平线上方）
    for (i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.arc(cx, cy, R * (1.16 + i * 0.17) + Math.sin(t * 0.5 + i) * 3, Math.PI, Math.PI * 2);
      ctx.strokeStyle = rgba(accent, 0.3 - i * 0.06); ctx.lineWidth = 1.1; ctx.stroke();
    }
    // 太阳（半露）
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = rgba(accent, 0.95); ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R);
    ctx.fillStyle = bg;
    for (i = 0; i < 7; i++) {
      var k = i / 7, y = cy + R * (-0.08 + k * 1.08) + Math.sin(t * 0.8 + i) * 1.1, th = R * 0.03 + k * k * R * 0.17;
      ctx.fillRect(cx - R, y, 2 * R, th);
    }
    ctx.restore();
    // 地平线
    ctx.strokeStyle = rgba(fg, 0.5); ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(0, hy + 0.5); ctx.lineTo(w, hy + 0.5); ctx.stroke();
    // 远处航船（地平线上，位于文字栏与旭日之间）
    var dxs = cx - R * 1.55, Ld = portrait ? 26 : 40;
    ctx.fillStyle = rgba(fg, 0.46);
    ctx.beginPath();
    ctx.moveTo(dxs, hy - 2); ctx.lineTo(dxs + Ld, hy - 2); ctx.lineTo(dxs + Ld * 0.92, hy + 2.5); ctx.lineTo(dxs + Ld * 0.08, hy + 2.5); ctx.closePath(); ctx.fill();
    ctx.fillRect(dxs + Ld * 0.26, hy - 8, Ld * 0.1, 6); ctx.fillRect(dxs + Ld * 0.4, hy - 8, Ld * 0.1, 6); ctx.fillRect(dxs + Ld * 0.54, hy - 8, Ld * 0.08, 6);
    ctx.fillRect(dxs + Ld * 0.7, hy - 12, Ld * 0.17, 10); ctx.fillRect(dxs + Ld * 0.76, hy - 15, Math.max(1.4, Ld * 0.035), 4);
    // 海鸥
    var gulls = [[-2.15, -0.82, 9], [-1.42, -1.22, 7.2], [-0.46, -1.58, 10], [0.58, -1.12, 7.6], [1.66, -0.66, 8.6]];
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (i = 0; i < gulls.length; i++) {
      var gu = gulls[i];
      var flap = Math.sin(t * (2.4 + i * 0.33) + i * 1.9);
      var ggx = cx + R * gu[0] + Math.sin(t * 0.3 + i * 1.3) * R * 0.075;
      var ggy = cy + R * gu[1] + Math.cos(t * 0.42 + i) * R * 0.03;
      var gs = gu[2] * (portrait ? 0.85 : 1);
      var wy = gs * (0.08 + 0.36 * flap);
      ctx.strokeStyle = rgba(fg, 0.7); ctx.lineWidth = Math.max(1.3, gs * 0.21);
      ctx.beginPath();
      ctx.moveTo(ggx - gs, ggy - wy);
      ctx.quadraticCurveTo(ggx - gs * 0.46, ggy - wy * 0.2, ggx, ggy);
      ctx.quadraticCurveTo(ggx + gs * 0.46, ggy - wy * 0.2, ggx + gs, ggy - wy);
      ctx.stroke();
    }
    // 海面
    water(ctx, w, h, hy, t + 2, fg, accent, cx, R, false);
    // 码头
    ctx.fillStyle = rgba(fg, 0.9);
    var qx = portrait ? w * 0.58 : w * 0.655;
    ctx.fillRect(qx, hy + 2, w - qx, Math.max(3, h * 0.022));
    // 岸桥
    var U = portrait ? Math.min(h * 0.27, w * 0.5) : Math.min(h * 0.33, w * 0.25);
    var c0 = portrait ? w * 0.72 : w * 0.80, cstep = portrait ? w * 0.25 : w * 0.088;
    for (i = 0; i < 3; i++) {
      if (portrait && i === 2) break;
      crane(ctx, c0 + i * cstep, hy + 1, U, fg, accent, t, i);
    }
    // 集装箱船
    var L = portrait ? w * 0.2 : Math.min(w * 0.135, h * 0.24);
    ship(ctx, portrait ? w * 0.56 : w * 0.795, hy + (h - hy) * (portrait ? 0.62 : 0.58), L, fg, bg, accent, t);
  }

  window.ART = { cover: cover, growth: growth, map: map, trends: trends, results: results, tides: tides, dawn: dawn };
})();
