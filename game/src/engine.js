// Lanternfall Duel — duel state, lantern-grid rules, rival AI, turn flow.
window.LF = window.LF || {};
(function () {
  'use strict';
  function mulberry(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hasRelic(state, kind) {
    return state.relics.some(function (r) { return r.kind === kind; });
  }
  function litCount(state) { return state.grid.filter(Boolean).length; }
  function multiplier(state) {
    var per = hasRelic(state, 'lens') ? 0.35 : 0.25;
    return Math.min(3, 1 + per * litCount(state));
  }
  function log(state, text, color) {
    state.log.unshift({ text: text, color: color || '#ffe9c4' });
    if (state.log.length > 7) state.log.pop();
  }
  function floatText(state, text, x, y, color) {
    state.floaters.push({ text: text, x: x, y: y, color: color, born: state.time });
  }
  function makeSide(life) {
    return { life: life, maxLife: life, shield: 0, energy: 3, maxEnergy: 3, hand: [], deck: [], discard: [], lastSuit: null, phoenixUsed: false };
  }
  function drawCards(state, side, n) {
    for (var i = 0; i < n; i++) {
      if (!side.deck.length && side.discard.length) {
        side.deck = LF.shuffle(side.discard.splice(0), state.rng);
      }
      if (side.deck.length && side.hand.length < 8) side.hand.push(side.deck.pop());
    }
  }
  // harborIndex 0..4, champion=true for the 6th keeper at the final harbor.
  function newDuel(opts) {
    var harbor = LF.HARBORS[opts.harbor];
    var keeper = LF.KEEPERS[opts.champion ? 5 : harbor.keeper];
    var rng = mulberry(opts.seed || 12345);
    var event = opts.event || LF.EVENTS[Math.floor(rng() * LF.EVENTS.length)];
    var state = {
      harbor: opts.harbor, champion: !!opts.champion, keeper: keeper, harborDef: harbor,
      event: event, rng: rng, round: 1, turn: 'player', score: opts.score || 0,
      harborScores: opts.harborScores || [], relics: opts.relics || [],
      grid: [false, false, false, false, false, false, false, false, false],
      log: [], floaters: [], time: 0, over: null, dialog: keeper.dialog[0],
      player: makeSide(30 + (hasRelic({ relics: opts.relics || [] }, 'heart') ? 8 : 0)),
      rival: makeSide(keeper.life)
    };
    state.player.deck = LF.buildDeck(rng, null);
    state.rival.deck = LF.buildDeck(rng, keeper.suit);
    if (hasRelic(state, 'shield')) state.player.shield = 6;
    if (keeper.traitKind === 'startShield') state.rival.shield = 8;
    if (keeper.traitKind === 'champion') { state.rival.maxEnergy = 4; state.grid[0] = state.grid[1] = state.grid[2] = true; }
    if (event.id === 'festival') state.grid = state.grid.map(function () { return true; });
    if (event.id === 'storm') state.grid[4] = true;
    drawCards(state, state.player, 5);
    drawCards(state, state.rival, 5);
    log(state, keeper.name + ' awaits at ' + harbor.name + '.', '#ffd166');
    log(state, event.name + ': ' + event.text, event.color);
    log(state, 'Light lanterns to multiply your damage!', '#a8ecff');
    return state;
  }
  function lightLanterns(state, n, who) {
    var dark = [];
    state.grid.forEach(function (lit, i) { if (!lit) dark.push(i); });
    LF.shuffle(dark, state.rng);
    var done = 0;
    for (var i = 0; i < Math.min(n, dark.length); i++) { state.grid[dark[i]] = true; done++; }
    if (done) { log(state, who + ' lit ' + done + ' lantern' + (done > 1 ? 's' : '') + ' (' + litCount(state) + '/9 lit, x' + multiplier(state).toFixed(2) + ')', '#ffc46b'); LF.audio.sfx('light'); }
    return done;
  }
  function snuffLanterns(state, n, who, feedsRival) {
    var lit = [];
    state.grid.forEach(function (on, i) { if (on) lit.push(i); });
    LF.shuffle(lit, state.rng);
    var done = 0;
    for (var i = 0; i < Math.min(n, lit.length); i++) { state.grid[lit[i]] = false; done++; }
    if (done) {
      log(state, who + ' snuffed ' + done + ' lantern' + (done > 1 ? 's' : '') + ' (' + litCount(state) + '/9 lit)', '#9fb7c9');
      LF.audio.sfx('snuff');
      // Snuffed lanterns feed the opponent of the snuffing side.
      if (feedsRival && !hasRelic(state, 'fogbell')) {
        state.rival.energy = Math.min(8, state.rival.energy + done);
        state.rival.life = Math.min(state.rival.maxLife, state.rival.life + done);
        log(state, 'Snuffed smoke feeds ' + state.keeper.name.split(' ')[0] + ': +' + done + ' energy, +' + done + ' life', '#ff9e9e');
      } else if (!feedsRival) {
        state.player.energy = Math.min(8, state.player.energy + done);
        log(state, 'Snuffed smoke feeds you: +' + done + ' energy', '#b0ffb0');
      }
    }
    return done;
  }
  function damage(state, target, amount, label) {
    var blocked = Math.min(target.shield, amount);
    target.shield -= blocked;
    var dealt = amount - blocked;
    target.life -= dealt;
    if (dealt > 0) LF.audio.sfx('hit');
    log(state, label + ' for ' + amount + (blocked ? ' (' + blocked + ' blocked)' : '') + ' damage', dealt ? '#ffb35c' : '#cfd8dc');
    checkEnd(state);
    return dealt;
  }
  function checkEnd(state) {
    if (state.over) return;
    if (state.rival.life <= 0) {
      state.rival.life = 0; state.over = 'win';
      state.score += 300 + state.player.life * 10 + litCount(state) * 25;
      log(state, 'The harbor lights blaze for you!', '#ffd166');
      LF.audio.sfx('win');
    } else if (state.player.life <= 0) {
      if (hasRelic(state, 'phoenix') && !state.player.phoenixUsed) {
        state.player.phoenixUsed = true; state.player.life = 1;
        log(state, 'Phoenix Wick flares — you survive at 1 life!', '#ffc46b');
        return;
      }
      state.player.life = 0; state.over = 'loss';
      log(state, 'Your last lantern gutters out...', '#9fb7c9');
      LF.audio.sfx('lose');
    }
  }
  // Play a card from a side's hand. Returns true if it was playable.
  function playCard(state, sideName, handIndex) {
    if (state.over) return false;
    var side = state[sideName], foe = sideName === 'player' ? state.rival : state.player;
    var card = side.hand[handIndex];
    if (!card || card.cost > side.energy) return false;
    side.hand.splice(handIndex, 1);
    side.energy -= card.cost;
    side.discard.push(card);
    var who = sideName === 'player' ? 'You' : state.keeper.name.split(' ')[0];
    var mult = multiplier(state);
    var dmg = Math.round(card.value * mult);
    if (card.effect === 'combo' && side.lastSuit === card.suit) dmg += 4;
    if (card.effect === 'splash') {
      var bestRow = 0;
      for (var r = 0; r < 3; r++) bestRow = Math.max(bestRow, [0, 1, 2].filter(function (c) { return state.grid[r * 3 + c]; }).length);
      dmg += bestRow * 2;
    }
    LF.audio.sfx('play');
    log(state, who + ' played ' + card.name + ' (' + card.suit + ' ' + card.value + ' x' + mult.toFixed(2) + ')', LF.SUITS[card.suit].glow);
    if (sideName === 'player' && hasRelic(state, 'glove') && !state.gloveUsed) {
      state.gloveUsed = true; lightLanterns(state, 1, 'Ember Glove');
    }
    damage(state, foe, dmg, card.name + ' hits ' + (sideName === 'player' ? state.keeper.name.split(' ')[0] : 'you'));
    floatText(state, '-' + dmg, sideName === 'player' ? 150 : 1130, sideName === 'player' ? 150 : 600, '#ff8a5c');
    if (state.over) { side.lastSuit = card.suit; return true; }
    switch (card.effect) {
      case 'light': lightLanterns(state, 1, who); break;
      case 'light2': lightLanterns(state, 2, who); break;
      case 'snuff': snuffLanterns(state, 1, who, sideName === 'player'); break;
      case 'snuff2': snuffLanterns(state, 2, who, sideName === 'player'); break;
      case 'draw': drawCards(state, side, 1); LF.audio.sfx('draw'); break;
      case 'draw2': drawCards(state, side, 2); LF.audio.sfx('draw'); break;
      case 'heal': side.life = Math.min(side.maxLife, side.life + 4); LF.audio.sfx('heal'); log(state, who + ' healed 4 life', '#b0ffb0'); break;
      case 'shield': side.shield += 4; log(state, who + ' gained 4 shield', '#a8ecff'); break;
      case 'energy': side.energy = Math.min(8, side.energy + 1); log(state, who + ' gained 1 energy', '#ffe9c4'); break;
      case 'nova': lightLanterns(state, 9, who); side.life = Math.min(side.maxLife, side.life + 3); break;
    }
    if (sideName === 'rival' && state.keeper.traitKind === 'healOnSuit' && card.suit === 'Tide') {
      side.life = Math.min(side.maxLife, side.life + 2);
      log(state, 'Brine Blessing heals ' + who + ' for 2', '#a8ecff');
    }
    if (sideName === 'player') state.score += dmg * 2 + (card.effect.indexOf('light') === 0 ? 15 : 0);
    side.lastSuit = card.suit;
    return true;
  }
  function startTurn(state, sideName) {
    var side = state[sideName];
    side.maxEnergy = Math.min(6, 3 + Math.floor((state.round - 1) / 2) + (sideName === 'rival' && state.keeper.traitKind === 'champion' ? 1 : 0));
    side.energy = side.maxEnergy + (sideName === 'player' && hasRelic(state, 'energy') ? 1 : 0);
    side.shield = Math.floor(side.shield / 2);
    var draws = 2 + (sideName === 'player' && hasRelic(state, 'draw') ? 1 : 0) + (sideName === 'rival' && state.keeper.traitKind === 'extraDraw' ? 1 : 0);
    drawCards(state, side, draws);
    if (sideName === 'player') {
      state.gloveUsed = false;
      if (hasRelic(state, 'regen')) state.player.life = Math.min(state.player.maxLife, state.player.life + 2);
    }
    if (state.event.id === 'storm') snuffLanterns(state, 1, 'The storm', sideName === 'player');
    if (sideName === 'rival' && state.keeper.traitKind === 'lightEachTurn') lightLanterns(state, 1, state.keeper.name.split(' ')[0]);
  }
  // Rival AI: heal when hurt, light when grid is dark, else biggest damage.
  function rivalTurn(state) {
    var side = state.rival, guard = 0;
    while (!state.over && guard++ < 8) {
      var playable = side.hand.map(function (c, i) { return { c: c, i: i }; }).filter(function (x) { return x.c.cost <= side.energy; });
      if (!playable.length) break;
      playable.sort(function (a, b) { return scoreCard(state, b.c) - scoreCard(state, a.c); });
      if (!playCard(state, 'rival', playable[0].i)) break;
      if (state.keeper.traitKind === 'doubleSnuff' && state.rng() < 0.5) snuffLanterns(state, 1, state.keeper.name.split(' ')[0], false);
    }
    state.dialog = state.keeper.dialog[Math.floor(state.rng() * state.keeper.dialog.length)];
  }
  function scoreCard(state, card) {
    var s = card.value;
    if (state.rival.life < state.rival.maxLife * 0.4 && card.effect === 'heal') s += 12;
    if (litCount(state) <= 2 && card.effect.indexOf('light') === 0) s += 8;
    if (litCount(state) >= 6 && card.effect.indexOf('snuff') === 0) s += 6;
    if (card.effect === 'draw' || card.effect === 'draw2') s += 3;
    if (card.suit === state.keeper.suit) s += 2;
    return s - card.cost;
  }
  function endPlayerTurn(state) {
    if (state.over || state.turn !== 'player') return;
    state.turn = 'rival';
    startTurn(state, 'rival');
    rivalTurn(state);
    if (state.over) return;
    state.round++;
    state.turn = 'player';
    startTurn(state, 'player');
    log(state, '— Round ' + state.round + ': your turn (' + litCount(state) + '/9 lit, x' + multiplier(state).toFixed(2) + ') —', '#ffd166');
  }
  // Damage a card would deal right now (for hover previews in the HUD).
  function damagePreview(state, card, side) {
    var dmg = Math.round(card.value * multiplier(state));
    if (card.effect === 'combo' && side && side.lastSuit === card.suit) dmg += 4;
    return dmg;
  }
  LF.engine = { mulberry: mulberry, newDuel: newDuel, playCard: playCard, endPlayerTurn: endPlayerTurn, litCount: litCount, multiplier: multiplier, drawCards: drawCards, log: log, hasRelic: hasRelic, damagePreview: damagePreview };
})();
