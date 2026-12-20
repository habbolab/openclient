function renderPaletteMap(sourceTexture, redPalette, greenPalette, bluePalette, alphaPalette) {
  let applicationRenderer = getApplicationRenderer();
  if (applicationRenderer?.render == null) return null;
  let redTexture = null;
  let greenTexture = null;
  let blueTexture = null;
  let alphaTexture = null;
  let renderTexture = null;
  try {
    let paletteCanvas = createPaletteCanvas(redPalette, BitmapDataChannel.RED);
    let paletteCanvas2 = createPaletteCanvas(greenPalette, BitmapDataChannel.GREEN);
    let paletteCanvas3 = createPaletteCanvas(bluePalette, BitmapDataChannel.BLUE);
    let paletteCanvas4 = createPaletteCanvas(alphaPalette, BitmapDataChannel.ALPHA);
    if (paletteCanvas == null || paletteCanvas2 == null || paletteCanvas3 == null || paletteCanvas4 == null)
      return null;
    redTexture = createCanvasTexture(paletteCanvas);
    greenTexture = createCanvasTexture(paletteCanvas2);
    blueTexture = createCanvasTexture(paletteCanvas3);
    alphaTexture = createCanvasTexture(paletteCanvas4);
    redTexture.source.update();
    greenTexture.source.update();
    blueTexture.source.update();
    alphaTexture.source.update();
    let paletteMapFilter = new PaletteMapFilter(redTexture, greenTexture, blueTexture, alphaTexture);
    let sprite = new Sprite(sourceTexture);
    sprite.filters = [paletteMapFilter];
    sprite.position.set(0, 0);
    sprite.width = Math.max(1, Math.round(sourceTexture.orig.width));
    sprite.height = Math.max(1, Math.round(sourceTexture.orig.height));
    renderTexture = RenderTexture.create({
      width: Math.max(1, Math.round(sourceTexture.orig.width)),
      height: Math.max(1, Math.round(sourceTexture.orig.height)),
      resolution: sourceTexture.source.resolution,
    });
    try {
      applicationRenderer.render({ container: sprite, target: renderTexture, clear: true });
    } finally {
      sprite.destroy();
      paletteMapFilter.destroy();
    }
    return renderTexture;
  } catch {
    renderTexture?.destroy(true);
    return null;
  } finally {
    redTexture?.destroy(true);
    greenTexture?.destroy(true);
    blueTexture?.destroy(true);
    alphaTexture?.destroy(true);
  }
}
__name(renderPaletteMap, "renderPaletteMap");
