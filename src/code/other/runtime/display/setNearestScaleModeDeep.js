function setNearestScaleModeDeep(displayObject) {
  if (displayObject == null || typeof displayObject != "object") return;
  let node = displayObject;
  forceNearestScaleMode(node.texture ?? null);
  if (Array.isArray(node.children)) for (let child of node.children) setNearestScaleModeDeep(child);
}
__name(setNearestScaleModeDeep, "setNearestScaleModeDeep");
