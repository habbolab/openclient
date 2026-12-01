function renderPaletteMap(i, e, t, r, a) {
  let s = getApplicationRenderer();
  if (s?.render == null) return null;
  let o = null;
  let d = null;
  let c = null;
  let f = null;
  let l = null;
  try {
    let b = createPaletteCanvas(e, BitmapDataChannel.RED);
    let _ = createPaletteCanvas(t, BitmapDataChannel.GREEN);
    let u = createPaletteCanvas(r, BitmapDataChannel.BLUE);
    let p = createPaletteCanvas(a, BitmapDataChannel.ALPHA);
    if (b == null || _ == null || u == null || p == null) return null;
    o = createCanvasTexture(b);
    d = createCanvasTexture(_);
    c = createCanvasTexture(u);
    f = createCanvasTexture(p);
    o.source.update();
    d.source.update();
    c.source.update();
    f.source.update();
    let m = new PaletteMapFilter(o, d, c, f);
    let v = new Sprite(i);
    v.filters = [m];
    v.position.set(0, 0);
    v.width = Math.max(1, Math.round(i.orig.width));
    v.height = Math.max(1, Math.round(i.orig.height));
    l = RenderTexture.create({
      width: Math.max(1, Math.round(i.orig.width)),
      height: Math.max(1, Math.round(i.orig.height)),
      resolution: i.source.resolution,
    });
    try {
      s.render({ container: v, target: l, clear: true });
    } finally {
      v.destroy();
      m.destroy();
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
