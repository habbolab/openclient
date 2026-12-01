function setNearestScaleModeDeep(i) {
  if (i == null || typeof i != "object") return;
  let e = i;
  forceNearestScaleMode(e.texture ?? null);
  if (Array.isArray(e.children)) for (let t of e.children) setNearestScaleModeDeep(t);
}
__name(setNearestScaleModeDeep, "setNearestScaleModeDeep");
