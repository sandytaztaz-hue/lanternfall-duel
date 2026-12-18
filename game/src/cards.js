// Lanternfall Duel — the 48 named cards: 4 suits x 12 ranks.
window.LF = window.LF || {};
(function () {
  'use strict';
  var SUITS = {
    Ember: { color: '#ff7a2f', deep: '#8f2d12', glow: '#ffc46b', glyph: 'flame' },
    Tide:  { color: '#2fb7c9', deep: '#14586e', glow: '#a8ecff', glyph: 'wave' },
    Gale:  { color: '#7ed957', deep: '#2e6b34', glow: '#d8ffb0', glyph: 'swirl' },
    Stone: { color: '#c9a2ff', deep: '#54357e', glow: '#ecd9ff', glyph: 'peak' }
  };
  // Twelve harbor-flavoured names per suit, weakest to mightiest.
  var NAMES = {
    Ember: ['Cinder Wick', 'Dockside Spark', 'Brazier Kiss', 'Oilskin Flare', 'Forge Bellows', 'Signal Pyre', 'Copper Furnace', 'Harbor Wildfire', 'Phoenix Mooring', 'Sunken Sun', 'Ember Leviathan', 'The First Lantern'],
    Tide: ['Puddle Mirror', 'Minnow Dart', 'Salt Spray', 'Tidepool Charm', 'Harbor Current', 'Moonlit Wake', 'Coral Bell', 'Riptide Waltz', 'Whale Song', 'Drowned Cathedral', 'The Ninth Wave', 'Ocean Heart'],
    Gale: ['Paper Kite', 'Wharf Whistle', 'Sail Snap', 'Gull Feather', 'Trade Wind', 'Storm Petrel', 'Cyclone Reel', 'Sky Lantern Fleet', 'Tempest Reel', 'Aurora Squall', 'Heaven Gale', 'Breath of Dawn'],
    Stone: ['Pebble Skip', 'Barnacle Shield', 'Quay Stone', 'Anchor Chain', 'Granite Buoy', 'Lighthouse Base', 'Obsidian Keel', 'Mountain Harbor', 'Titan Breakwater', 'Heart of the Reef', 'World Anchor', 'The Immovable Light']
  };
  // Effect cycle so every suit mixes lighting, snuffing and support.
  var EFFECTS = [
    { kind: 'light',  text: 'Light 1 lantern' },
    { kind: 'draw',   text: 'Draw 1 card' },
    { kind: 'snuff',  text: 'Snuff 1 lantern' },
    { kind: 'shield', text: 'Gain 4 shield' },
    { kind: 'combo',  text: 'Combo: +4 if suit matches last' },
    { kind: 'heal',   text: 'Heal 4 life' },
    { kind: 'light2', text: 'Light 2 lanterns' },
    { kind: 'splash', text: 'Splash: +1 per lit in a row' },
    { kind: 'energy', text: 'Gain 1 energy' },
    { kind: 'snuff2', text: 'Snuff 2 lanterns' },
    { kind: 'draw2',  text: 'Draw 2 cards' },
    { kind: 'nova',   text: 'Light all + heal 3' }
  ];
  function rarity(rank) {
    if (rank >= 11) return 'Legendary';
    if (rank >= 9) return 'Epic';
    if (rank >= 6) return 'Rare';
    if (rank >= 3) return 'Uncommon';
    return 'Common';
  }
  var CARDS = [];
  Object.keys(NAMES).forEach(function (suit) {
    NAMES[suit].forEach(function (name, i) {
      var rank = i + 1;
      var eff = EFFECTS[i];
      CARDS.push({
        id: suit.toLowerCase() + '-' + rank,
        name: name, suit: suit, rank: rank,
        value: 1 + Math.round(rank * 0.72),          // damage 2..10, multiplied by lit lanterns
        cost: rank <= 2 ? 1 : rank <= 5 ? 2 : rank <= 8 ? 3 : rank <= 10 ? 4 : 5,
        rarity: rarity(rank),
        effect: eff.kind, effectText: eff.text
      });
    });
  });
  function shuffle(deck, rng) {
    for (var i = deck.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var t = deck[i]; deck[i] = deck[j]; deck[j] = t;
    }
    return deck;
  }
  // A duelling deck: two copies of the low ranks, one of the high ranks,
  // trimmed per keeper trait by the engine. 30 cards, suit-balanced.
  function buildDeck(rng, favoredSuit) {
    var pool = [];
    CARDS.forEach(function (c) {
      pool.push(c);
      if (c.rank <= 6) pool.push(c);
      if (favoredSuit && c.suit === favoredSuit && c.rank >= 5) pool.push(c);
    });
    shuffle(pool, rng);
    return pool.slice(0, 30).map(function (c, i) {
      return Object.assign({}, c, { uid: c.id + '#' + i + '-' + Math.floor(rng() * 1e6) });
    });
  }
  function cardById(id) {
    return CARDS.filter(function (c) { return c.id === id; })[0] || null;
  }
  LF.SUITS = SUITS; LF.CARDS = CARDS; LF.buildDeck = buildDeck; LF.shuffle = shuffle; LF.cardById = cardById;
})();
