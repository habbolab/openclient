function blurCanvas(i, e) {
  if (e.quality === 0 || (e.blurX <= 1 && e.blurY <= 1)) return i;
  let applicationRenderer = getApplicationRenderer();
  if (applicationRenderer?.render == null || applicationRenderer.extract == null) return null;
  if (applicationRenderer.name === "canvas") return blurCanvasPixels(i, e);
  let r = [];
  let a = null;
  let s = null;
  let o = null;
  try {
    for (let i = 0; i < e.quality; i++) {
      if (e.blurX > 1) {
        r.push(new createBoxBlurFilter(e.blurX, true));
      }
      if (e.blurY > 1) {
        r.push(new createBoxBlurFilter(e.blurY, false));
      }
    }
    a = createCanvasTexture(i);
    a.source.update();
    setNearestScaleMode(a);
    s = new Sprite(a);
    s.filters = r;
    o = RenderTexture.create({ width: i.width, height: i.height, resolution: 1 });
    applicationRenderer.render({ container: s, target: o, clear: true });
    return extractTextureCanvas(o);
  } finally {
    s?.destroy();
    o?.destroy(true);
    a?.destroy(true);
    for (let d of r) d.destroy();
  }
}
__name(blurCanvas, "blurCanvas");
