// Lanternfall Duel — rendering for duel, title, relic draft, win and loss.
window.LF = window.LF || {};
(function () {
  'use strict';
  var A = LF.art, W = 1280, H = 720;
  LF.ui = { buttons: [], cards: [] };
  function wrap(ctx, s, x, y, maxW, size, color, lh, align) {
    ctx.font = 'bold ' + size + 'px Georgia, serif';
    var words = s.split(' '), line = '', yy = y;
    words.forEach(function (word) {
      if (ctx.measureText(line + word).width > maxW && line) {
        A.text(ctx, line.trim(), x, yy, size, color, align || 'left'); yy += lh; line = '';
      }
      line += word + ' ';
    });
    if (line.trim()) A.text(ctx, line.trim(), x, yy, size, color, align || 'left');
    return yy;
  }
  function button(ctx, x, y, w, h, label, action, primary, hover) {
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
    A.rr(ctx, x, y, w, h, 14);
    var g = ctx.createLinearGradient(x, y, x, y + h);
    if (primary) { g.addColorStop(0, hover ? '#ffc46b' : '#f49b3f'); g.addColorStop(1, '#d96a1e'); }
    else { g.addColorStop(0, hover ? '#5a478a' : '#44336e'); g.addColorStop(1, '#2e2150'); }
    ctx.fillStyle = g; ctx.fill(); ctx.restore();
    A.rr(ctx, x, y, w, h, 14); ctx.strokeStyle = primary ? '#ffe9c4' : '#ffc46b'; ctx.lineWidth = 2.2; ctx.stroke();
    A.text(ctx, label, x + w / 2, y + h / 2 + 1, Math.min(22, h * 0.42), primary ? '#3a1e08' : '#ffe9c4', 'center');
    LF.ui.buttons.push({ x: x, y: y, w: w, h: h, action: action });
  }
  function lifeBar(ctx, x, y, w, side, color) {
    A.rr(ctx, x, y, w, 20, 10); ctx.fillStyle = 'rgba(16,12,30,0.85)'; ctx.fill();
    var frac = Math.max(0, side.life / side.maxLife);
    if (frac > 0) {
      A.rr(ctx, x + 2, y + 2, (w - 4) * frac, 16, 8);
      var g = ctx.createLinearGradient(x, y, x + w, y);
      g.addColorStop(0, color); g.addColorStop(1, '#ffd166');
      ctx.fillStyle = g; ctx.fill();
    }
    A.rr(ctx, x, y, w, 20, 10); ctx.strokeStyle = 'rgba(255,233,196,0.7)'; ctx.lineWidth = 1.6; ctx.stroke();
    A.text(ctx, side.life + ' / ' + side.maxLife + ' LIFE' + (side.shield ? '   SHIELD ' + side.shield : ''), x + w / 2, y + 10.5, 13, '#ffffff', 'center');
  }
  function energyPips(ctx, x, y, side, label) {
    A.text(ctx, label, x, y, 13, '#ffe9c4', 'left');
    for (var i = 0; i < Math.max(side.maxEnergy, side.energy); i++) {
      var px = x + 72 + i * 21;
      ctx.fillStyle = i < side.energy ? '#ffd166' : 'rgba(120,110,140,0.5)';
      ctx.beginPath(); ctx.arc(px, y, 9, 0, 7); ctx.fill();
      ctx.strokeStyle = '#9a6212'; ctx.lineWidth = 1.6; ctx.stroke();
      if (i < side.energy) { ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(px - 2.5, y - 2.5, 3, 0, 7); ctx.fill(); }
    }
    A.text(ctx, side.energy + '', x + 72 + Math.max(side.maxEnergy, side.energy) * 21 + 2, y, 15, '#ffd166', 'left');
  }
  function routeStrip(ctx, G, x, y) {
    LF.HARBORS.forEach(function (harbor, i) {
      var nx = x + i * 118;
      if (i > 0) {
        ctx.strokeStyle = i <= G.harbor ? '#ffd166' : 'rgba(200,190,220,0.45)';
        ctx.lineWidth = 3; ctx.setLineDash([6, 5]);
        ctx.beginPath(); ctx.moveTo(nx - 118 + 16, y); ctx.lineTo(nx - 16, y); ctx.stroke(); ctx.setLineDash([]);
      }
      var done = i < G.harbor || (G.champion && i === 4), current = i === G.harbor;
      ctx.fillStyle = done ? '#f49b3f' : current ? '#ffd166' : 'rgba(70,58,102,0.95)';
      ctx.beginPath(); ctx.arc(nx, y, current ? 15 : 12, 0, 7); ctx.fill();
      ctx.strokeStyle = '#ffe9c4'; ctx.lineWidth = 2; ctx.stroke();
      A.drawLantern(ctx, nx, y - 1, 7.5, done || current, G.time + i);
      A.text(ctx, harbor.name, nx, y + 24, 11.5, current ? '#ffd166' : '#e8ddff', 'center');
    });
    if (G.champion) A.text(ctx, 'CHAMPION!', x + 4 * 118, y - 26, 12, '#ff9ec4', 'center');
  }
  function topBar(ctx, G, title) {
    A.panel(ctx, 10, 8, 1260, 48, 'rgba(34,24,56,0.92)');
    A.drawLantern(ctx, 40, 31, 13, true, G.time);
    A.text(ctx, title || 'LANTERNFALL DUEL', 62, 32, 19, '#ffd166', 'left');
    routeStrip(ctx, G, 420, 28);
    A.text(ctx, 'SCORE ' + G.score, 1012, 25, 16, '#ffffff', 'left');
    A.text(ctx, 'ROUND ' + (G.duel ? G.duel.round : 1) + '   ' + (LF.audio.isMuted() ? 'MUTED (M)' : 'SOUND (M)'), 1012, 45, 12, '#a8ecff', 'left');
  }
  function relicRow(ctx, G, x, y, label) {
    if (label) A.text(ctx, label, x, y - 16, 12, '#ffd166', 'left');
    if (!G.relics.length) { A.text(ctx, 'none yet — win a harbor', x, y + 4, 12, '#cfc4e8', 'left'); return; }
    G.relics.forEach(function (relic, i) {
      A.drawRelicIcon(ctx, relic, x + 18 + i * 42, y + 4, 17);
    });
  }
  // ---------------- DUEL ----------------
  function drawDuel(ctx, G) {
    var s = G.duel, harbor = s.harborDef;
    A.drawPanorama(ctx, W, H, harbor, G.time, s.event.id);
    A.drawTable(ctx, 244, 202, 792, 300);
    A.drawProps(ctx, G.time);
    topBar(ctx, G);
    // Keeper panel (left).
    A.panel(ctx, 12, 62, 220, 306);
    A.drawPortrait(ctx, s.keeper, 24, 74, 196, 148, G.time);
    A.text(ctx, s.keeper.name, 122, 238, 16.5, '#ffffff', 'center');
    A.text(ctx, s.keeper.title, 122, 258, 12, '#ffc46b', 'center');
    lifeBar(ctx, 24, 270, 196, s.rival, '#ff7a5c');
    energyPips(ctx, 24, 308, s.rival, 'ENERGY');
    wrap(ctx, s.keeper.trait, 24, 332, 196, 12, '#a8ecff', 15);
    A.text(ctx, 'Deck ' + s.rival.deck.length + ' · Discard ' + s.rival.discard.length, 24, 356, 12, '#cfc4e8', 'left');
    // Dialog bubble.
    A.panel(ctx, 12, 376, 220, 70, 'rgba(255,248,232,0.95)');
    ctx.fillStyle = 'rgba(255,248,232,0.95)';
    ctx.beginPath(); ctx.moveTo(96, 376); ctx.lineTo(112, 358); ctx.lineTo(128, 376); ctx.closePath(); ctx.fill();
    wrap(ctx, '"' + s.dialog + '"', 24, 396, 196, 13.5, '#4a2e18', 17);
    // Player panel (left bottom).
    A.panel(ctx, 12, 454, 220, 254);
    A.text(ctx, 'YOU — Lantern Keeper', 24, 478, 16, '#ffffff', 'left');
    lifeBar(ctx, 24, 492, 196, s.player, '#3ecf8e');
    energyPips(ctx, 24, 532, s.player, 'ENERGY');
    A.text(ctx, 'Deck ' + s.player.deck.length + ' · Discard ' + s.player.discard.length, 24, 560, 13, '#cfc4e8', 'left');
    A.text(ctx, 'Hand ' + s.player.hand.length + ' cards · keys 1-6', 24, 582, 12.5, '#cfc4e8', 'left');
    relicRow(ctx, G, 24, 630, 'YOUR RELICS (' + G.relics.length + '/9)');
    A.text(ctx, 'Space = end turn · M = mute', 24, 676, 12, '#a8ecff', 'left');
    wrap(ctx, harbor.name + ' — ' + harbor.note, 24, 690, 196, 11.5, '#ffc46b', 14);
    // Rival hand face-up across the top of the table.
    var rh = s.rival.hand, rw = 92, rgap = 10;
    var rtotal = rh.length * rw + (rh.length - 1) * rgap;
    rh.forEach(function (card, i) {
      var cx = 640 - rtotal / 2 + i * (rw + rgap);
      A.drawCard(ctx, card, cx, 80, rw, 128, { time: G.time, angle: (i - (rh.length - 1) / 2) * 0.022 });
      if (s.event.id === 'fog') {
        ctx.fillStyle = 'rgba(210,224,232,0.30)';
        A.rr(ctx, cx, 80, rw, 74, 12); ctx.fill();
        ctx.fillStyle = 'rgba(230,240,246,0.35)';
        ctx.beginPath(); ctx.ellipse(cx + rw / 2, 116 + Math.sin(G.time + i) * 5, rw * 0.55, 17, 0, 0, 7); ctx.fill();
      }
    });
    // 3x3 lantern grid on the felt.
    var gx = 452, gy = 234, cw = 118, ch = 76, gap = 8;
    A.text(ctx, 'HARBOR LANTERNS — lit lanterns multiply damage', 640, 222, 12.5, '#ffe9c4', 'center');
    for (var i = 0; i < 9; i++) {
      var col = i % 3, row = Math.floor(i / 3);
      var cx2 = gx + col * (cw + gap), cy2 = gy + row * (ch + gap);
      A.rr(ctx, cx2, cy2, cw, ch, 12);
      ctx.fillStyle = s.grid[i] ? 'rgba(255,170,70,0.30)' : 'rgba(14,30,44,0.55)'; ctx.fill();
      ctx.strokeStyle = s.grid[i] ? '#ffd166' : 'rgba(160,180,200,0.55)'; ctx.lineWidth = s.grid[i] ? 2.6 : 1.6; ctx.stroke();
      // Hanging post + string.
      ctx.strokeStyle = 'rgba(30,20,14,0.85)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(cx2 + 8, cy2 + 6); ctx.lineTo(cx2 + cw - 8, cy2 + 6); ctx.stroke();
      ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(cx2 + cw / 2, cy2 + 6); ctx.lineTo(cx2 + cw / 2, cy2 + 16); ctx.stroke();
      A.drawLantern(ctx, cx2 + cw / 2, cy2 + ch / 2 + 4, 27, s.grid[i], G.time + i * 0.9);
      A.text(ctx, s.grid[i] ? 'LIT' : 'SNUFFED', cx2 + cw / 2, cy2 + ch - 9, 10.5, s.grid[i] ? '#ffd166' : '#9fb7c9', 'center');
    }
    // Multiplier + event panel right of grid.
    A.panel(ctx, 852, 218, 168, 118, 'rgba(58,32,20,0.92)');
    A.text(ctx, 'DAMAGE', 936, 240, 13, '#ffc46b', 'center');
    A.text(ctx, 'x' + LF.engine.multiplier(s).toFixed(2), 936, 272, 40, '#ffffff', 'center');
    A.text(ctx, LF.engine.litCount(s) + ' of 9 lanterns lit', 936, 300, 13, '#ffe9c4', 'center');
    var hovered = G.hoverCard >= 0 ? s.player.hand[G.hoverCard] : null;
    if (hovered) {
      A.text(ctx, hovered.name.split(' ')[0] + ' hits for ' + LF.engine.damagePreview(s, hovered, s.player) + '!', 936, 322, 12.5, '#b0ffb0', 'center');
    } else {
      A.text(ctx, 'snuffed feeds rival', 936, 322, 11.5, '#ff9e9e', 'center');
    }
    A.panel(ctx, 852, 344, 168, 128, 'rgba(30,44,66,0.92)');
    A.text(ctx, s.event.name, 936, 366, 14.5, s.event.color, 'center');
    wrap(ctx, s.event.text, 936, 392, 148, 12, '#e8f4ff', 16, 'center');
    A.drawLantern(ctx, 936, 442, 15, s.event.id !== 'storm', G.time);
    // Log + relics panel (right).
    A.panel(ctx, 1044, 62, 224, 440);
    A.text(ctx, 'COMBAT LOG', 1156, 84, 15, '#ffd166', 'center');
    var ly = 112;
    s.log.slice(0, 7).forEach(function (entry) {
      ly = wrap(ctx, entry.text, 1058, ly, 196, 12, entry.color, 15) + 21;
    });
    ctx.strokeStyle = 'rgba(255,196,107,0.5)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(1058, 404); ctx.lineTo(1254, 404); ctx.stroke();
    relicRow(ctx, G, 1058, 442, 'RELICS IN PLAY');
    A.text(ctx, 'Suits: Ember Tide Gale Stone', 1058, 478, 11.5, '#cfc4e8', 'left');
    ['Ember', 'Tide', 'Gale', 'Stone'].forEach(function (suit, i) {
      A.drawGlyph(ctx, suit, 1076 + i * 48, 496, 11, LF.SUITS[suit].color);
    });
    // Player hand, large at the bottom.
    var hand = s.player.hand, pw = 124, ph = 174, pgap = 10;
    var ptotal = hand.length * pw + (hand.length - 1) * pgap;
    hand.forEach(function (card, i) {
      var cx = 640 - ptotal / 2 + i * (pw + pgap);
      var raise = (G.hoverCard === i) ? 20 : (G.selectedCard === i ? 12 : 0);
      var cy = 532 - raise;
      A.drawCard(ctx, card, cx, cy, pw, ph, {
        time: G.time, key: i + 1, selected: G.hoverCard === i || G.selectedCard === i,
        unplayable: card.cost > s.player.energy, angle: (i - (hand.length - 1) / 2) * 0.014
      });
      LF.ui.cards.push({ x: cx, y: cy, w: pw, h: ph, index: i });
    });
    A.text(ctx, 'YOUR HAND — click a card or press 1-6', 640, 518, 13, '#ffe9c4', 'center');
    // End turn + hint (right bottom).
    A.panel(ctx, 1052, 606, 208, 102, 'rgba(34,24,56,0.92)');
    button(ctx, 1052, 532, 208, 66, s.turn === 'player' ? 'END TURN ▸' : 'RIVAL PLAYING...', 'endTurn', true, G.hoverButton === 'endTurn');
    A.text(ctx, 'Energy refills + grows', 1156, 622, 12.5, '#e8ddff', 'center');
    A.text(ctx, 'Draw 2 each round', 1156, 644, 12.5, '#e8ddff', 'center');
    A.text(ctx, 'Win all 5 harbors + Champion', 1156, 666, 12.5, '#ffc46b', 'center');
    A.text(ctx, '48 cards · 6 keepers · 9 relics', 1156, 692, 11.5, '#cfc4e8', 'center');
    // Floating damage numbers.
    s.floaters = s.floaters.filter(function (f) { return G.time - f.born < 1.4; });
    s.floaters.forEach(function (f) {
      var age = G.time - f.born;
      ctx.globalAlpha = Math.max(0, 1 - age / 1.4);
      A.text(ctx, f.text, f.x, f.y - age * 46, 34, f.color, 'center');
      ctx.globalAlpha = 1;
    });
    if (s.over) {
      ctx.fillStyle = 'rgba(18,12,34,0.45)'; ctx.fillRect(0, 0, W, H);
      A.text(ctx, s.over === 'win' ? 'HARBOR WON!' : 'THE LIGHT FADES...', 640, 330, 56, s.over === 'win' ? '#ffd166' : '#cfd8dc', 'center');
      A.text(ctx, 'Click anywhere to continue', 640, 386, 20, '#ffffff', 'center');
    }
  }
  // ---------------- TITLE ----------------
  function drawTitle(ctx, G) {
    A.drawPanorama(ctx, W, H, LF.HARBORS[4], G.time, 'festival');
    ctx.fillStyle = 'rgba(24,16,44,0.30)'; ctx.fillRect(0, 0, W, H);
    // Fanned showcase cards left and right.
    var showcase = [LF.CARDS[11], LF.CARDS[23], LF.CARDS[35], LF.CARDS[47], LF.CARDS[5], LF.CARDS[41]];
    showcase.forEach(function (card, i) {
      var left = i < 3, k = i % 3;
      A.drawCard(ctx, card, left ? 36 + k * 64 : W - 196 - k * 64, 210 + Math.abs(k - 1) * 26, 150, 212, { time: G.time, angle: (k - 1) * 0.16 * (left ? 1 : -1) });
    });
    A.drawLantern(ctx, 640, 74, 30, true, G.time);
    A.text(ctx, 'LANTERNFALL', 640, 150, 84, '#ffd166', 'center');
    A.text(ctx, 'D U E L', 640, 212, 52, '#ffffff', 'center');
    A.text(ctx, 'Lit lanterns multiply damage — snuffed ones feed your rival.', 640, 256, 18, '#ffe9c4', 'center');
    // Keeper showcase row.
    LF.KEEPERS.forEach(function (keeper, i) {
      var x = 316 + i * 112;
      A.drawPortrait(ctx, keeper, x, 282, 100, 104, G.time + i);
      A.text(ctx, ['Mira', 'Bodo', 'Syl', 'Garr', 'Vesper', 'Champion'][i], x + 50, 402, 13, '#ffffff', 'center');
    });
    A.text(ctx, '6 rival keepers guard 5 harbors — then the Lanternfall Champion', 640, 428, 15, '#a8ecff', 'center');
    button(ctx, 490, 452, 300, 60, 'START VOYAGE', 'start', true, G.hoverButton === 'start');
    if (G.save && G.save.harbor > 0) button(ctx, 490, 522, 300, 48, 'CONTINUE — ' + LF.HARBORS[Math.min(4, G.save.harbor)].name, 'continue', false, G.hoverButton === 'continue');
    button(ctx, 490, G.save && G.save.harbor > 0 ? 578 : 522, 300, 48, G.howto ? 'HIDE HOW TO PLAY' : 'HOW TO PLAY', 'howto', false, G.hoverButton === 'howto');
    if (G.howto) {
      A.panel(ctx, 330, 96, 620, 330, 'rgba(30,22,52,0.96)');
      A.text(ctx, 'HOW TO PLAY', 640, 128, 26, '#ffd166', 'center');
      var lines = [
        'You and the keeper share a 3x3 grid of harbor lanterns.',
        'Play cards with energy (click or keys 1-6). Damage is',
        'multiplied by 1 + 0.25 for every lit lantern (cap x3).',
        'Card effects light or snuff lanterns, draw, heal, shield,',
        'splash by rows, combo on matching suits and more.',
        'Snuffed lanterns feed the rival energy and life — careful!',
        'End your turn with the button or Space. The rival then plays.',
        'Win 5 harbors, draft 1 of 3 relics between duels, then face',
        'the Lanternfall Champion. Storm, Festival and Fog rounds',
        'change the rules. M toggles sound. Progress auto-saves.'
      ];
      lines.forEach(function (line, i) { A.text(ctx, line, 640, 166 + i * 25, 16.5, '#f2e8ff', 'center'); });
    }
    A.panel(ctx, 240, 640, 800, 56, 'rgba(34,24,56,0.92)');
    A.text(ctx, '48 named cards · 4 suits · 6 keepers · 5 harbors · 9 relics · 3 events', 640, 662, 17, '#ffe9c4', 'center');
    A.text(ctx, LF.HARBORS.map(function (h) { return h.name; }).join('  →  ') + '  →  Champion', 640, 686, 14, '#a8ecff', 'center');
  }
  // ---------------- RELIC DRAFT ----------------
  function drawDraft(ctx, G) {
    A.drawPanorama(ctx, W, H, LF.HARBORS[Math.min(4, G.harbor)], G.time, 'festival');
    ctx.fillStyle = 'rgba(24,16,44,0.38)'; ctx.fillRect(0, 0, W, H);
    topBar(ctx, G, 'HARBOR WON!');
    A.text(ctx, 'CHOOSE A RELIC', 640, 116, 48, '#ffd166', 'center');
    A.text(ctx, 'The harbor folk press a gift into your hands. Pick 1 of 3 — it works for the rest of the voyage.', 640, 156, 17, '#ffe9c4', 'center');
    G.draft.forEach(function (relic, i) {
      var x = 250 + i * 290, y = 196, hover = G.hoverDraft === i;
      A.panel(ctx, x, y - (hover ? 12 : 0), 240, 330, hover ? 'rgba(74,50,110,0.97)' : 'rgba(42,30,70,0.95)');
      A.drawLantern(ctx, x + 120, y + 52 - (hover ? 12 : 0), 26, true, G.time + i * 1.4);
      A.drawRelicIcon(ctx, relic, x + 120, y + 128 - (hover ? 12 : 0), 44);
      A.text(ctx, relic.name, x + 120, y + 206 - (hover ? 12 : 0), 22, '#ffffff', 'center');
      wrap(ctx, relic.text, x + 120, y + 244 - (hover ? 12 : 0), 200, 15.5, '#a8ecff', 21, 'center');
      A.text(ctx, 'Press ' + (i + 1) + ' or click', x + 120, y + 306 - (hover ? 12 : 0), 13, '#ffc46b', 'center');
      LF.ui.buttons.push({ x: x, y: y - 12, w: 240, h: 342, action: 'draft' + i });
    });
    A.panel(ctx, 340, 560, 600, 104, 'rgba(34,24,56,0.92)');
    relicRow(ctx, G, 380, 612, 'RELICS YOU CARRY (' + G.relics.length + '/9)');
    A.text(ctx, 'Next: ' + (G.championNext ? 'The Lanternfall Champion awaits!' : LF.HARBORS[G.harbor].name + ' — ' + LF.KEEPERS[LF.HARBORS[G.harbor].keeper].name), 640, 644, 16, '#ffe9c4', 'center');
  }
  // ---------------- WIN / LOSS ----------------
  function scoreGraph(ctx, G, x, y, w, h) {
    A.panel(ctx, x, y, w, h, 'rgba(30,22,52,0.94)');
    A.text(ctx, 'SCORE BY HARBOR', x + w / 2, y + 26, 16, '#ffd166', 'center');
    var scores = G.harborScores.slice();
    while (scores.length < 5) scores.push(0);
    var max = Math.max.apply(null, scores.concat([400]));
    var base = y + h - 44, top = y + 92;
    ctx.strokeStyle = 'rgba(255,233,196,0.5)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(x + 34, base); ctx.lineTo(x + w - 20, base); ctx.stroke();
    scores.forEach(function (score, i) {
      var bw = (w - 90) / 5, bx = x + 44 + i * bw;
      var bh = score ? Math.max(10, (base - top) * score / max) : 4;
      var g = ctx.createLinearGradient(0, base - bh, 0, base);
      g.addColorStop(0, '#ffd166'); g.addColorStop(1, '#e06a2c');
      A.rr(ctx, bx + 8, base - bh, bw - 26, bh, 6); ctx.fillStyle = score ? g : 'rgba(120,110,140,0.5)'; ctx.fill();
      A.drawLantern(ctx, bx + bw / 2 - 5, base - bh - 20, 10, score > 0, G.time + i);
      A.text(ctx, score ? String(score) : '—', bx + bw / 2 - 5, base - bh - 42, 14, '#ffffff', 'center');
      A.text(ctx, LF.HARBORS[i].name, bx + bw / 2 - 5, base + 18, 12.5, '#e8ddff', 'center');
    });
  }
  function drawEnd(ctx, G, won) {
    A.drawPanorama(ctx, W, H, LF.HARBORS[4], G.time, won ? 'festival' : 'fog');
    ctx.fillStyle = won ? 'rgba(24,16,44,0.28)' : 'rgba(16,20,34,0.55)'; ctx.fillRect(0, 0, W, H);
    if (won) {
      // Trophy: golden cup with a lit lantern at its heart.
      ctx.save(); ctx.translate(300, 300);
      var glow = ctx.createRadialGradient(0, -30, 10, 0, -30, 190);
      glow.addColorStop(0, 'rgba(255,209,102,0.55)'); glow.addColorStop(1, 'rgba(255,209,102,0)');
      ctx.fillStyle = glow; ctx.fillRect(-200, -230, 400, 400);
      ctx.fillStyle = '#f4c542'; ctx.strokeStyle = '#9a6212'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-86, -120); ctx.lineTo(86, -120); ctx.quadraticCurveTo(80, -10, 26, 26);
      ctx.lineTo(26, 62); ctx.lineTo(-26, 62); ctx.lineTo(-26, 26); ctx.quadraticCurveTo(-80, -10, -86, -120); ctx.fill(); ctx.stroke();
      ctx.lineWidth = 13; ctx.strokeStyle = '#f4c542';
      ctx.beginPath(); ctx.arc(-104, -84, 34, Math.PI * 0.5, Math.PI * 1.55); ctx.stroke();
      ctx.beginPath(); ctx.arc(104, -84, 34, -Math.PI * 0.55, Math.PI * 0.5); ctx.stroke();
      ctx.fillStyle = '#9a6212'; ctx.fillRect(-58, 62, 116, 20);
      ctx.fillStyle = '#5a3418'; ctx.fillRect(-76, 82, 152, 26);
      A.drawLantern(ctx, 0, -66, 34, true, G.time);
      ctx.restore();
      A.text(ctx, 'CHAMPION OF LANTERNFALL!', 760, 120, 46, '#ffd166', 'center');
      A.text(ctx, 'Every harbor blazes. The ninth bell rings your name across the water.', 760, 162, 18, '#ffe9c4', 'center');
      LF.KEEPERS.forEach(function (keeper, i) {
        A.drawPortrait(ctx, keeper, 540 + i * 76, 190, 68, 72, G.time + i);
      });
    } else {
      A.drawLantern(ctx, 300, 290, 74, false, G.time);
      ctx.strokeStyle = 'rgba(200,214,226,0.5)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      for (var i = 0; i < 3; i++) {
        ctx.beginPath();
        var sx = 282 + i * 20, sy = 196 - ((G.time * 18 + i * 22) % 56);
        ctx.moveTo(sx, sy + 26); ctx.quadraticCurveTo(sx + 12, sy + 12, sx + 2, sy); ctx.stroke();
      }
      A.text(ctx, 'THE LIGHT FADES...', 760, 120, 48, '#cfd8dc', 'center');
      A.text(ctx, (G.duel ? G.duel.keeper.name : 'The keeper') + ' snuffs your last lantern at ' + LF.HARBORS[G.harbor].name + '.', 760, 162, 18, '#e8ddff', 'center');
      A.text(ctx, 'But harbor folk always relight. The voyage can begin again.', 760, 190, 16, '#a8ecff', 'center');
      if (G.duel) A.drawPortrait(ctx, G.duel.keeper, 716, 204, 88, 92, G.time);
    }
    // Stats panel.
    A.panel(ctx, 500, 300, 520, 132, 'rgba(34,24,56,0.94)');
    A.text(ctx, 'VOYAGE STATS', 760, 326, 17, '#ffd166', 'center');
    A.text(ctx, 'Final score: ' + G.score, 540, 356, 17, '#ffffff', 'left');
    A.text(ctx, 'Harbors won: ' + G.harborScores.length + ' / 5' + (won ? ' + Champion' : ''), 540, 384, 16, '#e8ddff', 'left');
    A.text(ctx, 'Relics carried: ' + G.relics.length + ' / 9', 540, 410, 16, '#e8ddff', 'left');
    relicRow(ctx, G, 800, 396, '');
    scoreGraph(ctx, G, 500, 448, 520, 196);
    button(ctx, 120, 470, 300, 62, won ? 'PLAY AGAIN' : 'RETRY VOYAGE', 'start', true, G.hoverButton === 'start');
    button(ctx, 120, 546, 300, 52, 'TITLE SCREEN', 'title', false, G.hoverButton === 'title');
    A.text(ctx, '48 cards · 6 keepers · 5 harbors · 9 relics · 3 events', 270, 640, 14, '#ffe9c4', 'center');
    A.text(ctx, won ? 'The lanterns remember you.' : 'Relight, keeper. Relight.', 270, 668, 15, '#a8ecff', 'center');
  }
  LF.screens = {
    drawDuel: drawDuel, drawTitle: drawTitle, drawDraft: drawDraft,
    drawWin: function (ctx, G) { drawEnd(ctx, G, true); },
    drawLoss: function (ctx, G) { drawEnd(ctx, G, false); },
    wrap: wrap
  };
})();
