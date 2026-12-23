# Vault Sneak / Phase 5.1

Open **Equipment** and inspect an item to change its rune. Spend one shard of the new element or restore the native element for free. Defeating a monster awards shards of its resistance when you extract. Runes preserve family bonuses, enhancement, reforge and unique powers. Bulk dismantling skips modified runes.

Two and four matching runes give cumulative passive bonuses even on Neutral runs. Mix pairs or specialize. For example, four Frost pieces grant 7 HP, while two Fire and two Nature grant 1 ATK and 5% drain. Open **Element builds** to see all six paths.

Combat ramps up after the Forest. The optional Sunken Court and Tempest Spire Apex bosses gain +6 and +7 attack respectively and limit drain to 5%. Existing save slots and backups can be loaded. Keep a backup before playing development builds.

## Phase 5.0

Clear Dragon Vault to enter **Sunken Court**. Clear the Court to unlock **Tempest Spire**. Existing Dragon Vault clears count. New Game+ remains available after Dragon Vault. The expansion supports Classic, Tactical, Elite and Apex routes, hunts, mastery and signature drops.

The Drowned Coil drops Pearl of Tides, a ring that increases potion healing by 2 HP. Skyfall Regent drops Stormcaller Crest, a helmet that adds 15 gold to boss kills. Extract to keep your haul. Both use the existing boss relic chances and guarantee.

The 12 new animated units use the supplied Duelyst Godot pack. The source PNG sheets are unchanged and the frame rectangles were read from their matching plist files. The new scenes are drawn in dist/animations/expansion.js. Area indexes in dist/data/dungeons.js and monster IDs in dist/data/world.js are persistent save keys.

## Hunting

Open **Hunts** beside Bestiary in the Hideout. Enable rare encounters or accept any of four contracts. Enter a dungeon normally in Classic or Tactical. Pause hunts at home to return to standard encounters. Existing saves start with hunts off.

Open **Bestiary > Variants** on a sighted monster to check its five forms, hunt kills, signature item and odds. Kill progress survives defeat. Extract to keep equipment, gold and bonus materials. Return to Hunts to claim completed contracts and collect badges.

Open **Bestiary** at the Hideout or under Base. Pick a dungeon and a portrait. Sightings retain the old journal's skill and elemental details. Your first kill reveals the full-color portrait. Loot estimates the next kill using your equipment and chest guarantees. Mastery shows the next reward, completed tiers and cosmetic badge.

The optional player.mastery map uses stable monster IDs. Older saves retain all sightings and total kills. Individual counts start at zero because earlier saves did not record kill attribution. Kills persist through capture, but extra loot still requires extraction. Back up your live slot before testing a development build. A pre-4.4 client may reject a new backup after the first kill.

The thresholds are in dist/data/mastery.js. Reward odds are shared between the Bestiary and combat in dist/data/rewards.js. See BALANCE.md for the tuning and rounding rules.

## Running the game

Run `node preview.mjs` with Node 24 and open http://127.0.0.1:8080. Choose **Map → Tactical → Enter**. Classic is the default. Both modes use the same inventory, experience, and three browser-local slots. Back up your slot before switching builds. Phase 3 reads older saves. Finish a Tactical run before returning to a Phase 2 client, which cannot read active Tactical effects.

## Elemental damage

Open Map in Classic or Tactical and pick one equipped element before entering. Neutral is the default. The map previews the boss matchup. The journal lists discovered monsters.

| Family | Ash | Mist | Jade | Astral | Solar | Void |
| --- | --- | --- | --- | --- | --- | --- |
| Element | Fire | Frost | Nature | Storm | Light | Shadow |

One, two and four matching pieces grant +25%, +40% and +60% against a weakness. Resistance reduces damage by 30%. Round the change to the nearest point, minimum one point of change and one damage on positive hits before shields. The adjustment happens once per direct action after critical and equipment multipliers, before shield absorption and hit splitting. Damage over time, counters and reflected damage are unchanged.

The selected element lasts until extraction or defeat and is stored on the active run. Old saves default to Neutral. For new monsters, set distinct weak and resist names from dist/data/elements.js.

## Tactical rules

- The dungeon map shows the current class passive, equipped skill bonuses and an expandable status guide. Tactical rules apply to both manual and automatic combat.
- Attack or steal to advance hero effects. Distraction, potion and block preparation spend no turn. A foe advances when it responds. Regeneration resolves before burn and poison. Bleed triggers on attack attempts. A missed attack spends the turn without casting the selected skill.
- Burn stacks to five. Reapplying other statuses keeps the stronger amount and longer duration. A shield absorbs damage before health is lost. Reflection and counterattacks require survival and cannot recursively trigger one another.
- A boss enters rage after an exchange leaves it at or below half HP. Its next action follows the rage sequence at its current turn index. An elite starts with a modifier determined by its monster ID. Each room clears previous effects.
- The next counter shown is an estimate. Shield absorption, status damage, misses, dodges and skill effects can change the result.

## Extending Tactical combat

Edit `dist/data/abilities.js` for signature bonuses by hero ID, shared techniques by skill ID, passives, enemy moves, patterns, rage and elite modifiers. A monster can provide a nonempty `pattern` of move keys to override its trait sequence. A two-hit attack splits its damage. A chain adds a follow-up hit against an affected target. The execute threshold is a percentage of maximum foe HP.

For example, a move record of `{name:'Winter Cut', hits:2, apply:[debuff('freeze',1)]}` splits the attack and freezes the target on damage. Add its key to an enemy pattern. Status descriptions live in `dist/data/statuses.js`. Mechanics and save validation are in `dist/combat/status.js` and `dist/combat/tactics.js`. UI labels and canvas effects are separate from saved data. Use trusted, static text for content.

## Releasing an approved build

Run `npm run deploy` from a clean Git clone on main after merging the approved changes and syncing with origin. Requires Node 24, Git with a configured author and push access, and the existing branch-based GitHub Pages setup. It fetches main and gh-pages, checks the source revision, runs the tests, then publishes only the committed dist tree plus the existing .nojekyll marker. It does not force-push. The command skips an identical build. Check the Pages deployment on GitHub after submission.

## Phase 2 reference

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
{id:42, weak:'Nature', resist:'Storm', name:'Slate Golem', sprite:0, area:0, trait:'Armored',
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

## Files changed in Phase 2 from Phase 1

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
