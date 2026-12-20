function renderContainerToTexture(texture, container, clear = false) {
  let applicationRenderer = getApplicationRenderer();
  return applicationRenderer == null
    ? false
    : (forceNearestScaleMode(texture),
      setNearestScaleModeDeep(container),
      applicationRenderer.render({ container, target: texture, clear }),
      true);
}
__name(renderContainerToTexture, "renderContainerToTexture_");
