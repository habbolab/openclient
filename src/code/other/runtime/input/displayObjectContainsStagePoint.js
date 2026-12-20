function displayObjectContainsStagePoint(displayObject, stageX, stageY) {
  let pixiContainer = displayObject.getPixiContainer?.() ?? null;
  if (pixiContainer == null) return false;
  let hitArea = pixiContainer.hitArea;
  if (hitArea?.contains != null) {
    let hitAreaGlobalToLocal = displayObject.globalToLocal?.bind(displayObject);
    if (hitAreaGlobalToLocal == null) return false;
    let hitAreaPoint = hitAreaGlobalToLocal(new FlashPoint(stageX, stageY));
    if (hitArea.contains(hitAreaPoint.x, hitAreaPoint.y)) return true;
    if ((displayObject.getDisplayChildren?.().length ?? 0) === 0 || displayObject.mouseChildren === false) return false;
  }
  let bounds = pixiContainer.getBounds?.();
  if (
    bounds != null &&
    Number.isFinite(bounds.x) &&
    Number.isFinite(bounds.y) &&
    Number.isFinite(bounds.width) &&
    Number.isFinite(bounds.height)
  )
    return (
      stageX >= bounds.x && stageY >= bounds.y && stageX < bounds.x + bounds.width && stageY < bounds.y + bounds.height
    );
  let globalToLocal = displayObject.globalToLocal?.bind(displayObject);
  if (globalToLocal == null) return false;
  let localPoint = globalToLocal(new FlashPoint(stageX, stageY));
  let localBounds = pixiContainer.getLocalBounds?.();
  return localBounds == null
    ? false
    : localPoint.x >= localBounds.x &&
        localPoint.y >= localBounds.y &&
        localPoint.x < localBounds.x + localBounds.width &&
        localPoint.y < localBounds.y + localBounds.height;
}
__name(displayObjectContainsStagePoint, "displayObjectContainsStagePoint");
