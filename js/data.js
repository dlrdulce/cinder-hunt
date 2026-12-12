// Game data. To add a monster, weapon, armor or recipe, add an entry here (and art in art.js).
const VERSION = '0.10.0';

const TILES = [
  { g: '⚔️', c: '#d9482f' },  // 0 attack
  { g: '🛡️', c: '#3a82d6' },  // 1 shield
  { g: '🌿', c: '#3f9a52' },  // 2 heal and cure
  { g: '◆',  c: '#d9a028' },  // 3 Ember Ore
  { g: '▲',  c: '#8f55c9' },  // 4 Bone Shard
  { g: '',   c: '#5b524b' }   // 5 ash
];

const ELEMENT_ICON = { fire: '🔥', ice: '❄️' };

// Damage needed for each tier, as multiples of a part's first threshold (cumulative).
const TIER_MULT = [1, 2.2, 3.6];

// Drop weights per rank: [common, uncommon ★, rare 💎]
const DROP_WEIGHTS = { low: [70, 25, 5], high: [55, 32, 13], g: [40, 38, 22] };

const MONSTERS = {
  cinder: {
    name: 'Cindertusk', element: 'fire', weak: 'ice', strike: 'Claw Strike',
    // Evasive phase: 'burrow' or 'fly'. names = [start, attack while away, landing hit]. lostWith = part tier-2 break that removes it.
    evade: { kind: 'burrow', names: ['Burrow', 'Tremor', 'Erupt'] },
    breath: ['#ff7a2a', '#ffd34d'], broken: '#7a2c1e',
    parts: [
      { n: 'Head', f: .14, items: ['Cindertusk Fang', 'Ember Horn', 'Ember Gem'], tiers: ['Horn snapped', 'Eye scarred: its attacks can now miss', 'Tusk shattered'] },
      { n: 'Body', f: .22, items: ['Cindertusk Hide', 'Hardshell Plate', 'Cinder Core'], tiers: ['Back spikes broken', 'Hide gashed: it takes +15% damage', 'Shell cracked open'] },
      { n: 'Tail', f: .14, items: ['Tail Scale', 'Tail Spike', 'Magma Tip'], tiers: ['Tail spikes broken', 'Tail severed: no more Tail Sweep', 'Stump scorched'] }
    ],
    ranks: {
      low:  { hp: 78,  dmg: 8, dot: 3, cycle: ['strike', 'breath', 'evade', 'burn1'] },
      high: { hp: 100, dmg: 8, dot: 3, cycle: ['strike', 'breath', 'sweep', 'evade', 'burn1'] },
      g:    { hp: 110, dmg: 8, dot: 4, cycle: ['strike', 'breath', 'burn2', 'evade', 'sweep', 'rage'] }
    }
  },
  rime: {
    name: 'Rimefang', element: 'ice', weak: 'fire', strike: 'Ice Fang',
    evade: { kind: 'fly', names: ['Take Flight', 'Icicle Rain', 'Dive Bomb'], lostWith: 2 },
    breath: ['#7fd3ff', '#e8f8ff'], broken: '#2b4f70',
    parts: [
      { n: 'Head',  f: .14, items: ['Rimefang Fang', 'Frost Horn', 'Glacier Gem'], tiers: ['Crest horns snapped', 'Eye scarred: its attacks can now miss', 'Fangs shattered'] },
      { n: 'Body',  f: .22, items: ['Rime Hide', 'Frostplate', 'Frozen Core'], tiers: ['Ice spikes broken', 'Hide gashed: it takes +15% damage', 'Frost armor cracked open'] },
      { n: 'Wings', f: .14, items: ['Wing Membrane', 'Ice Talon', 'Aurora Shard'], tiers: ['Wing membrane torn', 'Wing broken: no more Wing Gust', 'Wing joint cracked'] }
    ],
    ranks: {
      low:  { hp: 80,  dmg: 8, freeze: 4, cycle: ['strike', 'freeze', 'evade', 'chill'] },
      high: { hp: 105, dmg: 8, freeze: 5, cycle: ['strike', 'freeze', 'chill', 'evade', 'gust'] },
      g:    { hp: 115, dmg: 9, freeze: 6, cycle: ['strike', 'freeze', 'chill', 'evade', 'blizzard', 'gust'] }
    }
  }
};

// cls: sword or hammer. per: damage per attack tile. slash: Power Slash bonus on 4+.
// part: multiplier on part damage. stun: stun per tile on vertical matches (hammers).
const WEAPONS = {
  plain:   { n: "Hunter's Sword", cls: 'sword',  per: 4, slash: 6, part: 1,   col: '#d6dee6', desc: "Hunter's Sword: 4+ attack match = Power Slash (+6)." },
  venom:   { n: 'Venom Sword',    cls: 'sword',  per: 4, slash: 0, part: 1,   col: '#7ad65a', poison: true, desc: 'Venom Sword: every 3 attack matches poisons the monster (3/turn, 3 turns).' },
  hammer:  { n: 'Bone Hammer',    cls: 'hammer', per: 4, slash: 0, part: 1,   col: '#e9dcc4', stun: 1, desc: 'Bone Hammer: vertical attack matches build stun. A full stun makes the monster lose its next turn.' },
  cleaver: { n: 'Tusk Cleaver',   cls: 'sword',  per: 4, slash: 6, part: 1.6, col: '#f4ead8', craft: true, desc: 'Tusk Cleaver: parts take +60% damage, so they break much sooner. Power Slash (+6).' },
  magma:   { n: 'Magma Blade',    cls: 'sword',  per: 5, slash: 8, part: 1,   col: '#ff7a2a', craft: true, element: 'fire', desc: 'Magma Blade (🔥): 5 damage per attack tile. Power Slash (+8).' },
  rimeh:   { n: 'Rime Hammer',    cls: 'hammer', per: 5, slash: 0, part: 1,   col: '#9fdcff', craft: true, element: 'ice', stun: 1.5, desc: 'Rime Hammer (❄️): 5 damage per attack tile, builds stun 50% faster.' }
};

const ARMORS = {
  none:  { n: 'No armor', desc: '' },
  mail:  { n: 'Cindertusk Mail', craft: true, hp: 10, burnHalf: true,    desc: 'Cindertusk Mail: +10 max HP, burn damage halved.' },
  rmail: { n: 'Rimefang Mail',   craft: true, hp: 10, chillImmune: true, desc: 'Rimefang Mail: +10 max HP, immune to Chill.' }
};

// Need keys: 'ore' = Ember Ore, 'shard' = Bone Shard, anything else = a monster part name.
const RECIPES = [
  { k: 'cleaver', type: 'Weapon', need: { 'Ember Horn': 1, 'Cindertusk Fang': 3, ore: 4 } },
  { k: 'mail',    type: 'Armor',  need: { 'Hardshell Plate': 2, 'Cindertusk Hide': 3, 'Tail Scale': 2, shard: 4 } },
  { k: 'magma',   type: 'Weapon', need: { 'Ember Gem': 1, 'Magma Tip': 1, 'Tail Spike': 2, ore: 6 } },
  { k: 'rimeh',   type: 'Weapon', need: { 'Frost Horn': 1, 'Rimefang Fang': 3, shard: 5 } },
  { k: 'rmail',   type: 'Armor',  need: { 'Frostplate': 2, 'Rime Hide': 3, 'Wing Membrane': 2, shard: 4 } }
];

// Version history, newest first. Shown in the in-game Patch notes and mirrored in CHANGELOG.md.
const CHANGELOG = [
  { v: '0.10.0', date: '2026-12-12', title: 'Game Feel', notes: [
    'Swaps now slide: the two tiles glide into each other\'s place, and slide back if the swap doesn\'t match.',
    'Tiles fall into gaps after a match, and new tiles drop in from the top.',
    'Floating numbers: damage pops off the monster, and damage, heals, shield, misses and blocks pop off the hunter. Burn and poison ticks show too.',
    '"COMBO x2!", "COMBO x3!" and so on flash over the board on cascades.',
    'The arena shakes on big hits (15+ damage dealt or 10+ taken).',
    'No rule changes: balance is the same as v0.9.0.'
  ]},
  { v: '0.9.0', date: '2026-12-12', title: 'Out of Reach', notes: [
    'Rimefang can now Take Flight, and Cindertusk can Burrow underground. Both are telegraphed and last 2 turns.',
    'While the monster is out of reach, your attacks deal only 30% damage and cannot damage its parts. It attacks from above or below (Icicle Rain, Tremor), then lands with a double-damage Dive Bomb or Erupt. Build shield and heal.',
    'Counterplay: a hammer stun (or a stagger) knocks it out of the sky or out of the ground right away. Breaking Rimefang\'s wings to 2/3 grounds it for the rest of the hunt.',
    'Balance: Low rank monsters have about 30% more HP and hit harder (damage 5 to 8). High rank has about 10% more HP and slightly harder hits. G rank is unchanged.'
  ]},
  { v: '0.8.0', date: '2026-12-12', title: 'Deep Wounds', notes: [
    'Every part now breaks in 3 tiers instead of once. Each tier needs more damage than the last, and the part bar shows your progress (for example, Head 2/3).',
    'Each tier shows on the monster. Cindertusk: horn snaps, then eye scarred, then tusk shattered. Rimefang: crest horns snap, then eye scarred, then fangs shattered. Bodies, tails and wings break in stages too.',
    'Tier 2 weakens the monster. Head: its attacks miss 25% of the time. Body: it takes +15% damage. Tail or Wings: it loses Tail Sweep or Wing Gust (a regular strike replaces it).',
    'Tier 3 STAGGERS the monster: it cannot move for 2 or 3 turns (random). Each part can stagger once per hunt, and stun cannot build during a stagger.',
    'Drops: every tier adds a drop roll for that part. Tier 2 guarantees an uncommon (★); tier 3 doubles the rare (💎) chance for that part.'
  ]},
  { v: '0.7.1', date: '2026-12-12', title: 'Clearer stuns', notes: [
    'The stun meter is now a thicker, labeled bar (💫 Stun 3 / 6) under the monster\'s health. It shows whenever a hammer is equipped.',
    'A "💫 STUNNED!" banner pops over the monster when you stun it, and the meter glows until the stun is used.',
    'While the monster is stunned, the move box says it will skip its next turn and shows the move that comes after.'
  ]},
  { v: '0.7.0', date: '2026-12-11', title: 'The Frost Update', notes: [
    'New monster: Rimefang, an ice wyvern. Its Frost Bite freezes tiles so they cannot be swapped; match them or next to them to thaw.',
    'New status: Chill. Your attack matches deal half damage for 2 turns. Match 🌿 to cure it.',
    'Rimefang moves: Ice Fang, Frost Bite, Frost Breath, Wing Gust, and at G rank, Blizzard (freezes a whole row).',
    'New weapon class: Hammer. The Bone Hammer is free to use. Vertical attack matches build stun; a full stun makes the monster lose its turn. Each stun makes the next one harder.',
    'Elemental weakness: Cindertusk is weak to ice, Rimefang to fire. Matching weapons deal +30% damage.',
    'New gear from Rimefang parts: Rime Hammer (❄️) and Rimefang Mail (immune to Chill).',
    'Monster select buttons. Your monster, rank and gear are remembered between visits.',
    'Patch notes screen (this one).',
    'Under the hood: the game is split into data and code files, so new monsters and weapons are much faster to add.'
  ]},
  { v: '0.6.0', date: '2026-12-11', title: 'The Forge', notes: [
    'Forge screen: craft gear from monster parts and materials.',
    'Tusk Cleaver (parts take +60% damage), Cindertusk Mail (+10 HP, burn halved), Magma Blade (5 damage per tile).',
    'Locked gear shows 🔒 until crafted. Crafted gear is saved.',
    'Prototype-only button to add test materials.'
  ]},
  { v: '0.5.1', date: '2026-12-11', title: 'Breakable parts you can see', notes: [
    'Broken parts now show on the monster: snapped horn and tusk, shattered back spikes, severed tail tip, with pieces on the ground.',
    '"BREAK!" burst when a part breaks.',
    'Fix: health bars were drawn as huge empty boxes.'
  ]},
  { v: '0.5.0', date: '2026-12-11', title: 'Arena graphics', notes: [
    'Arena scene with the hunter and Cindertusk.',
    'Attack, hit and fire breath animations. Burn flames and poison bubbles show on screen.'
  ]},
  { v: '0.4.0', date: '2026-12-11', title: 'Part breaking and drops', notes: [
    'Board zones: left = Head, middle = Body, right = Tail. Attack matches damage the part they land on.',
    'Breaking a part adds drop rolls and guarantees an uncommon (★) drop.',
    'Drop tables per part, better odds at higher ranks. Materials are kept in a bag between hunts.'
  ]},
  { v: '0.3.0', date: '2026-12-11', title: 'Status effects', notes: [
    'Venom Sword: every 3 attack matches poisons the monster.',
    'Fire Breath: burns you for 3 turns. Match 🌿 to cure.'
  ]},
  { v: '0.2.0', date: '2026-12-11', title: 'Match-3 rebuild', notes: [
    'Game switched from Connect 4 to turn-based match-3.',
    'Tiles: ⚔️ attack, 🛡️ shield, 🌿 heal, ◆ ▲ materials. Telegraphed monster moves. Low, High and G rank.'
  ]},
  { v: '0.1.0', date: '2026-12-11', title: 'First prototype', notes: [
    'Connect 4 monster fight (retired in 0.2.0).'
  ]}
];
