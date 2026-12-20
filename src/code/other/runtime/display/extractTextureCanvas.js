function extractTextureCanvas(texture) {
  let applicationRenderer = getApplicationRenderer();
  if (applicationRenderer?.render == null || applicationRenderer.extract == null) return null;
  let isGpu = "gpu" in applicationRenderer;
  let isCanvasRenderer = applicationRenderer.name === "canvas";
  if (
    (isGpu || isCanvasRenderer) &&
    texture.noFrame &&
    texture.orig === texture.frame &&
    texture.trim == null &&
    texture.rotate === 0 &&
    texture.source.resolution === 1
  )
    return extractCanvas(applicationRenderer, { target: texture });
  let sprite = new Sprite(texture);
  let blurFilter = "gl" in applicationRenderer ? new createBoxBlurFilter(0, false) : null;
  if (blurFilter != null) {
    blurFilter.blendMode = "none";
    sprite.filters = [blurFilter];
  }
  let renderTexture = RenderTexture.create({
    width: Math.max(1, texture.orig.width),
    height: Math.max(1, texture.orig.height),
    resolution: 1,
  });
  try {
    applicationRenderer.render({ container: sprite, target: renderTexture, clear: true });
    return extractCanvas(applicationRenderer, {
      target: renderTexture,
      resolution: 1,
      antialias: false,
      clearColor: "#00000000",
    });
  } finally {
    sprite.destroy();
    renderTexture.destroy(true);
    blurFilter?.destroy();
  }
}
__name(extractTextureCanvas, "extractTextureCanvas");
