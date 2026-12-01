function renderContainerToTexture(i, e, t = false) {
  let r = getApplicationRenderer();
  return r == null
    ? false
    : (forceNearestScaleMode(i), setNearestScaleModeDeep(e), r.render({ container: e, target: i, clear: t }), true);
}
__name(renderContainerToTexture, "renderContainerToTexture_");
