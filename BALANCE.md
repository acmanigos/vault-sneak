# Phase 5.1 combat balance

The Forest retains its base stats. Later rooms have fixed health and counter values in dist/data/dungeons.js. Equipment never raises enemy stats. The expansion Apex routes apply a 5% drain cap and heavier counters, shown before committing. Regular bosses keep full drain. Stealth, rewards and drop tables are unchanged.

## Tempest Spire clear rates

30 deterministic trials per class, five classes, 150 attempts per cell. Each run fights all three rooms and takes campfires unless testing Apex. No manual blocks, potions, stealing or hunt variants. Results describe these loadouts, not live player outcomes.

| Level 11 loadout | Classic | Tactical |
| --- | ---: | ---: |
| Phase 5.0 three crafts, Neutral | 100% | 98.7% |
| Phase 5.1 three crafts, Neutral | 0.7% | 20.7% |
| Eight crafted items, Neutral | 52.7% | 74.7% |
| Same eight with Frost weapon and armor, Neutral | 52.7% | 77.3% |
| Identical Frost gear, Frost selected | 81.3% | 91.3% |
| Eight with Storm weapon and armor, Storm selected | 12.7% | 48.7% |
| Apex, named gear and +6 weapon, Neutral | 75.3% | 81.3% |
| Apex, named gear and +6 weapon, matched | 98.0% | 95.3% |

Run `node tools/balance.mjs 30` for the three crafts (Glass saber, Solar mail, Void sigil). Add `--mixed` to fill the other slots with the first five extras. Add `--prepared` for boss-weak runes on the first two worn items with Neutral selected, `--match` to activate that element, or `--resist` to equip and select the resisted element. Only the prepared and matched pair isolates attack selection. Use `--full --upgrade=6 --apex --expansion` for the last two bosses, optionally adding `--match`.

The deliberately incomplete three-item kit struggles in the expansion, particularly in Classic. Test early progression with `--early` (assumed gear at first-clear levels), `--bare` for no gear, and `--mixed` for a filled backpack loadout. These simulations assume access to recipes and shards. Check actual acquisition pacing during playtesting.

## Historical tuning

# Phase 3 encounter balance

The ten variants expand each dungeon from three regular foes to five. Each regular foe has a 20% chance to appear in room one. Room two excludes the previous foe. Room three still uses the original boss. All new foes use the standard room HP curve and existing sprite sheets with a separate tint. Classic retains its three-action cycle. Tactical uses individual patterns visible in the monster journal.

## Reproduce

Use Node 24 from the repository root.

- `node tools/balance.mjs 100 --lean` tests light equipment.
- `node tools/balance.mjs 100` tests stronger equipment, training and skill ranks.
- `node tools/balance.mjs 100 --lean --saber` changes only the Shadow Abyss weapon.

Each cell below covers 100 seeded attempts for each of five classes, equally weighted. Runs start at full health in the first cycle, take campfires, and auto-battle without manual interventions, stealing, or potions. The exact levels, loadouts and skill ranks are in the script. To compare the old roster, copy that script into the same location on commit c4562a0. These are simulations of specific builds, not player telemetry or an estimate of real win rates.

| Light equipment | Classic before | Classic after | Tactical before | Tactical after |
| --- | ---: | ---: | ---: | ---: |
| Forgotten Forest | 100% | 100% | 100% | 100% |
| Frozen Ruins | 75.6% | 78.4% | 91.2% | 92.0% |
| Burning Citadel | 44.0% | 42.8% | 75.8% | 74.0% |
| Shadow Abyss | 8.8% | 9.2% | 66.2% | 63.4% |
| Dragon Vault | 36.4% | 36.6% | 80.4% | 78.6% |

Stronger builds cleared all 5,000 runs on each roster. Those builds leave little room to measure small changes in difficulty.

## Next experiment

Start with the weapon gap. In Shadow Abyss, level 5 heroes with one training upgrade, Silk Cloak and Iron Dagger reached the boss 87.6% of the time in Classic. Switching only to Glass Saber increased overall clears from 9.2% to 74.4% in Classic and from 63.4% to 94.4% in Tactical. Dragon Vault uses a different loadout, so the cross-area difference alone cannot establish boss difficulty.

Try a +3 or +4 attack weapon before changing boss health. Compare it with a dagger enhancement at the same acquisition cost. Track the number of runs needed to acquire each option and compare class results separately. On the light Classic Burning Citadel benchmark, Mage cleared 89 of 100 attempts and Assassin cleared 10. Investigate armor penetration and first-counter protection before increasing difficulty globally.

## Phase 3.2 playtest

The tables above document the earlier roster test. The results below use the new class stats, the same five classes and 100 seeded trials per class and mode. Each percentage covers 500 runs. These tests do not measure how quickly real players earn materials.

### Weapon progression

Two new Forge recipes fill the gap between the Iron dagger and Glass saber. They use saved relics, preserving the six original recipe IDs. The Tempered knife costs four Iron scraps and 20 gold. The Jade cutter costs one Jade idol and 30 gold.

| Shadow Abyss, light build | Attack bonus | Classic clear | Tactical clear |
| --- | ---: | ---: | ---: |
| Iron dagger | 2 | 14.0% | 73.4% |
| Tempered knife | 3 | 63.6% | 83.2% |
| Jade cutter | 4 | 78.0% | 92.8% |
| Glass saber | 5 | 92.4% | 98.0% |

Run `node tools/balance.mjs 100 --lean`. For the other rows append `"--blade=Tempered knife"`, `"--blade=Jade cutter"` or `--saber`. The knife is the largest jump. Test its acquisition cost with real players before changing enemy HP.

### Class changes

Spellthief, Assassin and Rogue gain two max HP. Execute now triples damage below 40% enemy HP. Existing current HP stays unchanged when loading an active run. The light Classic Burning Citadel Assassin improved from 10 to 48 clears per 100 runs. Mage remained at 89. The gap is smaller but still substantial.

### Optional Apex bosses

After room two in Shadow Abyss or Dragon Vault, choose Apex to fight an elite boss with twice normal HP and +2 damage instead of the regular elite bonuses. The boss keeps elite loot and XP. Defeating it adds 60 gold to the unbanked haul. Slipping past it does not pay this bounty. Rest and regular elite routes are unchanged.

| Standard equipped build | Classic clear | Tactical clear |
| --- | ---: | ---: |
| Shadow Abyss Apex | 61.2% | 79.8% |
| Dragon Vault Apex | 83.4% | 86.2% |

Run `node tools/balance.mjs 100 --apex`. Add `--full` to equip all six named legendaries, Void sigil and Astral pendant in Dragon Vault. This full loadout cleared every first-cycle run. Adding `--cycle=7` reduced full-loadout clears to 57.6% Classic and 86.8% Tactical. Separate a future legendary challenge from normal progression to avoid increasing difficulty for players without the set.

## Phase 3.3 elemental comparisons

The Phase 3.2 light benchmark and Phase 3.3 Neutral results matched across all five areas, classes and both modes. The comparison covers 5,000 simulated runs per version. Tactical Burning Citadel gives the light build an Ash dagger and Mist cloak, so both choices are available without changing gear.

| Tactical Burning Citadel | Clears out of 500 | Clear rate |
| --- | ---: | ---: |
| Fire | 323 | 64.6% |
| Neutral | 429 | 85.8% |
| Frost | 477 | 95.4% |

The Fire Wyrm resists Fire and is weak to Frost. Regular enemies also affect these full-run results. These trials use one matching piece per element. They do not predict how strong a two-piece set will be in every area.

Run `node tools/balance.mjs 100 --lean` and repeat with `--element=Fire` or `--element=Frost`. An element filter only includes Tactical runs where the current loadout unlocks that element.

## Phase 4.1 · Early progression

Run `node tools/farming.mjs 120` with Node 24. Each fresh Spellthief crafts and equips the Iron dagger, fights all three rooms in Classic Forgotten Forest, takes campfires and extracts after the boss. Gold goes to the Blacksmith and then the dagger. The runner ignores gear drops, sells nothing and repeats six times per character.

| First reached +3 | Characters |
| --- | ---: |
| Run 3 | 3 |
| Run 4 | 116 |
| Run 5 | 1 |

All 720 attempts cleared in this seeded sample of 2,160 battles. The characters banked 39,672 gold and 2,880 shards in total. This measures the starter route in runs. It does not estimate playtime, other classes or later dungeon difficulty.

### Tuning and playtesting

- Edit `dist/data/progression.js` for gear chances, quality thresholds, shard payouts, enhancement costs and protection thresholds. Run `npm test` after changes.
- The first boss chest still guarantees a named Legendary while the collection is empty. After five unsuccessful elite or boss chests the next qualifying chest is guaranteed. Extract to keep the item and the updated counter.
- A kill yields shards matching the monster's resistance in either combat mode. Regular guards give one, elites and bosses give two, and Apex bosses give three. Slipping past grants no shards. Extraction banks them and defeat loses them.
- Weapon levels +1 through +3 are guaranteed for gold alone. Higher levels cost matching shards. Chances are 90% through +6, 80% through +9 and 65% for +10. The third attempt at the same level on the same weapon always succeeds. Failure consumes only shards.
- To test +4 on the Iron dagger, upgrade the Blacksmith twice and hunt the Fire Wyrm in Burning Citadel. Find other sources in Base → Monster journal. To check saved progress, reload with shards at risk and extract, then inspect Stash.
- Export your save before playtesting on a separate preview origin. Phase 4.1 reads older slots. Earlier builds may reject a save containing new fields.

## Phase 4.2 · Boss relics

Each boss has one exclusive Legendary bonus drop. The ordinary chest and its guarantee roll independently. Defeat the boss in Classic or Tactical and extract to save the relic or advance its guarantee. Slipping past skips the roll. Owning a copy pauses drops until dismantled. Collection credit survives dismantling.

| Boss | Relic | Equipped effect |
| --- | --- | --- |
| Elder Treant | Heartwood Knot | Campfires heal 2 extra HP |
| Frost Drake | Rimeplate | One extra potion per dungeon |
| Fire Wyrm | Emberclaw Grips | +1 damage before multipliers against elite and Apex enemies |
| Shadow Lord | Duskstep Boots | One extra distraction stone per dungeon |
| Ivory Wyvern | Ivory Aegis | One extra block in boss rooms |

Normal, elite and Apex kills have 25%, 40% and 60% chances respectively. All paths share a separate counter per boss. Three extracted misses guarantee the next kill. Check Gear → Collection for progress. Rates live in `dist/data/progression.js` and items in `dist/data/relics.js`.

The new roll changes the seeded sequence. Repeating `node tools/farming.mjs 120` on Phase 4.2 produced 25, 27, 17 and 51 first Heartwood Knots on runs one through four respectively. All 120 starters found it by the fourth clear. The same 720 clears banked 40,016 gold and 2,880 shards. Two characters reached +3 on run three, 116 on run four and two on run five. This benchmark leaves the new relic unequipped.

## Phase 4.3 · Reforging

At the hideout, dismantle an unequipped drop to collect its usual material and forge dust. Select an item in Gear and choose Reforge. The first roll adds two bonus lines if accepted. Later rolls replace these lines. You can lock either accepted line for one extra dust.

| Tier | Gold per roll | Dust from dismantling | Bonus per line |
| --- | ---: | ---: | ---: |
| Common | 10 | 1 | 1–2 |
| Uncommon | 15 | 1 | 1–2 |
| Rare | 20 | 2 | 1–3 |
| Epic | 25 | 2 | 1–3 |
| Legendary | 30 | 3 | 1–4 |
| Mythic | 35 | 3 | 1–4 |

A roll costs one dust plus gold. One line adds Crit or Drain percentage points, the other adds Stealth or Dex. Existing combat caps still apply. Intrinsic stats, enhancements, passives and sets are preserved. Each unlocked line excludes its previous exact result.

The roll count includes rejected previews. Payment happens before preview. Reopen the item to review a pending choice after closing or reloading. Dismantling is unavailable until you decide. Keep a separate backup before testing because older builds may reject new save fields.

## Phase 4.4 · Bestiary and monster mastery

Progress is per monster per save slot. Classic and Tactical share progress. A lethal action awards one kill before saving the death animation. Loading the animation again, stealing, slipping past and opening chests do not grant additional kills.

| Kills | Regular reward | Boss kills | Boss reward |
| ---: | --- | ---: | --- |
| 1 | Color portrait | 1 | Color portrait |
| 10 | +5% damage | 3 | +10 gold |
| 25 | +10% kill materials | 5 | +1 dungeon material |
| 50 | +10% damage replaces +5% | 10 | +5 percentage points to the exclusive relic roll |
| 100 | Hunter crest | 25 | Sovereign crown |

Direct attacks earn fractional bonus damage after crit, equipment and repeat multipliers, before elemental adjustments and shields. Every 100 hundredths yields one point. Each qualifying material roll from remaining kill attempts adds 10 hundredths. Every tenth roll awards a copy, without extra gold. Remainders persist per monster. Steal, gamble, shard, status and counter rewards are unchanged.

Threshold kills immediately qualify for loot. Boss materials use the first-clear material for that dungeon. A mastered relic roll is 30% normal, 45% elite or 65% Apex. The fourth eligible kill after three extracted misses remains guaranteed. Owning the relic still pauses drops. Mastery perks are independent of the ordinary chest.

The Bestiary shows the probability of each material per roll after luck rerolls and the area cap. Named chest odds are included in gear odds. A boss relic is an independent additional drop. Progress bars show lifetime kills toward the next threshold.

## Phase 4.5 first pass

Run `node tools/balance.mjs 100 --lean` and repeat with `--upgrade=1`. Each cell is a Classic clear rate across 500 seeded runs, 100 per class. Each build uses its own area-specific weapon. Compare columns within each row. The two original columns use the same benchmark harness with the Phase 4.4 game.

| Dungeon | Original +0 | New +0 | Original +1 | New +1 |
| --- | ---: | ---: | ---: | ---: |
| Burning Citadel | 66.0% | 66.0% | 93.8% | 93.8% |
| Shadow Abyss | 14.0% | 26.4% | 62.0% | 83.4% |
| Dragon Vault | 43.6% | 57.6% | 66.6% | 81.2% |

Only the final Classic campfire in the last two dungeons heals 4 HP in cycle zero. Heartwood Knot still adds 2 before the health cap. Elite and Apex routes skip this rest. Reducing Eclipse healing favored Mage disproportionately, so the boss skills stay intact. At +1, Shadow Abyss clears range from 73% to 98% across classes and Dragon Vault from 67% to 100%. Standard builds still clear all 5,000 trials. Player runs with varied gear and manual tactics may differ substantially.

The benchmark reports mean rounds across fights started, including losses. Use `--upgrade=0` through `--upgrade=10` for the equipped weapon or `--mastery=50` to give each monster in the tested dungeon 50 kills. These isolate combat effects and skip acquisition costs. Mastery starts with no fractional carry.

In `node tools/farming.mjs 120`, lowering Blacksmith I from 75 to 50 gold took the number reaching +3 by run three from 17 to 101. All 120 reached it by run four and found Heartwood Knot by the fourth extracted kill. Existing facilities retain their levels. Later costs, shards, reforge prices, mastery thresholds and relic rates stay unchanged. Check late-game upgrade costs and class gaps with mixed loadouts before further tuning.

## Phase 4.7 / Optional hunts

Each new room rolls once while hunts are enabled. The roll is separate from the path choice, boss relics and mastery. After 30 encounters without a Shiny, the next encounter is Shiny. Pausing freezes the counter. Elite and Apex routes keep their own modifiers.

| Form | Base frequency | Signature chance | Extra rewards on defeat |
| --- | ---: | ---: | --- |
| Normal | 80% | 8% | Standard |
| Elite | 12% | 12% | 8 gold and guaranteed gear on clear |
| Shiny | 5% | 25% | 20 gold and one dungeon material |
| Corrupted | 2% | 35% | 24 gold |
| Ancient | 1% | 100% | 40 gold and one dungeon material |

Elite forms have 15% more HP, Ancient forms 20% more. Corrupted monsters heal 1 HP when a damaging counter lands. Each monster has a separate signature roll. Kill 15 guarantees the drop after 14 misses. Ownership pauses rolls. A lost signature remains guaranteed on the next eligible kill until extracted. Signature gear is Mythic and excluded from bulk dismantling. Identical signature powers do not stack.

The four contracts can run together and pay once per save. They count kills while enabled, including kills before a later defeat. Frost means Frost resistance. Claiming an Ancient contract grants Epoch Compass in addition to gold and the Timekeeper badge. Base probabilities are configuration values, not observed player outcomes.

## Phase 5.0 / Dungeon expansion

Run `node tools/balance.mjs 60 --expansion` and add `--lean` or `--apex --upgrade=4` for the other profiles. Each percentage covers 300 seeded auto-battle attempts split evenly across five classes. Both modes use neutral attunement. These measure fixed builds, not live player performance.

| Area | Classic lean | Tactical lean | Classic standard | Tactical standard | Classic Apex +4 | Tactical Apex +4 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Sunken Court | 85.0% | 89.0% | 100% | 99.7% | 77.0% | 82.7% |
| Tempest Spire | 55.3% | 74.0% | 99.3% | 99.3% | 23.7% | 57.7% |

The Court uses 23/28/42 HP and 4 base damage. The Spire uses 26/33/49 HP and 5 base damage. First clears add a Sun crown with 2 Frost shards or a Void heart with 3 Storm shards respectively. The final Classic rest bonus applies to both on cycle zero. Apex is optional and skips that rest. The Spire's Classic Apex route is the steepest step and merits playtesting before further tuning.
