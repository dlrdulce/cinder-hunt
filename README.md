# Cinder Hunt

A turn-based match-3 monster-hunting prototype. Match tiles to fight monsters, break their parts for better drops, and forge weapons and armor from what you carve.

Play: https://dlrdulce.github.io/cinder-hunt/

## Files

- `index.html`: the page layout and the hunter art.
- `style.css`: all styling.
- `js/data.js`: monsters, weapons, armor, recipes, drop rates and the version history. Most new content is added here.
- `js/art.js`: monster drawings. Each monster has head, body and tail groups, with `whole` pieces (intact) and `crack` pieces (broken).
- `js/game.js`: the rules: matching, damage, status effects, monster moves, drops and the forge.
- `CHANGELOG.md`: version history, matching the in-game patch notes.
