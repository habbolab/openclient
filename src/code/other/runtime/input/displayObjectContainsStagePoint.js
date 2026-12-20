function displayObjectContainsStagePoint(i, e, t) {
  let pixiContainer = i.getPixiContainer?.() ?? null;
  if (pixiContainer == null) return false;
  let hitArea = pixiContainer.hitArea;
  if (hitArea?.contains != null) {
    let f = i.globalToLocal?.bind(i);
    if (f == null) return false;
    let l = f(new FlashPoint(e, t));
    if (hitArea.contains(l.x, l.y)) return true;
    if ((i.getDisplayChildren?.().length ?? 0) === 0 || i.mouseChildren === false) return false;
  }
  let bounds = pixiContainer.getBounds?.();
  if (
    bounds != null &&
    Number.isFinite(bounds.x) &&
    Number.isFinite(bounds.y) &&
    Number.isFinite(bounds.width) &&
    Number.isFinite(bounds.height)
  )
    return e >= bounds.x && t >= bounds.y && e < bounds.x + bounds.width && t < bounds.y + bounds.height;
  let o = i.globalToLocal?.bind(i);
  if (o == null) return false;
  let d = o(new FlashPoint(e, t));
  let localBounds = pixiContainer.getLocalBounds?.();
  return localBounds == null
    ? false
    : d.x >= localBounds.x &&
        d.y >= localBounds.y &&
        d.x < localBounds.x + localBounds.width &&
        d.y < localBounds.y + localBounds.height;
}
__name(displayObjectContainsStagePoint, "displayObjectContainsStagePoint");
