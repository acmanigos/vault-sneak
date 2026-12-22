// Installed at startup so gameplay modules never need to import their own views.
export let render, inspectGear, skillMenu, revealLoot

export function connectViews(views) {
  ;({ render, inspectGear, skillMenu, revealLoot } = views)
}
