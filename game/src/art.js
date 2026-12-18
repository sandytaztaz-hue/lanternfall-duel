// Lanternfall Duel — all drawn canvas art: panorama, portraits, cards, lanterns.
window.LF = window.LF || {};
(function () {
  'use strict';
  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function text(ctx, s, x, y, size, color, align, weight) {
    ctx.font = (weight || 'bold') + ' ' + size + 'px Georgia, "Times New Roman", serif';
    ctx.textAlign = align || 'left'; ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(20,12,30,0.55)'; ctx.fillText(s, x + 1.5, y + 1.5);
    ctx.fillStyle = color; ctx.fillText(s, x, y);
  }
  function panel(ctx, x, y, w, h, fill) {
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 3;
    rr(ctx, x, y, w, h, 12); ctx.fillStyle = fill || 'rgba(38,28,58,0.88)'; ctx.fill();
    ctx.restore();
    rr(ctx, x, y, w, h, 12); ctx.strokeStyle = 'rgba(255,196,107,0.75)'; ctx.lineWidth = 2; ctx.stroke();
    rr(ctx, x + 4, y + 4, w - 8, h - 8, 9); ctx.strokeStyle = 'rgba(255,233,196,0.22)'; ctx.lineWidth = 1; ctx.stroke();
  }
  // Deterministic pseudo-random from an integer seed (stable scenery).
  function srand(seed) { var a = seed; return function () { a = (a * 16807) % 2147483647; return (a - 1) / 2147483646; }; }

  function drawPanorama(ctx, W, H, harbor, time, mood) {
    var sky = ctx.createLinearGradient(0, 0, 0, H * 0.72);
    sky.addColorStop(0, harbor.sky[0]); sky.addColorStop(0.62, '#7a4a72'); sky.addColorStop(1, harbor.sky[1]);
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    var rnd = srand(9871);
    // Stars fading toward the horizon.
    for (var i = 0; i < 130; i++) {
      var sx = rnd() * W, sy = rnd() * H * 0.42;
      ctx.globalAlpha = 0.25 + rnd() * 0.75 * (1 - sy / (H * 0.5));
      ctx.fillStyle = '#fff6dd'; ctx.beginPath(); ctx.arc(sx, sy, rnd() * 1.6 + 0.4, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Moon with halo and craters.
    var mx = W - 180, my = 92;
    var halo = ctx.createRadialGradient(mx, my, 10, mx, my, 110);
    halo.addColorStop(0, 'rgba(255,240,200,0.5)'); halo.addColorStop(1, 'rgba(255,240,200,0)');
    ctx.fillStyle = halo; ctx.fillRect(mx - 115, my - 115, 230, 230);
    ctx.fillStyle = '#fdf3d0'; ctx.beginPath(); ctx.arc(mx, my, 38, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(214,190,140,0.55)';
    [[-12, -8, 8], [14, 10, 6], [4, -20, 5], [-20, 14, 5]].forEach(function (c) { ctx.beginPath(); ctx.arc(mx + c[0], my + c[1], c[2], 0, 7); ctx.fill(); });
    // Distant rooftops and pagodas with lit windows (two parallax layers).
    drawSkyline(ctx, W, H * 0.52, 4242, 'rgba(52,40,84,0.85)', 0.75);
    drawSkyline(ctx, W, H * 0.60, 777, 'rgba(34,26,58,0.95)', 1);
    // Water with shimmering reflections.
    var water = ctx.createLinearGradient(0, H * 0.60, 0, H);
    water.addColorStop(0, '#2a5a74'); water.addColorStop(0.5, '#1d4258'); water.addColorStop(1, '#142c40');
    ctx.fillStyle = water; ctx.fillRect(0, H * 0.60, W, H * 0.40);
    rnd = srand(31337);
    for (var j = 0; j < 220; j++) {
      var wx = rnd() * W, wy = H * 0.615 + rnd() * H * 0.36, wl = 8 + rnd() * 42;
      var warm = rnd() > 0.45;
      ctx.globalAlpha = 0.10 + rnd() * 0.30;
      ctx.strokeStyle = warm ? '#ffb35c' : '#9fdcec'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx + wl, wy + Math.sin(time * 2 + j) * 1.2); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // Moon glitter path.
    for (var k = 0; k < 46; k++) {
      var gy = H * 0.62 + k * 6.2, gw = 16 + k * 2.4 + Math.sin(time * 3 + k * 1.7) * 9;
      ctx.globalAlpha = 0.35 - k * 0.006; ctx.fillStyle = '#ffeec2';
      ctx.fillRect(mx - gw / 2, gy, gw, 2.6);
    }
    ctx.globalAlpha = 1;
    drawBoats(ctx, W, H, time);
    // Foreground dock posts with hanging lanterns framing the scene.
    [26, W - 26].forEach(function (px, pi) {
      ctx.fillStyle = '#241832';
      ctx.fillRect(px - 7, H * 0.52, 14, H * 0.48);
      ctx.fillRect(px - 26, H * 0.52, 52, 10);
      drawLantern(ctx, px + (pi ? -20 : 20), H * 0.52 + 34, 15, true, time + pi * 2);
    });
    drawStringLanterns(ctx, W, time, harbor.accent);
    if (mood === 'festival') drawFireworks(ctx, W, H, time);
    if (mood === 'storm') drawRain(ctx, W, H, time);
    if (mood === 'fog') drawFog(ctx, W, H, time);
  }
  function drawSkyline(ctx, W, baseY, seed, color, scale) {
    var rnd = srand(seed), x = -30;
    ctx.fillStyle = color;
    while (x < W + 40) {
      var bw = (52 + rnd() * 80) * scale, bh = (60 + rnd() * 130) * scale;
      ctx.fillRect(x, baseY - bh, bw, bh + 4);
      // Roof: pagoda tiers or gable.
      if (rnd() > 0.55) {
        for (var t = 0; t < 3; t++) {
          var tw = bw * (1.15 - t * 0.24), ty = baseY - bh - t * 20 * scale;
          ctx.beginPath(); ctx.moveTo(x + bw / 2 - tw / 2, ty); ctx.lineTo(x + bw / 2, ty - 17 * scale); ctx.lineTo(x + bw / 2 + tw / 2, ty); ctx.closePath(); ctx.fill();
        }
      } else {
        ctx.beginPath(); ctx.moveTo(x - 5, baseY - bh); ctx.lineTo(x + bw / 2, baseY - bh - 26 * scale); ctx.lineTo(x + bw + 5, baseY - bh); ctx.closePath(); ctx.fill();
      }
      // Lit windows.
      for (var wy = baseY - bh + 14; wy < baseY - 14; wy += 21 * scale) {
        for (var wx = x + 9; wx < x + bw - 12; wx += 20 * scale) {
          if (rnd() > 0.42) {
            ctx.fillStyle = rnd() > 0.3 ? 'rgba(255,196,107,0.95)' : 'rgba(168,236,255,0.9)';
            ctx.fillRect(wx, wy, 8 * scale, 11 * scale);
          }
        }
      }
      ctx.fillStyle = color;
      x += bw + 4 + rnd() * 16;
    }
  }
  function drawBoats(ctx, W, H, time) {
    var boats = [[120, 0.665, 1], [W - 260, 0.685, -1], [W * 0.44, 0.645, 1]];
    boats.forEach(function (b, bi) {
      var bob = Math.sin(time * 1.4 + bi * 2.1) * 3;
      var x = b[0], y = H * b[1] + bob, dir = b[2];
      ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1);
      ctx.fillStyle = '#2c1e33';
      ctx.beginPath(); ctx.moveTo(-58, 0); ctx.lineTo(58, 0); ctx.lineTo(38, 20); ctx.lineTo(-38, 20); ctx.closePath(); ctx.fill();
      ctx.fillRect(-2, -74, 4, 76); // mast
      ctx.fillStyle = 'rgba(253,240,214,0.92)';
      ctx.beginPath(); ctx.moveTo(3, -72); ctx.lineTo(3, -8); ctx.lineTo(44, -8); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,179,92,0.85)';
      ctx.beginPath(); ctx.moveTo(-3, -66); ctx.lineTo(-3, -10); ctx.lineTo(-32, -10); ctx.closePath(); ctx.fill();
      drawLantern(ctx, 0, -82, 11, true, time + bi);
      ctx.restore();
    });
  }
  function drawStringLanterns(ctx, W, time, accent) {
    var cols = ['#ff9e5e', '#ffd166', '#ff7a9e', '#7ed9c9', '#c9a2ff'];
    for (var row = 0; row < 2; row++) {
      var y0 = 26 + row * 44, sag = 46 + row * 16;
      ctx.strokeStyle = 'rgba(24,16,38,0.8)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-10, y0);
      ctx.quadraticCurveTo(W / 2, y0 + sag * 2, W + 10, y0 - 6); ctx.stroke();
      for (var i = 0; i < 15; i++) {
        var t = (i + 0.5) / 15;
        var x = -10 + (W + 20) * t;
        var y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + sag * 2) + t * t * (y0 - 6);
        var sway = Math.sin(time * 1.6 + i * 1.3 + row) * 3;
        ctx.strokeStyle = 'rgba(24,16,38,0.8)'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + sway, y + 9); ctx.stroke();
        drawLantern(ctx, x + sway, y + 21, 10 - row * 2, true, time + i, cols[(i + row * 2) % cols.length]);
      }
    }
    ctx.fillStyle = accent; ctx.globalAlpha = 0.0; ctx.fillRect(0, 0, 1, 1); ctx.globalAlpha = 1;
  }
  function drawFireworks(ctx, W, H, time) {
    var cols = ['#ffd166', '#ff7a9e', '#7ed9c9', '#c9a2ff'];
    for (var f = 0; f < 4; f++) {
      var cx = W * (0.18 + f * 0.22), cy = 90 + (f % 2) * 70, phase = (time * 0.35 + f * 0.27) % 1;
      ctx.globalAlpha = Math.max(0, 1 - phase);
      ctx.strokeStyle = cols[f]; ctx.lineWidth = 2.4;
      for (var i = 0; i < 14; i++) {
        var a = (i / 14) * Math.PI * 2, r1 = 8 + phase * 52, r2 = r1 + 12;
        ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
        ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2); ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }
  function drawRain(ctx, W, H, time) {
    ctx.strokeStyle = 'rgba(174,216,240,0.4)'; ctx.lineWidth = 1.6;
    var rnd = srand(555);
    ctx.beginPath();
    for (var i = 0; i < 150; i++) {
      var x = (rnd() * W + time * 260) % W, y = (rnd() * H + time * 620) % H;
      ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 15);
    }
    ctx.stroke();
  }
  function drawFog(ctx, W, H, time) {
    for (var i = 0; i < 6; i++) {
      var y = H * 0.42 + i * 46, x = ((time * (14 + i * 5) + i * 260) % (W + 480)) - 240;
      var g = ctx.createRadialGradient(x, y, 10, x, y, 260);
      g.addColorStop(0, 'rgba(220,232,238,0.30)'); g.addColorStop(1, 'rgba(220,232,238,0)');
      ctx.fillStyle = g; ctx.fillRect(x - 260, y - 90, 520, 180);
    }
  }
  // A paper lantern: ribbed oval, cap, tassel, warm core when lit.
  function drawLantern(ctx, x, y, r, lit, time, tint) {
    ctx.save(); ctx.translate(x, y);
    if (lit) {
      var glow = ctx.createRadialGradient(0, 0, r * 0.3, 0, 0, r * 3.1);
      glow.addColorStop(0, 'rgba(255,190,90,0.55)'); glow.addColorStop(1, 'rgba(255,190,90,0)');
      ctx.fillStyle = glow; ctx.fillRect(-r * 3.2, -r * 3.2, r * 6.4, r * 6.4);
    }
    var body = ctx.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.2, 0, 0, r * 1.25);
    if (lit) { body.addColorStop(0, '#fff3c4'); body.addColorStop(0.55, tint || '#ffb35c'); body.addColorStop(1, '#e06a2c'); }
    else { body.addColorStop(0, '#8d99a8'); body.addColorStop(0.6, '#5d6a7a'); body.addColorStop(1, '#39434f'); }
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.ellipse(0, 0, r * 0.82, r, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = lit ? 'rgba(146,64,20,0.55)' : 'rgba(20,26,34,0.6)'; ctx.lineWidth = Math.max(1, r * 0.06);
    for (var i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.ellipse(0, 0, Math.abs(i) === 2 ? r * 0.30 : Math.abs(i) === 1 ? r * 0.60 : r * 0.82, r, 0, 0, 7); ctx.stroke();
    }
    ctx.fillStyle = '#5a3418';
    ctx.fillRect(-r * 0.34, -r * 1.14, r * 0.68, r * 0.18);
    ctx.fillRect(-r * 0.34, r * 0.96, r * 0.68, r * 0.18);
    ctx.strokeStyle = lit ? '#d64550' : '#4a5560'; ctx.lineWidth = Math.max(1, r * 0.07);
    var sway = Math.sin((time || 0) * 2.2 + x * 0.05) * r * 0.12;
    ctx.beginPath(); ctx.moveTo(0, r * 1.14); ctx.quadraticCurveTo(sway, r * 1.45, sway * 1.6, r * 1.72); ctx.stroke();
    if (lit) {
      var fl = 1 + Math.sin((time || 0) * 9 + x) * 0.14;
      ctx.fillStyle = 'rgba(255,250,220,0.95)';
      ctx.beginPath(); ctx.ellipse(0, r * 0.08, r * 0.20 * fl, r * 0.34 * fl, 0, 0, 7); ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(30,38,48,0.75)';
      ctx.beginPath(); ctx.ellipse(0, r * 0.1, r * 0.16, r * 0.26, 0, 0, 7); ctx.fill();
    }
    ctx.restore();
  }
  // Suit glyphs drawn as paths: flame, wave-drop, swirl, mountain peak.
  function drawGlyph(ctx, suit, x, y, s, color) {
    ctx.save(); ctx.translate(x, y); ctx.fillStyle = color; ctx.strokeStyle = color;
    if (suit === 'Ember') {
      ctx.beginPath();
      ctx.moveTo(0, -s); ctx.bezierCurveTo(s * 0.75, -s * 0.25, s * 0.62, s * 0.45, s * 0.34, s * 0.8);
      ctx.bezierCurveTo(s * 0.12, s * 1.02, -s * 0.3, s * 1.0, -s * 0.5, s * 0.72);
      ctx.bezierCurveTo(-s * 0.85, s * 0.25, -s * 0.35, -s * 0.3, 0, -s);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,243,196,0.95)';
      ctx.beginPath(); ctx.ellipse(0, s * 0.42, s * 0.24, s * 0.42, 0, 0, 7); ctx.fill();
    } else if (suit === 'Tide') {
      ctx.beginPath();
      ctx.moveTo(0, -s); ctx.bezierCurveTo(s * 0.62, -s * 0.15, s * 0.8, s * 0.3, s * 0.8, s * 0.55);
      ctx.bezierCurveTo(s * 0.8, s * 0.95, -s * 0.8, s * 0.95, -s * 0.8, s * 0.55);
      ctx.bezierCurveTo(-s * 0.8, s * 0.3, -s * 0.62, -s * 0.15, 0, -s);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = s * 0.16; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(-s * 0.28, s * 0.38, s * 0.3, Math.PI * 0.9, Math.PI * 1.9); ctx.stroke();
    } else if (suit === 'Gale') {
      ctx.lineWidth = s * 0.24; ctx.lineCap = 'round';
      for (var i = 0; i < 3; i++) {
        ctx.beginPath(); ctx.arc(0, 0, s * (0.32 + i * 0.30), i * 1.1, i * 1.1 + 3.9); ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(0, 0, s * 0.16, 0, 7); ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(-s, s * 0.85); ctx.lineTo(-s * 0.25, -s * 0.55); ctx.lineTo(s * 0.18, s * 0.1);
      ctx.lineTo(s * 0.48, -s * 0.9); ctx.lineTo(s, s * 0.85); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.beginPath(); ctx.moveTo(s * 0.34, -s * 0.62); ctx.lineTo(s * 0.48, -s * 0.9); ctx.lineTo(s * 0.64, -s * 0.58);
      ctx.lineTo(s * 0.5, -s * 0.44); ctx.lineTo(s * 0.4, -s * 0.54); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
  // Mini art scene per suit with per-rank variation (count of stars/waves...).
  function drawCardArt(ctx, card, x, y, w, h, time) {
    var suit = LF.SUITS[card.suit];
    var g = ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, suit.deep); g.addColorStop(1, suit.color);
    rr(ctx, x, y, w, h, 7); ctx.fillStyle = g; ctx.fill();
    ctx.save(); rr(ctx, x, y, w, h, 7); ctx.clip();
    var rnd = srand(card.rank * 131 + card.suit.length * 17);
    for (var i = 0; i < 14; i++) {
      ctx.globalAlpha = 0.35 + rnd() * 0.6; ctx.fillStyle = '#fff6dd';
      ctx.beginPath(); ctx.arc(x + rnd() * w, y + rnd() * h * 0.7, 1 + rnd() * 1.6, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Horizon: rooftops + water strip.
    ctx.fillStyle = 'rgba(24,16,40,0.75)';
    ctx.beginPath(); ctx.moveTo(x, y + h * 0.78);
    for (var px = 0; px <= w; px += w / 5) ctx.lineTo(x + px, y + h * (0.68 + rnd() * 0.14));
    ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,196,107,0.95)';
    for (var wn = 0; wn < 6; wn++) ctx.fillRect(x + 6 + rnd() * (w - 14), y + h * 0.8 + rnd() * h * 0.14, 3.4, 4.4);
    // Rank pips of light: one small lantern per 3 ranks, big glyph centre.
    drawGlyph(ctx, card.suit, x + w / 2, y + h * 0.44, Math.min(w, h) * 0.30, suit.glow);
    var lanterns = 1 + Math.floor(card.rank / 4);
    for (var li = 0; li < lanterns; li++) {
      var lx = x + w * (lanterns === 1 ? 0.5 : 0.22 + li * (0.56 / Math.max(1, lanterns - 1)));
      drawLantern(ctx, lx, y + h * 0.16, 7 + card.rank * 0.35, true, time + li * 1.7);
    }
    ctx.restore();
    rr(ctx, x, y, w, h, 7); ctx.strokeStyle = 'rgba(255,240,210,0.5)'; ctx.lineWidth = 1.2; ctx.stroke();
  }
  var RARITY_COLORS = { Common: '#b8c4ce', Uncommon: '#7ed957', Rare: '#4db8ff', Epic: '#c07dff', Legendary: '#ffd166' };
  function drawCard(ctx, card, x, y, w, h, opts) {
    opts = opts || {};
    var suit = LF.SUITS[card.suit];
    ctx.save();
    if (opts.angle) { ctx.translate(x + w / 2, y + h / 2); ctx.rotate(opts.angle); ctx.translate(-w / 2, -h / 2); x = 0; y = 0; }
    ctx.shadowColor = opts.selected ? 'rgba(255,209,102,0.95)' : 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = opts.selected ? 22 : 9; ctx.shadowOffsetY = 4;
    var body = ctx.createLinearGradient(x, y, x, y + h);
    body.addColorStop(0, '#fff8e8'); body.addColorStop(0.55, '#f7e3bc'); body.addColorStop(1, '#eecf9a');
    rr(ctx, x, y, w, h, 12); ctx.fillStyle = body; ctx.fill();
    ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    rr(ctx, x, y, w, h, 12);
    ctx.strokeStyle = RARITY_COLORS[card.rarity]; ctx.lineWidth = card.rarity === 'Legendary' || opts.selected ? 4 : 2.6; ctx.stroke();
    rr(ctx, x + 4, y + 4, w - 8, h - 8, 9); ctx.strokeStyle = suit.color; ctx.lineWidth = 1.6; ctx.stroke();
    // Header band with suit colour.
    ctx.save(); rr(ctx, x + 4, y + 4, w - 8, h * 0.17, 8); ctx.clip();
    ctx.fillStyle = suit.deep; ctx.fillRect(x, y, w, h * 0.2);
    ctx.restore();
    var small = w < 105;
    // Cost pips (energy) top-left.
    for (var p = 0; p < card.cost; p++) {
      var px = x + 13 + p * (small ? 11 : 15), py = y + h * 0.085;
      ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(px, py, small ? 4.6 : 6.2, 0, 7); ctx.fill();
      ctx.strokeStyle = '#9a6212'; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.fillStyle = '#7a4a08'; ctx.beginPath(); ctx.arc(px, py, 1.8, 0, 7); ctx.fill();
    }
    text(ctx, String(card.cost), x + w - 12, y + h * 0.085, small ? 13 : 16, '#ffe9c4', 'right');
    drawCardArt(ctx, card, x + 8, y + h * 0.20, w - 16, h * 0.42, opts.time || 0);
    // BIG value number in a suit badge overlapping the art.
    var bx = x + w * 0.5, by = y + h * 0.665, br = small ? 17 : 24;
    ctx.fillStyle = suit.deep; ctx.beginPath(); ctx.arc(bx, by, br, 0, 7); ctx.fill();
    ctx.strokeStyle = suit.glow; ctx.lineWidth = 2.6; ctx.stroke();
    drawGlyph(ctx, card.suit, bx - br * 0.92, by, br * 0.5, suit.color);
    drawGlyph(ctx, card.suit, bx + br * 0.92, by, br * 0.5, suit.color);
    text(ctx, String(card.value), bx, by + 1, small ? 24 : 34, '#ffffff', 'center');
    // Name, suit + rarity, effect text.
    var nameSize = small ? 10.5 : 14.5;
    ctx.font = 'bold ' + nameSize + 'px Georgia, serif';
    while (ctx.measureText(card.name).width > w - 12 && nameSize > 8) { nameSize -= 0.7; ctx.font = 'bold ' + nameSize + 'px Georgia, serif'; }
    text(ctx, card.name, x + w / 2, y + h * 0.80, nameSize, '#3a2410', 'center');
    text(ctx, card.suit.toUpperCase() + ' · ' + card.rarity.toUpperCase(), x + w / 2, y + h * 0.862, small ? 8 : 10, suit.deep, 'center');
    text(ctx, card.effectText, x + w / 2, y + h * 0.925, small ? 8.6 : 11, '#5a4020', 'center', 'italic bold');
    if (opts.unplayable) {
      rr(ctx, x, y, w, h, 12); ctx.fillStyle = 'rgba(30,26,48,0.45)'; ctx.fill();
      text(ctx, 'NO ENERGY', x + w / 2, y + h * 0.5, small ? 11 : 14, '#ffd9d9', 'center');
    }
    if (opts.key) {
      ctx.fillStyle = 'rgba(38,28,58,0.9)'; ctx.beginPath(); ctx.arc(x + 14, y + h - 14, 11, 0, 7); ctx.fill();
      ctx.strokeStyle = '#ffc46b'; ctx.lineWidth = 1.6; ctx.stroke();
      text(ctx, String(opts.key), x + 14, y + h - 13, 12, '#ffe9c4', 'center');
    }
    ctx.restore();
  }
  function drawCardBack(ctx, x, y, w, h) {
    rr(ctx, x, y, w, h, 12);
    var g = ctx.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0, '#3a2a5e'); g.addColorStop(1, '#7e2a4e');
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = '#ffc46b'; ctx.lineWidth = 2.4; ctx.stroke();
    drawLantern(ctx, x + w / 2, y + h / 2, w * 0.24, true, 1.3);
  }
  // Keeper portrait: distinct silhouette, hat, hair, coat, mood per keeper.
  function drawPortrait(ctx, keeper, x, y, w, h, time) {
    ctx.save(); rr(ctx, x, y, w, h, 12); ctx.clip();
    var bg = ctx.createLinearGradient(x, y, x, y + h);
    bg.addColorStop(0, '#4a3566'); bg.addColorStop(0.6, '#8a4a5e'); bg.addColorStop(1, '#e88a4e');
    ctx.fillStyle = bg; ctx.fillRect(x, y, w, h);
    var rnd = srand(keeper.name.length * 97);
    for (var i = 0; i < 26; i++) { ctx.fillStyle = 'rgba(255,246,221,0.8)'; ctx.beginPath(); ctx.arc(x + rnd() * w, y + rnd() * h * 0.55, 1.2, 0, 7); ctx.fill(); }
    drawLantern(ctx, x + w * 0.14, y + h * 0.24, 13, true, time);
    drawLantern(ctx, x + w * 0.87, y + h * 0.18, 10, true, time + 2);
    var cx = x + w / 2, headY = y + h * 0.44, headR = w * 0.21;
    // Shoulders / coat with trim and buttons.
    ctx.fillStyle = keeper.coat;
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.42, y + h); ctx.quadraticCurveTo(cx - w * 0.40, y + h * 0.68, cx - headR * 0.7, y + h * 0.63);
    ctx.lineTo(cx + headR * 0.7, y + h * 0.63); ctx.quadraticCurveTo(cx + w * 0.40, y + h * 0.68, cx + w * 0.42, y + h);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,209,102,0.9)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx - headR * 0.7, y + h * 0.63); ctx.lineTo(cx, y + h * 0.86); ctx.lineTo(cx + headR * 0.7, y + h * 0.63); ctx.stroke();
    ctx.fillStyle = '#ffd166';
    for (var b = 0; b < 3; b++) { ctx.beginPath(); ctx.arc(cx, y + h * (0.80 + b * 0.09), 3.4, 0, 7); ctx.fill(); }
    // Scarf / collar in suit colour.
    ctx.fillStyle = LF.SUITS[keeper.suit].color;
    ctx.beginPath(); ctx.ellipse(cx, y + h * 0.645, headR * 0.85, headR * 0.34, 0, 0, 7); ctx.fill();
    // Hair behind head (long for some keepers).
    ctx.fillStyle = keeper.hair;
    if (keeper.hat === 'wide' || keeper.hat === 'hood' || keeper.id === 'mira') {
      ctx.beginPath(); ctx.ellipse(cx, headY + headR * 0.55, headR * 1.18, headR * 1.5, 0, 0, 7); ctx.fill();
    }
    // Face.
    ctx.fillStyle = keeper.skin;
    ctx.beginPath(); ctx.ellipse(cx, headY, headR * 0.92, headR * 1.08, 0, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,150,130,0.45)';
    ctx.beginPath(); ctx.ellipse(cx - headR * 0.55, headY + headR * 0.34, headR * 0.24, headR * 0.15, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + headR * 0.55, headY + headR * 0.34, headR * 0.24, headR * 0.15, 0, 0, 7); ctx.fill();
    // Eyes, brows, nose, mouth by mood.
    var blink = (time % 3.7) > 3.55;
    ctx.strokeStyle = '#2c1e18'; ctx.fillStyle = '#2c1e18'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    [-1, 1].forEach(function (s) {
      var ex = cx + s * headR * 0.36, ey = headY - headR * 0.08;
      if (blink) { ctx.beginPath(); ctx.moveTo(ex - 6, ey); ctx.lineTo(ex + 6, ey); ctx.stroke(); }
      else {
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(ex, ey, 6.4, 7.4, 0, 0, 7); ctx.fill();
        ctx.fillStyle = '#2c1e18'; ctx.beginPath(); ctx.arc(ex, ey + 0.6, 3.6, 0, 7); ctx.fill();
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(ex + 1.4, ey - 1.2, 1.3, 0, 7); ctx.fill();
      }
      ctx.strokeStyle = keeper.hair; ctx.lineWidth = 3.4;
      ctx.beginPath();
      var lift = keeper.mood === 'grim' ? 3 : keeper.mood === 'elegant' ? -2 : 0;
      ctx.moveTo(ex - 8, ey - 13 + (keeper.mood === 'grim' ? s * -2 : 0));
      ctx.quadraticCurveTo(ex, ey - 16 - lift, ex + 8, ey - 13);
      ctx.stroke(); ctx.strokeStyle = '#2c1e18';
    });
    ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, headY + headR * 0.12); ctx.quadraticCurveTo(cx + 3, headY + headR * 0.34, cx, headY + headR * 0.42); ctx.stroke();
    ctx.strokeStyle = '#8a3b2e'; ctx.lineWidth = 3;
    ctx.beginPath();
    if (keeper.mood === 'jolly' || keeper.mood === 'radiant') ctx.arc(cx, headY + headR * 0.52, headR * 0.34, 0.15 * Math.PI, 0.85 * Math.PI);
    else if (keeper.mood === 'grim') { ctx.moveTo(cx - headR * 0.26, headY + headR * 0.72); ctx.quadraticCurveTo(cx, headY + headR * 0.58, cx + headR * 0.26, headY + headR * 0.72); }
    else if (keeper.mood === 'elegant') ctx.arc(cx + headR * 0.08, headY + headR * 0.55, headR * 0.24, 0.1 * Math.PI, 0.75 * Math.PI);
    else ctx.arc(cx, headY + headR * 0.55, headR * 0.28, 0.2 * Math.PI, 0.8 * Math.PI);
    ctx.stroke();
    // Beard for the captain, moustache for Garr.
    if (keeper.id === 'bodo') {
      ctx.fillStyle = keeper.hair;
      ctx.beginPath(); ctx.ellipse(cx, headY + headR * 0.78, headR * 0.78, headR * 0.72, 0, 0, Math.PI); ctx.fill();
      ctx.fillStyle = '#8a3b2e'; ctx.beginPath(); ctx.ellipse(cx, headY + headR * 0.58, headR * 0.2, headR * 0.11, 0, 0, 7); ctx.fill();
    }
    if (keeper.id === 'garr') {
      ctx.fillStyle = keeper.hair;
      ctx.beginPath(); ctx.ellipse(cx, headY + headR * 0.56, headR * 0.44, headR * 0.16, 0, 0, 7); ctx.fill();
    }
    drawHat(ctx, keeper, cx, headY, headR);
    // Earring / jewel accent.
    ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(cx - headR * 0.94, headY + headR * 0.34, 3.6, 0, 7); ctx.fill();
    ctx.restore();
    rr(ctx, x, y, w, h, 12); ctx.strokeStyle = 'rgba(255,196,107,0.85)'; ctx.lineWidth = 2.4; ctx.stroke();
  }
  function drawHat(ctx, keeper, cx, headY, r) {
    var top = headY - r * 0.82;
    ctx.fillStyle = keeper.coat; ctx.strokeStyle = 'rgba(255,209,102,0.9)';
    if (keeper.hat === 'cap') {
      ctx.beginPath(); ctx.arc(cx, top + r * 0.22, r * 0.98, Math.PI, 0); ctx.fill();
      ctx.fillRect(cx - r * 1.05, top + r * 0.16, r * 2.1, r * 0.2);
      drawLantern(ctx, cx + r * 0.8, top - r * 0.1, r * 0.3, true, 0.7);
    } else if (keeper.hat === 'captain') {
      ctx.fillStyle = '#173a4d';
      ctx.beginPath(); ctx.moveTo(cx - r * 1.05, top + r * 0.3); ctx.quadraticCurveTo(cx, top - r * 0.85, cx + r * 1.05, top + r * 0.3);
      ctx.quadraticCurveTo(cx, top + r * 0.55, cx - r * 1.05, top + r * 0.3); ctx.fill();
      ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx - r * 1.05, top + r * 0.3); ctx.quadraticCurveTo(cx, top + r * 0.55, cx + r * 1.05, top + r * 0.3); ctx.stroke();
      drawGlyph(ctx, 'Tide', cx, top - r * 0.18, r * 0.34, '#ffd166');
    } else if (keeper.hat === 'hood') {
      ctx.beginPath(); ctx.arc(cx, headY - r * 0.1, r * 1.22, Math.PI * 0.95, Math.PI * 2.05); ctx.lineTo(cx + r * 1.1, headY + r * 0.9);
      ctx.lineTo(cx + r * 0.86, headY + r * 0.2); ctx.arc(cx, headY - r * 0.05, r * 0.98, 0, Math.PI, true);
      ctx.lineTo(cx - r * 1.1, headY + r * 0.9); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(cx, top - r * 0.32, 4.5, 0, 7); ctx.fill();
    } else if (keeper.hat === 'helm') {
      ctx.fillStyle = '#6b7280';
      ctx.beginPath(); ctx.arc(cx, top + r * 0.3, r * 1.0, Math.PI, 0); ctx.fill();
      ctx.fillRect(cx - r * 1.08, top + r * 0.24, r * 2.16, r * 0.24);
      ctx.fillStyle = '#9aa5b1'; ctx.fillRect(cx - r * 0.13, top - r * 0.62, r * 0.26, r * 0.95);
      drawGlyph(ctx, 'Stone', cx, top - r * 0.05, r * 0.3, '#e8ddff');
    } else if (keeper.hat === 'wide') {
      ctx.fillStyle = '#241f3a';
      ctx.beginPath(); ctx.ellipse(cx, top + r * 0.28, r * 1.55, r * 0.34, -0.06, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(cx, top + r * 0.3, r * 0.92, Math.PI, 0); ctx.fill();
      ctx.strokeStyle = '#ff7a9e'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(cx - r * 0.92, top + r * 0.24); ctx.lineTo(cx + r * 0.92, top + r * 0.24); ctx.stroke();
      drawLantern(ctx, cx + r * 1.32, top + r * 0.62, r * 0.34, true, 1.9, '#ff9ec4');
    } else if (keeper.hat === 'crown') {
      ctx.fillStyle = '#f4c542';
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.92, top + r * 0.34); ctx.lineTo(cx - r * 0.92, top - r * 0.34); ctx.lineTo(cx - r * 0.45, top + r * 0.02);
      ctx.lineTo(cx, top - r * 0.62); ctx.lineTo(cx + r * 0.45, top + r * 0.02); ctx.lineTo(cx + r * 0.92, top - r * 0.34);
      ctx.lineTo(cx + r * 0.92, top + r * 0.34); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#9a6212'; ctx.lineWidth = 2; ctx.stroke();
      ['#ff5c7a', '#2fb7c9', '#7ed957'].forEach(function (c, i) {
        ctx.fillStyle = c; ctx.beginPath(); ctx.arc(cx + (i - 1) * r * 0.48, top + r * 0.14, r * 0.13, 0, 7); ctx.fill();
      });
      drawLantern(ctx, cx, top - r * 0.95, r * 0.36, true, 0.4);
    }
  }
  // Wooden duel table with grain, planks and scattered harbor props.
  function drawTable(ctx, x, y, w, h) {
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6;
    rr(ctx, x, y, w, h, 18);
    var g = ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, '#8a5a34'); g.addColorStop(0.5, '#74471f'); g.addColorStop(1, '#5a3418');
    ctx.fillStyle = g; ctx.fill();
    ctx.restore();
    ctx.save(); rr(ctx, x, y, w, h, 18); ctx.clip();
    var rnd = srand(2024);
    for (var p = 0; p < 7; p++) {
      var py = y + (h / 7) * p;
      ctx.strokeStyle = 'rgba(46,26,10,0.65)'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(x, py); ctx.lineTo(x + w, py); ctx.stroke();
      for (var i = 0; i < 9; i++) {
        ctx.strokeStyle = 'rgba(120,74,36,0.5)'; ctx.lineWidth = 1.4;
        var gy = py + 4 + rnd() * (h / 7 - 8);
        ctx.beginPath(); ctx.moveTo(x + rnd() * w * 0.5, gy);
        ctx.bezierCurveTo(x + w * 0.4, gy + 3, x + w * 0.7, gy - 3, x + w * (0.6 + rnd() * 0.4), gy); ctx.stroke();
      }
    }
    // Felt centre mat where the lantern grid sits.
    rr(ctx, x + w * 0.16, y + 14, w * 0.68, h - 28, 16);
    ctx.fillStyle = 'rgba(23,74,84,0.88)'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,209,102,0.65)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
    rr(ctx, x, y, w, h, 18); ctx.strokeStyle = '#3a2110'; ctx.lineWidth = 3; ctx.stroke();
  }
  function drawProps(ctx, time) {
    // Teapot bottom-left, coins + map + candle bottom-right, rope coil.
    ctx.save();
    ctx.fillStyle = '#2f7d8c';
    ctx.beginPath(); ctx.ellipse(66, 668, 34, 25, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(96, 656); ctx.quadraticCurveTo(122, 646, 118, 632); ctx.quadraticCurveTo(104, 640, 94, 646); ctx.fill();
    ctx.strokeStyle = '#2f7d8c'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(38, 662, 16, Math.PI * 0.6, Math.PI * 1.55); ctx.stroke();
    ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(66, 640, 7, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    for (var s = 0; s < 2; s++) {
      ctx.beginPath();
      var sx = 112 + s * 9, sy = 626 - ((time * 22 + s * 14) % 30);
      ctx.moveTo(sx, sy + 16); ctx.quadraticCurveTo(sx + 6, sy + 8, sx, sy); ctx.stroke();
    }
    // Parchment map with route.
    ctx.translate(1168, 648); ctx.rotate(-0.1);
    rr(ctx, -58, -40, 116, 80, 6); ctx.fillStyle = '#f2dfae'; ctx.fill();
    ctx.strokeStyle = '#b08b4f'; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = '#a8542e'; ctx.setLineDash([5, 4]); ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(-44, 26); ctx.quadraticCurveTo(-10, -22, 18, 4); ctx.quadraticCurveTo(34, 18, 44, -24); ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(38, -30); ctx.lineTo(50, -18); ctx.moveTo(50, -30); ctx.lineTo(38, -18); ctx.stroke();
    ctx.fillStyle = '#2f7d8c'; ctx.beginPath(); ctx.arc(-44, 26, 5, 0, 7); ctx.fill();
    ctx.restore();
    // Coins and candle.
    [[1078, 690], [1102, 698], [1090, 676]].forEach(function (c) {
      ctx.fillStyle = '#f4c542'; ctx.beginPath(); ctx.ellipse(c[0], c[1], 13, 9, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#9a6212'; ctx.lineWidth = 1.6; ctx.stroke();
      text(ctx, '9', c[0], c[1] + 0.5, 11, '#7a4a08', 'center');
    });
    ctx.fillStyle = '#fdf3d0'; ctx.fillRect(1028, 664, 16, 34);
    drawLantern(ctx, 1036, 652, 9, true, time);
    // Rope coil top-left of table.
    ctx.strokeStyle = '#c9a26b'; ctx.lineWidth = 5;
    [20, 14, 8].forEach(function (r) { ctx.beginPath(); ctx.ellipse(252, 222, r + 8, r, 0, 0, 7); ctx.stroke(); });
  }
  function drawRelicIcon(ctx, relic, x, y, s) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = 'rgba(58,42,94,0.95)'; ctx.beginPath(); ctx.arc(0, 0, s, 0, 7); ctx.fill();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = '#ffe9c4'; ctx.fillStyle = '#ffe9c4'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    var k = relic.icon, u = s / 16;
    if (k === 'lens') { ctx.beginPath(); ctx.arc(-2 * u, -2 * u, 7 * u, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(3 * u, 3 * u); ctx.lineTo(9 * u, 9 * u); ctx.stroke(); }
    else if (k === 'drop') drawGlyph(ctx, 'Tide', 0, 0, 10 * u, '#7ed9f2');
    else if (k === 'kite') { ctx.beginPath(); ctx.moveTo(0, -11 * u); ctx.lineTo(8 * u, 0); ctx.lineTo(0, 11 * u); ctx.lineTo(-8 * u, 0); ctx.closePath(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, 11 * u); ctx.quadraticCurveTo(6 * u, 15 * u, 2 * u, 17 * u); ctx.stroke(); }
    else if (k === 'anchor') { ctx.beginPath(); ctx.arc(0, -8 * u, 3.4 * u, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, -5 * u); ctx.lineTo(0, 10 * u); ctx.moveTo(-7 * u, -1 * u); ctx.lineTo(7 * u, -1 * u); ctx.moveTo(-9 * u, 4 * u); ctx.quadraticCurveTo(0, 14 * u, 9 * u, 4 * u); ctx.stroke(); }
    else if (k === 'flame') drawGlyph(ctx, 'Ember', 0, 0, 10 * u, '#ffb35c');
    else if (k === 'coin') { ctx.fillStyle = '#f4c542'; ctx.beginPath(); ctx.arc(0, 0, 9 * u, 0, 7); ctx.fill(); text(ctx, '9', 0, 0.5, 13 * u, '#7a4a08', 'center'); }
    else if (k === 'sail') { ctx.beginPath(); ctx.moveTo(0, -11 * u); ctx.lineTo(0, 8 * u); ctx.lineTo(9 * u, 8 * u); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(-2 * u, -8 * u); ctx.lineTo(-2 * u, 8 * u); ctx.lineTo(-9 * u, 8 * u); ctx.closePath(); ctx.fill(); }
    else if (k === 'bell') { ctx.beginPath(); ctx.arc(0, -1 * u, 8 * u, Math.PI, 0); ctx.lineTo(10 * u, 7 * u); ctx.lineTo(-10 * u, 7 * u); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.arc(0, 10 * u, 3 * u, 0, 7); ctx.fill(); }
    else { drawGlyph(ctx, 'Ember', 0, 1 * u, 11 * u, '#ff8a5c'); ctx.strokeStyle = '#ffd166'; ctx.beginPath(); ctx.arc(0, -7 * u, 4 * u, 0, 7); ctx.stroke(); }
    ctx.restore();
  }
  LF.art = { rr: rr, text: text, panel: panel, drawPanorama: drawPanorama, drawLantern: drawLantern, drawGlyph: drawGlyph, drawCard: drawCard, drawCardBack: drawCardBack, drawPortrait: drawPortrait, drawTable: drawTable, drawProps: drawProps, drawRelicIcon: drawRelicIcon, RARITY_COLORS: RARITY_COLORS };
})();
