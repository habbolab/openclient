function extractTextureCanvas(i) {
  let applicationRenderer = getApplicationRenderer();
  if (applicationRenderer?.render == null || applicationRenderer.extract == null) return null;
  let t = "gpu" in applicationRenderer;
  let r = applicationRenderer.name === "canvas";
  if ((t || r) && i.noFrame && i.orig === i.frame && i.trim == null && i.rotate === 0 && i.source.resolution === 1)
    return extractCanvas(applicationRenderer, { target: i });
  let sprite = new Sprite(i);
  let s = "gl" in applicationRenderer ? new createBoxBlurFilter(0, false) : null;
  if (s != null) {
    s.blendMode = "none";
    sprite.filters = [s];
  }
  let o = RenderTexture.create({ width: Math.max(1, i.orig.width), height: Math.max(1, i.orig.height), resolution: 1 });
  try {
    applicationRenderer.render({ container: sprite, target: o, clear: true });
    return extractCanvas(applicationRenderer, { target: o, resolution: 1, antialias: false, clearColor: "#00000000" });
  } finally {
    sprite.destroy();
    o.destroy(true);
    s?.destroy();
  }
}
__name(extractTextureCanvas, "extractTextureCanvas");
