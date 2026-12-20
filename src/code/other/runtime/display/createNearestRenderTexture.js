function createNearestRenderTexture(width, height) {
  let renderTexture = RenderTexture.create({
    width: Math.max(1, Math.round(width)),
    height: Math.max(1, Math.round(height)),
  });
  forceNearestScaleMode(renderTexture);
  return renderTexture;
}
__name(createNearestRenderTexture, "createNearestRenderTexture");
