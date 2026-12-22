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
