function createRenderTexture(width, height) {
  let renderTexture = RenderTexture.create({
    width: Math.max(1, Math.round(width)),
    height: Math.max(1, Math.round(height)),
  });
  applyNearestScaleMode(renderTexture);
  return renderTexture;
}
__name(createRenderTexture, "createRenderTexture");
