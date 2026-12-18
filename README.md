# lanternfall-duel

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/sandytaztaz-hue/lanternfall-duel/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/sandytaztaz-hue/lanternfall-duel/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**Lanternfall Duel** is a harbor card game played across a shared 3x3 grid of paper lanterns. Every card you play lights or snuffs lanterns on the grid: lit lanterns multiply the next card's damage (1 + 0.25 per lit lantern, capped at x3), while snuffed lanterns feed your rival energy and life. Win duels, draft relics, and sail the dusk-lit harbors to face the Lanternfall Champion.

## What's inside

- **48 named cards** — 4 suits (Ember, Tide, Gale, Stone) x 12 ranks, each with its own name, damage value, energy cost, rarity tier and effect: light or snuff lanterns, draw, heal, shield, row splash, suit combos, bonus energy, and the Legendary nova that lights the whole grid.
- **6 rival keepers** — Mira the Wick-Tender, Captain Bodo Brine, Syl Windwhisper, Garr Stonequay, Vesper Nocturne, and the Lanternfall Champion. Each has a hand-drawn portrait, dialog lines, a mood, and a deck trait (kindling hands, brine blessing, tailwind draws, granite shield, double snuff, the Ninth Bell).
- **5 harbors** — Gullrest, Saltmarket, Kitefall, Anchordeep and Lanternfall, shown as a route strip through the whole voyage, with the Champion waiting after the final keeper.
- **9 relic cards** — draft 1 of 3 between harbors (Brass Lens, Tide Charm, Storm Kite, Anchor Heart, Ember Glove, Harbor Coin Purse, Mirror Sail, Fog Bell, Phoenix Wick), each with a real, always-on effect shown in the duel HUD.
- **3 round events** — Storm (rain snuffs a lantern each turn), Festival (every lantern starts lit, fireworks overhead) and Fog (the rival hand is veiled, values still readable).
- **Complete loop** — title screen with how-to-play and save/continue, turn-based duels with both hands face-up, energy, shields, combat log, score and round counters, relic drafts, a trophy win screen and a somber loss screen, each with voyage stats and a per-harbor score graph. Progress saves in localStorage; music and sound effects are synthesized with WebAudio.

All art is drawn on canvas at runtime — dusk harbor panoramas with pagoda skylines, boats, string lanterns and water reflections, keeper portraits, and illustrated card faces. No external assets, fonts, libraries or network requests.

## How to play

- Click a card in your hand (or press **1-6**) to play it if you have the energy. Damage is multiplied by the lit-lantern count, then the card's effect resolves.
- Press **Space** or the END TURN button to hand over; the keeper then plays their own cards. Energy refills and grows each round, and you draw 2 cards per round.
- **M** toggles sound. Reduce the keeper's life to zero before yours gutters out, draft a relic, and sail on.

## Screenshots

- `screenshots/1-cover-duel.jpg` — a Festival-round duel at Lanternfall, six lanterns lit.
- `screenshots/2-title.jpg` — the title screen over the harbor panorama.
- `screenshots/3-win.jpg` — the Champion trophy screen with the per-harbor score graph.
- `screenshots/4-loss.jpg` — the somber loss screen when the last lantern gutters out.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a browser. (Opening `game/index.html` directly also works.)

<sub>Entered on [make.fun](https://make.fun/?ref=&utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
