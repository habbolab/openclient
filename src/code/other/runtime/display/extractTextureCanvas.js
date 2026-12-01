function extractTextureCanvas(i) {
  let e = getApplicationRenderer();
  if (e?.render == null || e.extract == null) return null;
  let t = "gpu" in e;
  let r = e.name === "canvas";
  if ((t || r) && i.noFrame && i.orig === i.frame && i.trim == null && i.rotate === 0 && i.source.resolution === 1)
    return extractCanvas(e, { target: i });
  let a = new Sprite(i);
  let s = "gl" in e ? new createBoxBlurFilter(0, false) : null;
  if (s != null) {
    s.blendMode = "none";
    a.filters = [s];
  }
  let o = RenderTexture.create({ width: Math.max(1, i.orig.width), height: Math.max(1, i.orig.height), resolution: 1 });
  try {
    e.render({ container: a, target: o, clear: true });
    return extractCanvas(e, { target: o, resolution: 1, antialias: false, clearColor: "#00000000" });
  } finally {
    a.destroy();
    o.destroy(true);
    s?.destroy();
  }
}
__name(extractTextureCanvas, "extractTextureCanvas");
