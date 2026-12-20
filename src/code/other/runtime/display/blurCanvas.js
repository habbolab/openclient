function blurCanvas(canvas, blurSettings) {
  if (blurSettings.quality === 0 || (blurSettings.blurX <= 1 && blurSettings.blurY <= 1)) return canvas;
  let applicationRenderer = getApplicationRenderer();
  if (applicationRenderer?.render == null || applicationRenderer.extract == null) return null;
  if (applicationRenderer.name === "canvas") return blurCanvasPixels(canvas, blurSettings);
  let blurFilters = [];
  let texture = null;
  let sprite = null;
  let renderTexture = null;
  try {
    for (let i = 0; i < blurSettings.quality; i++) {
      if (blurSettings.blurX > 1) {
        blurFilters.push(new createBoxBlurFilter(blurSettings.blurX, true));
      }
      if (blurSettings.blurY > 1) {
        blurFilters.push(new createBoxBlurFilter(blurSettings.blurY, false));
      }
    }
    texture = createCanvasTexture(canvas);
    texture.source.update();
    setNearestScaleMode(texture);
    sprite = new Sprite(texture);
    sprite.filters = blurFilters;
    renderTexture = RenderTexture.create({ width: canvas.width, height: canvas.height, resolution: 1 });
    applicationRenderer.render({ container: sprite, target: renderTexture, clear: true });
    return extractTextureCanvas(renderTexture);
  } finally {
    sprite?.destroy();
    renderTexture?.destroy(true);
    texture?.destroy(true);
    for (let blurFilter of blurFilters) blurFilter.destroy();
  }
}
__name(blurCanvas, "blurCanvas");
