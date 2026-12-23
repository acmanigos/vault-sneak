# Vault Sneak

- Live Phase 4.5 at source 46ebb8c on main. GitHub Pages serves the contents of dist from gh-pages.
- Phase 4.6 lives on phase-4-6-ui-polish. The Hideout, dungeon map, encounter health, loot summaries and inventory controls share dist/ui/hud.js and polish.css.
- Phase 4.7 hunting is paused. Dungeon expansion, hideout expansion, prestige and audiovisual polish follow.
- Use Node 24. Run `npm test` before and after changes and `node preview.mjs` for local play. Keep releases separate pending approval.
- Vanilla ES modules in dist. Content and economy live in data, encounters in engine and combat, equipment in inventory, presentation in ui and animations. The Bestiary reads shared mastery and reward data.
- Preserve monster IDs, recipe IDs, slot storage and JSON imports. Older saves retain sightings and total kills. Per-monster mastery starts when recorded.
