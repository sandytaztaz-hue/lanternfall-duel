// Lanternfall Duel — 6 rival keepers, 5 harbors, 9 relics, 3 events.
window.LF = window.LF || {};
(function () {
  'use strict';
  var KEEPERS = [
    { id: 'mira', name: 'Mira the Wick-Tender', title: 'Keeper of Gullrest', suit: 'Ember', trait: 'Kindling Hands: lights a lantern each turn', traitKind: 'lightEachTurn', life: 28, skin: '#f2c29b', hair: '#7a2e1d', coat: '#b84a2b', hat: 'cap', mood: 'warm', dialog: ['Mind the wicks, friend — they bite.', 'Every flame here knows my name.', 'You light well. Shame to snuff you.'] },
    { id: 'bodo', name: 'Captain Bodo Brine', title: 'Keeper of Saltmarket', suit: 'Tide', trait: 'Brine Blessing: heals 2 on every Tide card', traitKind: 'healOnSuit', life: 32, skin: '#c98a5e', hair: '#e8e4da', coat: '#1d5f73', hat: 'captain', mood: 'jolly', dialog: ['Ha! The tide provides, lad!', 'My beard has seen worse storms.', 'Splash me again, I dare ye!'] },
    { id: 'syl', name: 'Syl Windwhisper', title: 'Keeper of Kitefall', suit: 'Gale', trait: 'Tailwind: draws an extra card each turn', traitKind: 'extraDraw', life: 34, skin: '#f6d7b8', hair: '#2e7d6b', coat: '#3f8f4f', hat: 'hood', mood: 'serene', dialog: ['The wind already told me your hand.', 'Breathe. The sky is patient.', 'A lantern is just a slow star.'] },
    { id: 'garr', name: 'Garr Stonequay', title: 'Keeper of Anchordeep', suit: 'Stone', trait: 'Granite Skin: starts with 8 shield', traitKind: 'startShield', life: 38, skin: '#a97a56', hair: '#3a3230', coat: '#5b4a8a', hat: 'helm', mood: 'grim', dialog: ['Stone does not hurry. Neither do I.', 'Break yourself on my harbor.', 'Hmph. A spark against a mountain.'] },
    { id: 'vesper', name: 'Vesper Nocturne', title: 'Keeper of Lanternfall', suit: 'Ember', trait: 'Double Snuff: snuffs twice as often', traitKind: 'doubleSnuff', life: 42, skin: '#e9c8a8', hair: '#241f3a', coat: '#7e2a4e', hat: 'wide', mood: 'elegant', dialog: ['Darling, darkness is just unlit velvet.', 'I collect extinguished hopes.', 'Dance with me under dying lights.'] },
    { id: 'champion', name: 'The Lanternfall Champion', title: 'Champion of the Ninth Bell', suit: 'Tide', trait: 'Ninth Bell: +1 energy and a lit row', traitKind: 'champion', life: 48, skin: '#f0bd8f', hair: '#f4e3b2', coat: '#274b8f', hat: 'crown', mood: 'radiant', dialog: ['I have kept this light for forty years.', 'Show me a brighter harbor than mine.', 'The ninth bell tolls for one of us.'] }
  ];
  var HARBORS = [
    { name: 'Gullrest', keeper: 0, sky: ['#2b4a7a', '#e88a4e'], accent: '#ffb35c', note: 'Gulls, tar and first flames' },
    { name: 'Saltmarket', keeper: 1, sky: ['#1d4e63', '#f2a65a'], accent: '#5fd4c9', note: 'Brine barrels and bell buoys' },
    { name: 'Kitefall', keeper: 2, sky: ['#35507e', '#f7c873'], accent: '#a8e063', note: 'Kites over the windy quay' },
    { name: 'Anchordeep', keeper: 3, sky: ['#2c355e', '#e07a5f'], accent: '#c9a2ff', note: 'Granite docks, deep water' },
    { name: 'Lanternfall', keeper: 4, sky: ['#3a2a5e', '#ff9e5e'], accent: '#ffd166', note: 'The festival harbor of lights' }
  ];
  var RELICS = [
    { id: 'brass-lens', name: 'Brass Lens', icon: 'lens', text: 'Lit lanterns give +0.35x instead of +0.25x', kind: 'lens' },
    { id: 'tide-charm', name: 'Tide Charm', icon: 'drop', text: 'Heal 2 at the start of your turn', kind: 'regen' },
    { id: 'storm-kite', name: 'Storm Kite', icon: 'kite', text: 'Draw +1 card each turn', kind: 'draw' },
    { id: 'anchor-heart', name: 'Anchor Heart', icon: 'anchor', text: '+8 max life, heal 8 now', kind: 'heart' },
    { id: 'ember-glove', name: 'Ember Glove', icon: 'flame', text: 'Your first card each turn lights a lantern', kind: 'glove' },
    { id: 'coin-purse', name: 'Harbor Coin Purse', icon: 'coin', text: '+1 energy every turn', kind: 'energy' },
    { id: 'mirror-sail', name: 'Mirror Sail', icon: 'sail', text: 'Start each duel with 6 shield', kind: 'shield' },
    { id: 'fog-bell', name: 'Fog Bell', icon: 'bell', text: 'Snuffed lanterns no longer feed the rival', kind: 'fogbell' },
    { id: 'phoenix-wick', name: 'Phoenix Wick', icon: 'phoenix', text: 'Once per duel, survive at 1 life', kind: 'phoenix' }
  ];
  var EVENTS = [
    { id: 'storm', name: 'STORM ROUND', text: 'Rain snuffs a random lantern each turn', color: '#7ec8e3' },
    { id: 'festival', name: 'FESTIVAL ROUND', text: 'Every lantern starts lit — fireworks!', color: '#ffd166' },
    { id: 'fog', name: 'FOG ROUND', text: 'Fog veils the rival hand (values still show)', color: '#cfd8dc' }
  ];
  // The keeper guarding a harbor; the Champion (index 5) waits at the last one.
  function keeperForHarbor(harborIndex, champion) {
    return KEEPERS[champion ? 5 : HARBORS[harborIndex].keeper];
  }
  LF.KEEPERS = KEEPERS; LF.HARBORS = HARBORS; LF.RELICS = RELICS; LF.EVENTS = EVENTS;
  LF.keeperForHarbor = keeperForHarbor;
})();
