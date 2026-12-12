# Cinder Hunt changelog

Versions follow MAJOR.MINOR.PATCH: a new minor version adds features, a patch version fixes or polishes. The same notes appear in the game under the 📜 version button.

## v0.10.0 · Game Feel (2026-12-12)

- Swaps now slide: the two tiles glide into each other's place, and slide back if the swap doesn't match.
- Tiles fall into gaps after a match, and new tiles drop in from the top.
- Floating numbers: damage pops off the monster, and damage, heals, shield, misses and blocks pop off the hunter. Burn and poison ticks show too.
- "COMBO x2!", "COMBO x3!" and so on flash over the board on cascades.
- The arena shakes on big hits (15+ damage dealt or 10+ taken).
- No rule changes: balance is the same as v0.9.0.

## v0.9.0 · Out of Reach (2026-12-12)

- Rimefang can now Take Flight, and Cindertusk can Burrow underground. Both are telegraphed and last 2 turns.
- While the monster is out of reach, your attacks deal only 30% damage and cannot damage its parts. It attacks from above or below (Icicle Rain, Tremor), then lands with a double-damage Dive Bomb or Erupt. Build shield and heal.
- Counterplay: a hammer stun (or a stagger) knocks it out of the sky or out of the ground right away. Breaking Rimefang's wings to 2/3 grounds it for the rest of the hunt.
- Balance: Low rank monsters have about 30% more HP and hit harder (damage 5 to 8). High rank has about 10% more HP and slightly harder hits. G rank is unchanged.

## v0.8.0 · Deep Wounds (2026-12-12)

- Every part now breaks in 3 tiers instead of once. Each tier needs more damage than the last, and the part bar shows your progress (for example, Head 2/3).
- Each tier shows on the monster. Cindertusk: horn snaps, then eye scarred, then tusk shattered. Rimefang: crest horns snap, then eye scarred, then fangs shattered. Bodies, tails and wings break in stages too.
- Tier 2 weakens the monster. Head: its attacks miss 25% of the time. Body: it takes +15% damage. Tail or Wings: it loses Tail Sweep or Wing Gust (a regular strike replaces it).
- Tier 3 STAGGERS the monster: it cannot move for 2 or 3 turns (random). Each part can stagger once per hunt, and stun cannot build during a stagger.
- Drops: every tier adds a drop roll for that part. Tier 2 guarantees an uncommon (★); tier 3 doubles the rare (💎) chance for that part.

## v0.7.1 · Clearer stuns (2026-12-12)

- The stun meter is now a thicker, labeled bar (💫 Stun 3 / 6) under the monster's health. It shows whenever a hammer is equipped.
- A "💫 STUNNED!" banner pops over the monster when you stun it, and the meter glows until the stun is used.
- While the monster is stunned, the move box says it will skip its next turn and shows the move that comes after.

## v0.7.0 · The Frost Update (2026-12-11)

- New monster: Rimefang, an ice wyvern. Its Frost Bite freezes tiles so they cannot be swapped; match them or next to them to thaw.
- New status: Chill. Your attack matches deal half damage for 2 turns. Match 🌿 to cure it.
- Rimefang moves: Ice Fang, Frost Bite, Frost Breath, Wing Gust, and at G rank, Blizzard (freezes a whole row).
- New weapon class: Hammer. The Bone Hammer is free to use. Vertical attack matches build stun; a full stun makes the monster lose its turn. Each stun makes the next one harder.
- Elemental weakness: Cindertusk is weak to ice, Rimefang to fire. Matching weapons deal +30% damage.
- New gear from Rimefang parts: Rime Hammer (❄️) and Rimefang Mail (immune to Chill).
- Monster select buttons. Your monster, rank and gear are remembered between visits.
- Patch notes screen (this one).
- Under the hood: the game is split into data and code files, so new monsters and weapons are much faster to add.

## v0.6.0 · The Forge (2026-12-11)

- Forge screen: craft gear from monster parts and materials.
- Tusk Cleaver (parts take +60% damage), Cindertusk Mail (+10 HP, burn halved), Magma Blade (5 damage per tile).
- Locked gear shows 🔒 until crafted. Crafted gear is saved.
- Prototype-only button to add test materials.

## v0.5.1 · Breakable parts you can see (2026-12-11)

- Broken parts now show on the monster: snapped horn and tusk, shattered back spikes, severed tail tip, with pieces on the ground.
- "BREAK!" burst when a part breaks.
- Fix: health bars were drawn as huge empty boxes.

## v0.5.0 · Arena graphics (2026-12-11)

- Arena scene with the hunter and Cindertusk.
- Attack, hit and fire breath animations. Burn flames and poison bubbles show on screen.

## v0.4.0 · Part breaking and drops (2026-12-11)

- Board zones: left = Head, middle = Body, right = Tail. Attack matches damage the part they land on.
- Breaking a part adds drop rolls and guarantees an uncommon (★) drop.
- Drop tables per part, better odds at higher ranks. Materials are kept in a bag between hunts.

## v0.3.0 · Status effects (2026-12-11)

- Venom Sword: every 3 attack matches poisons the monster.
- Fire Breath: burns you for 3 turns. Match 🌿 to cure.

## v0.2.0 · Match-3 rebuild (2026-12-11)

- Game switched from Connect 4 to turn-based match-3.
- Tiles: ⚔️ attack, 🛡️ shield, 🌿 heal, ◆ ▲ materials. Telegraphed monster moves. Low, High and G rank.

## v0.1.0 · First prototype (2026-12-11)

- Connect 4 monster fight (retired in 0.2.0).
