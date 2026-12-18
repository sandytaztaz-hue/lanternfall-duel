// Lanternfall Duel — boot, input (mouse + keyboard), game loop, shot modes.
(function () {
  'use strict';
  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');
  var W = 1280, H = 720;
  function fitCanvas() {
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  fitCanvas();
  window.addEventListener('resize', fitCanvas);

  var SAVE_KEY = 'lanternfall-duel-save-v1';
  function loadSave() {
    try { return JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); } catch (e) { return null; }
  }
  function storeSave() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({
        harbor: G.harbor, champion: G.champion, score: G.score,
        harborScores: G.harborScores, relics: G.relics.map(function (r) { return r.id; }),
        wins: (G.save && G.save.wins || 0)
      }));
      G.save = loadSave();
    } catch (e) { /* private mode: play on without saving */ }
  }
  var G = {
    screen: 'title', time: 0, harbor: 0, champion: false, championNext: false,
    score: 0, harborScores: [], relics: [], duel: null, draft: [],
    hoverCard: -1, selectedCard: -1, hoverButton: null, hoverDraft: -1,
    howto: false, save: loadSave(), scoreAtDuelStart: 0, seed: (Date.now() % 100000) + 7
  };
  function nextSeed() { G.seed = (G.seed * 48271) % 2147483647; return G.seed; }
  function startDuel() {
    G.duel = LF.engine.newDuel({
      harbor: G.harbor, champion: G.champion, seed: nextSeed(),
      relics: G.relics, score: G.score, harborScores: G.harborScores
    });
    G.scoreAtDuelStart = G.score;
    G.screen = 'duel'; G.hoverCard = -1; G.selectedCard = -1;
    storeSave();
  }
  function startVoyage() {
    G.harbor = 0; G.champion = false; G.championNext = false;
    G.score = 0; G.harborScores = []; G.relics = []; G.howto = false;
    startDuel();
  }
  function continueVoyage() {
    var s = G.save; if (!s) return startVoyage();
    G.harbor = Math.min(4, s.harbor || 0); G.champion = !!s.champion;
    G.score = s.score || 0; G.harborScores = s.harborScores || [];
    G.relics = (s.relics || []).map(function (id) {
      return LF.RELICS.filter(function (r) { return r.id === id; })[0];
    }).filter(Boolean);
    startDuel();
  }
  function offerDraft() {
    var pool = LF.RELICS.filter(function (r) {
      return !G.relics.some(function (owned) { return owned.id === r.id; });
    });
    if (pool.length < 3) pool = LF.RELICS.slice();
    LF.shuffle(pool, LF.engine.mulberry(nextSeed()));
    G.draft = pool.slice(0, 3);
    G.screen = 'draft';
  }
  function duelFinished() {
    var s = G.duel;
    G.score = s.score;
    if (s.over === 'loss') { G.screen = 'loss'; storeSave(); return; }
    var earned = Math.max(0, G.score - G.scoreAtDuelStart);
    if (G.champion) {
      G.harborScores[4] = (G.harborScores[4] || 0) + earned;
      G.screen = 'win';
      try {
        var save = loadSave() || {}; save.wins = (save.wins || 0) + 1; save.harbor = 0;
        localStorage.setItem(SAVE_KEY, JSON.stringify(save)); G.save = save;
      } catch (e) {}
      return;
    }
    G.harborScores[G.harbor] = earned;
    if (G.harbor < 4) { G.harbor++; G.championNext = false; }
    else { G.championNext = true; }
    offerDraft();
    storeSave();
  }
  function pickRelic(i) {
    var relic = G.draft[i]; if (!relic) return;
    if (!G.relics.some(function (r) { return r.id === relic.id; })) G.relics.push(relic);
    LF.audio.sfx('win');
    if (G.championNext) { G.champion = true; G.championNext = false; }
    startDuel();
  }
  function playHandCard(i) {
    if (G.screen !== 'duel' || !G.duel || G.duel.over) return;
    G.selectedCard = i;
    if (LF.engine.playCard(G.duel, 'player', i)) {
      G.score = G.duel.score; G.hoverCard = -1;
    } else {
      LF.audio.sfx('snuff');
    }
  }
  function endTurn() {
    if (G.screen !== 'duel' || !G.duel || G.duel.over) return;
    LF.engine.endPlayerTurn(G.duel);
    G.score = G.duel.score; G.hoverCard = -1; G.selectedCard = -1;
  }
  function handleAction(action) {
    LF.audio.ensure(); LF.audio.sfx('click');
    if (action === 'start') startVoyage();
    else if (action === 'continue') continueVoyage();
    else if (action === 'howto') G.howto = !G.howto;
    else if (action === 'title') { G.screen = 'title'; G.howto = false; }
    else if (action === 'endTurn') endTurn();
    else if (action.indexOf('draft') === 0) pickRelic(Number(action.slice(5)));
  }
  function toGameCoords(evt) {
    var rect = canvas.getBoundingClientRect();
    return { x: (evt.clientX - rect.left) * W / rect.width, y: (evt.clientY - rect.top) * H / rect.height };
  }
  function hit(list, p) {
    for (var i = list.length - 1; i >= 0; i--) {
      var r = list[i];
      if (p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h) return r;
    }
    return null;
  }
  canvas.addEventListener('pointermove', function (evt) {
    var p = toGameCoords(evt);
    var card = hit(LF.ui.cards, p);
    G.hoverCard = card ? card.index : -1;
    var btn = hit(LF.ui.buttons, p);
    G.hoverButton = btn ? btn.action : null;
    G.hoverDraft = btn && btn.action.indexOf('draft') === 0 ? Number(btn.action.slice(5)) : -1;
    canvas.style.cursor = (card || btn) ? 'pointer' : 'default';
  });
  canvas.addEventListener('pointerdown', function (evt) {
    LF.audio.ensure();
    var p = toGameCoords(evt);
    if (G.screen === 'duel' && G.duel && G.duel.over) { duelFinished(); return; }
    var btn = hit(LF.ui.buttons, p);
    if (btn) { handleAction(btn.action); return; }
    var card = hit(LF.ui.cards, p);
    if (card) playHandCard(card.index);
  });
  window.addEventListener('keydown', function (evt) {
    LF.audio.ensure();
    var key = evt.key.toLowerCase();
    if (key === 'm') { LF.audio.toggleMute(); return; }
    if (G.screen === 'duel') {
      if (G.duel && G.duel.over) { duelFinished(); return; }
      if (key >= '1' && key <= '6') playHandCard(Number(key) - 1);
      else if (key === ' ' || key === 'enter') { evt.preventDefault(); endTurn(); }
    } else if (G.screen === 'draft') {
      if (key >= '1' && key <= '3') pickRelic(Number(key) - 1);
    } else if (G.screen === 'title') {
      if (key === 'enter' || key === ' ') startVoyage();
      else if (key === 'h') G.howto = !G.howto;
    } else if (G.screen === 'win' || G.screen === 'loss') {
      if (key === 'enter' || key === ' ') startVoyage();
    }
  });
  // Deterministic showcase states for screenshots (?shot=cover|title|win|loss).
  function setupShot(name) {
    G.seed = 20261218;
    if (name === 'title') { G.screen = 'title'; G.save = { harbor: 2, wins: 1 }; return; }
    if (name === 'win' || name === 'loss') {
      G.harbor = name === 'win' ? 4 : 3;
      G.champion = name === 'win';
      G.harborScores = name === 'win' ? [820, 940, 1105, 1260, 1980] : [760, 905, 1010];
      G.score = G.harborScores.reduce(function (a, b) { return a + b; }, 0);
      G.relics = LF.RELICS.slice(0, name === 'win' ? 5 : 3);
      G.duel = LF.engine.newDuel({ harbor: G.harbor, champion: G.champion, seed: 4242, relics: G.relics, score: G.score });
      G.screen = name;
      return;
    }
    // Cover: a rich mid-duel at Lanternfall, Festival round, 6 lanterns lit.
    G.harbor = 4; G.champion = false;
    G.relics = [LF.RELICS[4], LF.RELICS[5], LF.RELICS[2]]; // Ember Glove, Coin Purse, Storm Kite
    G.harborScores = [820, 940, 1105, 1260];
    G.score = 4125;
    var s = LF.engine.newDuel({
      harbor: 4, champion: false, seed: 987654, relics: G.relics, score: G.score,
      event: LF.EVENTS[1]
    });
    s.grid = [true, true, false, true, true, true, false, true, false];
    s.round = 6;
    s.player.life = 23; s.player.shield = 4; s.player.energy = 5; s.player.maxEnergy = 5;
    s.rival.life = 27; s.rival.shield = 6; s.rival.energy = 4; s.rival.maxEnergy = 5;
    s.dialog = 'Darling, darkness is just unlit velvet.';
    var pick = function (suitIdx, rank) { return Object.assign({}, LF.CARDS[suitIdx * 12 + rank - 1]); };
    s.player.hand = [pick(0, 11), pick(1, 8), pick(2, 6), pick(3, 9), pick(0, 4), pick(1, 12)];
    s.rival.hand = [pick(3, 10), pick(0, 7), pick(1, 5), pick(2, 9), pick(3, 3)];
    s.log = [
      { text: 'You played Ember Leviathan (Ember 9 x2.50)', color: '#ffc46b' },
      { text: 'Ember Leviathan hits Vesper for 23 (6 blocked) damage', color: '#ffb35c' },
      { text: 'Ember Glove lit 1 lantern (6/9 lit, x2.50)', color: '#ffc46b' },
      { text: 'Vesper played Tempest Reel (Gale 7 x2.25)', color: '#d8ffb0' },
      { text: 'Vesper snuffed 1 lantern (5/9 lit)', color: '#9fb7c9' },
      { text: 'Snuffed smoke feeds you: +1 energy', color: '#b0ffb0' },
      { text: 'FESTIVAL ROUND: every lantern starts lit', color: '#ffd166' }
    ];
    s.floaters = [{ text: '-23', x: 150, y: 150, color: '#ff8a5c', born: 0 }];
    G.duel = s; G.screen = 'duel'; G.hoverCard = 0;
  }
  var shot = new URLSearchParams(window.location.search).get('shot');
  if (shot) setupShot(shot);
  var last = performance.now();
  function frame(now) {
    G.time += Math.min(0.05, (now - last) / 1000); last = now;
    if (shot) G.time = 2.35; // frozen, flattering moment for screenshots
    LF.ui.buttons = []; LF.ui.cards = [];
    if (G.screen === 'title') LF.screens.drawTitle(ctx, G);
    else if (G.screen === 'duel') LF.screens.drawDuel(ctx, G);
    else if (G.screen === 'draft') LF.screens.drawDraft(ctx, G);
    else if (G.screen === 'win') LF.screens.drawWin(ctx, G);
    else if (G.screen === 'loss') LF.screens.drawLoss(ctx, G);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  window.LF.game = G;
})();
