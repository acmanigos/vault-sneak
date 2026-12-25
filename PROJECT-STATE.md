# Vault Sneak

- Phase 5.1 development builds on Phase 5.0 at 699003a. Combat tuning and item runes precede the hideout expansion. See BALANCE.md for seeded tests.
- The optional runes save field maps owned item IDs to replacement element indexes. Never change native gear IDs or reorder elements. GitHub Pages serves the contents of dist from gh-pages.
- Phase 5.0 branch phase-5-dungeons adds Sunken Court and Tempest Spire after Dragon Vault. Seven areas, 42 enemies, 37 sprite sheets. New Game+ remains available after area index 4.
- Dungeons use dist/data/dungeons.js for combat stats, palette and reward material. The six material indexes are independent of area count.
- The optional Hunting Board uses dist/data/hunting.js, engine/hunting.js and ui/hunting.js. Keep variant indexes and contract keys stable. The older hunts field is reserved for boss relics.
- Next phases cover hideout expansion, prestige and audiovisual polish.
- Use Node 24. Run `npm test` before and after changes and `node preview.mjs` for local play. Keep releases separate pending approval.
- Vanilla ES modules in dist. Content and economy live in data, encounters in engine and combat, equipment in inventory, presentation in ui and animations. The Bestiary reads shared mastery and reward data.
- Preserve monster IDs, recipe IDs, slot storage and JSON imports. Older saves retain sightings and total kills. Per-monster mastery starts when recorded.

## Phase 6 hideout playtest

- The village opens eight existing destinations. Show den restores the animated room. Building art reflects facility levels.
- Base upgrades now reach level 5. Smith levels 4–5 each reduce gold costs by 10% and add 5 percentage points to enhancement success, capped at 100%. Lab adds a potion each level plus stronger healing at levels 4–5. Scouting adds five percentage points per level in regular rooms.
- Merchant restocks three offers every six hours. Sell in Stash. Training uses existing permanent HP upgrades and a practice dummy for basic and equipped skill damage, before combat modifiers.
- Income starts manually. Each two-hour delivery adds 10 gold and one dust, capped at four unclaimed deliveries. Merchant and income use the local clock. New save fields are optional. Back up saves before switching versions.
