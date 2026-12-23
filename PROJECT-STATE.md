# Vault Sneak

- Live Phase 4.5 at source 46ebb8c on main. GitHub Pages serves the contents of dist from gh-pages.
- Phase 4.7 development branch phase-4-7-hunts includes the Phase 4.6 UI from dd573e7. Both await deployment approval.
- The optional Hunting Board uses dist/data/hunting.js, engine/hunting.js and ui/hunting.js. Keep variant indexes and contract keys stable. The older hunts field is reserved for boss relics.
- Next phases cover dungeons, hideout expansion, prestige and audiovisual polish.
- Use Node 24. Run `npm test` before and after changes and `node preview.mjs` for local play. Keep releases separate pending approval.
- Vanilla ES modules in dist. Content and economy live in data, encounters in engine and combat, equipment in inventory, presentation in ui and animations. The Bestiary reads shared mastery and reward data.
- Preserve monster IDs, recipe IDs, slot storage and JSON imports. Older saves retain sightings and total kills. Per-monster mastery starts when recorded.
