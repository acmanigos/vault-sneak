# Vault Sneak

- Live Phase 4.4 at source d8f8e20 on main. GitHub Pages serves the contents of dist from gh-pages.
- Phase 4.5 work lives on phase-4-5-balance. First pass covers early Blacksmith access and late Classic rest. See BALANCE.md for measurements and remaining checks.
- Next phases cover UI polish, dungeons, hideout, prestige and audiovisual polish.
- Use Node 24. Run `npm test` before and after changes and `node preview.mjs` for local play. Keep releases separate pending approval.
- Vanilla ES modules in dist. Content and economy live in data, encounters in engine and combat, equipment in inventory, presentation in ui and animations. The Bestiary reads shared mastery and reward data.
- Preserve monster IDs, recipe IDs, slot storage and JSON imports. Older saves retain sightings and total kills. Per-monster mastery starts when recorded.
