# Vault Sneak · Antigravity handoff

## Start here

Open the folder containing package.json and README.md. The editable native JavaScript source is in dist. Keep it intact. The Phase 1 release commit was 86e3e4a373924cd9703647d36b6706880298ad1a. This portable copy excludes private hosting configuration and Git history. The preview script and this handoff are local additions.

With Node.js 24 installed, run `npm test` then `node preview.mjs`. Open http://127.0.0.1:8080 in your browser. Stop with Ctrl+C. No npm install needed. Keep the same address and port for local saves. Local changes do not update the hosted game.

The hosted game is at https://vault-sneak-am-7291.royalhare32768.chatgpt.site. Progress is stored per browser and origin. Export each desired slot from Settings in the live game. Import its JSON into an empty local slot. Keep the original backup separate.

## Prompt for Antigravity

Implement Phase 2 of Vault Sneak. Read README.md and inspect the existing modules. Run the baseline tests before editing. Keep gameplay, balance, UI, sprites, animation timing, Hideout-only class changes, auto battle, three save slots and VaultSneak-1 backups compatible. Work locally.

1. Start with monsters. Convert the parallel lists in dist/data/world.js into definitions with stable IDs, sprite references, traits, skills and route membership. Preserve existing numeric IDs, including the gap at 3. Derive journal totals and validation from the definitions. Test one additional monster in a fixture.
2. Move equipment stats, recipes and legendary effect parameters into named records in dist/data/items.js. Preserve saved gear indices and relic offsets with a compatibility layer. Keep enhanced weapons and collection history working.
3. Move class skills, scaling, cooldowns, prerequisites and passives into dist/data/classes.js. Use reusable effect handlers for existing mechanics. Make adding new content using existing effects possible through data alone.
4. Keep old save fixtures and test round-trip import, equipped gear, skills, slot switching, reload during battle and deterministic combat outcomes. Run npm test after each step. Check desktop and mobile layouts in a browser. Document how to add one monster, item and skill. Report changed files and remaining limitations.

Keep the native module layout and static hosting. Leave cloud saves, backend work, multiplayer and new gameplay features for later phases.
