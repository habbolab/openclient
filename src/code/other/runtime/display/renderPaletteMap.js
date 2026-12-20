function renderPaletteMap(i, e, t, r, a) {
  let applicationRenderer = getApplicationRenderer();
  if (applicationRenderer?.render == null) return null;
  let o = null;
  let d = null;
  let c = null;
  let f = null;
  let l = null;
  try {
    let paletteCanvas = createPaletteCanvas(e, BitmapDataChannel.RED);
    let paletteCanvas2 = createPaletteCanvas(t, BitmapDataChannel.GREEN);
    let paletteCanvas3 = createPaletteCanvas(r, BitmapDataChannel.BLUE);
    let p = createPaletteCanvas(a, BitmapDataChannel.ALPHA);
    if (paletteCanvas == null || paletteCanvas2 == null || paletteCanvas3 == null || p == null) return null;
    o = createCanvasTexture(paletteCanvas);
    d = createCanvasTexture(paletteCanvas2);
    c = createCanvasTexture(paletteCanvas3);
    f = createCanvasTexture(p);
    o.source.update();
    d.source.update();
    c.source.update();
    f.source.update();
    let paletteMapFilter = new PaletteMapFilter(o, d, c, f);
    let sprite = new Sprite(i);
    sprite.filters = [paletteMapFilter];
    sprite.position.set(0, 0);
    sprite.width = Math.max(1, Math.round(i.orig.width));
    sprite.height = Math.max(1, Math.round(i.orig.height));
    l = RenderTexture.create({
      width: Math.max(1, Math.round(i.orig.width)),
      height: Math.max(1, Math.round(i.orig.height)),
      resolution: i.source.resolution,
    });
    try {
      applicationRenderer.render({ container: sprite, target: l, clear: true });
    } finally {
      sprite.destroy();
      paletteMapFilter.destroy();
    }
    return l;
  } catch {
    l?.destroy(true);
    return null;
  } finally {
    o?.destroy(true);
    d?.destroy(true);
    c?.destroy(true);
    f?.destroy(true);
  }
}
__name(renderPaletteMap, "renderPaletteMap");
