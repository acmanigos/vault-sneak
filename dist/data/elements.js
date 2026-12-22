// Index matches the saved material/family ID. Never reorder these entries.
export const elements = ['Fire', 'Frost', 'Nature', 'Storm', 'Light', 'Shadow']

export function strength(element, wear, items) {
  if (!Number.isInteger(element) || !elements[element]) return 0
  return Math.min(2, wear.filter(id => id >= 0 && items[id]?.[2] === element).length)
}

export function matchup(monster, element, power) {
  if (!power) return 0
  if (monster.weak === elements[element]) return power
  return monster.resist === elements[element] ? -1 : 0
}

// Apply once per action, after multipliers but before shields and multi-hit splitting.
export function elementalDamage(amount, delta) {
  return amount > 0 ? Math.max(1, amount + delta) : 0
}
