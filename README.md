# Vault Sneak

The static site in `dist/` is the editable source. Serve that directory over HTTP so the browser can resolve native ES modules. No compilation or dependency install is required. Run `npm test` with Node 24 from the project root. The tests use a simulated DOM, canvas and local storage.

## Where to make changes

| Path inside dist | Responsibility |
| --- | --- |
| main.js | Load the selected slot, connect views, start animation and resume combat |
| engine | Session state, progression, rooms, stealth timing and sound |
| combat | Actions, counters, monster effects and battle timing |
| characters | Hero abilities and skill trees |
| inventory | Crafting, equipment stats, loot and legendary effects |
| data | Class definitions, world routes, item tables and recipes |
| saves | Validation, migration, backup, restoration and local persistence |
| ui | HTML rendering, menu actions, presentation callbacks and styling |
| animations | Canvas drawing, animation rectangles and battle effects |
| assets | Original PNG sheets referenced by the animation metadata |

## Compatibility

The existing save format uses numeric indices for classes, gear and monsters. Preserve their ordering. Changing the number of base recipes shifts relic IDs and requires a migration. Check the bounds in saves/schema.js when expanding tables. The writable session is shared through engine/state.js. Keep any new transient UI state out of the persisted player object.

Register new button commands in ui/events.js. Buttons use data-action with a declared name and numeric or boolean arguments. No expressions are evaluated. Register callbacks in main.js and ui/presentation.js when a gameplay module needs a view that would import it back.

The module test checks the dependency graph and all sprite rectangles. The gameplay tests exercise simulated fights, progression, inventory, saves, menu navigation and resuming a battle. Browser layout, input timing and visual playback require separate review.

## Phase 2 content guide

Run `node preview.mjs` and open http://127.0.0.1:8080. Use the same browser profile and origin to retain local slots. The deployment directory is still `dist`. Run `npm test` with Node 24 after editing. The original handoff is in PHASE-2.md.

### Add a monster

Append a record to `monsters` in `dist/data/world.js`. This example shares the Moss Golem sheet and joins the first route.

```js
{id:42, name:'Slate Golem', sprite:0, area:0, trait:'Armored',
 skill:{name:'Slate Wall', type:'armor', amount:2}},
```

IDs are permanent. Leave 3 reserved. Keep one boss and at least two ordinary monsters per route. Regular encounters keep declaration order and the boss is always last. Use an existing sprite index from animations/sheets.js. Optional hp overrides the room default before cycle and elite multipliers. Supported skill types are armor, ice, burst, alarm and heal. Journal totals and save checks use the registry. Update the expected route fixture when deliberately changing the roster.

### Add equipment

Append a recipe without an id to `equipment` in `dist/data/items.js`.

```js
{name:'Jade Guard', slot:1, recipe:{material:2, qty:2, cost:40}, stats:{health:3, stealth:2}},
```

IDs 0–5 are fixed. Additional crafts save a twelve-field snapshot at 6 plus the relic index. Preserve null holes, existing names, slot numbers and stat order. Use unique names with letters, digits, spaces, apostrophes, plus signs or hyphens. Keep numeric snapshot values between 0 and 200. Existing relics retain rolled stats. For a new legendary, append the next contiguous collection id, name, slot, stats, description and effects. Drain is a percentage stat. The strongest equipped value per effect wins. Revive, repeat and dodge use fractions, skillOdds uses percent and bossMultiplier uses a multiplier. Update descriptions when changing values. Random templates and affixes share the same stat keys.

### Add a skill

In `dist/data/classes.js`, after the heroes array, append an active skill to a class.

```js
heroes[0].skills.push(active('Mending Cut', 3, {heal:[1,1], reduce:[1,0]},
  'Restore {heal} HP and reduce the counter by {reduce}', 1))
```

The last argument is the prerequisite skill index. Scaling pairs mean level times the first number plus the second. Active skills attack and can combine heal, reduce, stun, pierce, bonus, multiplier and below (strict enemy HP percentage). A passive can use `gift('Fortitude','health',1,' max HP')`. Keep existing indices and append new ones. Old trees gain zero levels for appended skills. The action bar remains limited to three. The menu preserves the original five-node layout and appends extra nodes. New effect types need a handler. Changing existing IDs, reducing caps or changing prerequisites may require a save migration.

## Verification

The original nine test files remain intact. The Phase 1 fixture in tests/phase1.json is synthetic and contains an active run, learned skills, enhanced gear, a salvaged relic slot and collection history. The added tests exercise backup import and export, slot switching, new content and validation. Browser checks covered 390 and 1440 pixel widths. Physical touch timing and all animation frames were not manually tested.

## Files changed from Phase 1

- `README.md`
- `dist/animations/battle.js`
- `dist/animations/scene.js`
- `dist/characters/effects.js`
- `dist/characters/skills.js`
- `dist/combat/actions.js`
- `dist/combat/damage.js`
- `dist/combat/monsters.js`
- `dist/data/classes.js`
- `dist/data/items.js`
- `dist/data/world.js`
- `dist/engine/dungeon.js`
- `dist/engine/progression.js`
- `dist/inventory/equipment.js`
- `dist/inventory/loot.js`
- `dist/saves/schema.js`
- `dist/ui/battle.js`
- `dist/ui/gear.js`
- `dist/ui/menus.js`
- `dist/ui/screen.js`
- `tests/compatibility.test.js`
- `tests/phase1.json`
- `tests/world.test.js`
