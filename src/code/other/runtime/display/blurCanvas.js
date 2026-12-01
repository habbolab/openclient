function blurCanvas(i, e) {
  if (e.quality === 0 || (e.blurX <= 1 && e.blurY <= 1)) return i;
  let t = getApplicationRenderer();
  if (t?.render == null || t.extract == null) return null;
  if (t.name === "canvas") return blurCanvasPixels(i, e);
  let r = [];
  let a = null;
  let s = null;
  let o = null;
  try {
    for (let d = 0; d < e.quality; d++) {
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
    t.render({ container: s, target: o, clear: true });
    return extractTextureCanvas(o);
  } finally {
    s?.destroy();
    o?.destroy(true);
    a?.destroy(true);
    for (let d of r) d.destroy();
  }
}
__name(blurCanvas, "blurCanvas");
