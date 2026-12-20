function renderContainerToTexture(i, e, clear = false) {
  let applicationRenderer = getApplicationRenderer();
  return applicationRenderer == null
    ? false
    : (forceNearestScaleMode(i),
      setNearestScaleModeDeep(e),
      applicationRenderer.render({ container: e, target: i, clear }),
      true);
}
__name(renderContainerToTexture, "renderContainerToTexture_");
