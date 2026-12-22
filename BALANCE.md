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
