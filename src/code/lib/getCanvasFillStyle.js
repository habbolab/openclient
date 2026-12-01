function getCanvasFillStyle(i, e, t, r = 0, a = 0, s = 0) {
  if (i.texture === Texture.WHITE && !i.fill)
    return ___a.shared
      .setValue(i.color)
      .setAlpha(i.alpha ?? 1)
      .toHexa();
  if (i.fill) {
    if (i.fill instanceof FillPattern) {
      let o = i.fill;
      let d = e.createPattern(o.texture.source.resource, "repeat");
      canvasUtils.applyPatternTransform(d, o.transform, false);
      return d;
    } else if (i.fill instanceof PixiFillGradient) {
      let o = i.fill;
      let d = o.type === "linear";
      let c = o.textureSpace === "local";
      let f = 1;
      let l = 1;
      if (c && t) {
        f = t.width + r;
        l = t.height + r;
      }
      let b;
      let _ = false;
      if (d) {
        let { start: u, end: p } = o;
        b = e.createLinearGradient(u.x * f + a, u.y * l + s, p.x * f + a, p.y * l + s);
        _ = Math.abs(p.x - u.x) < Math.abs((p.y - u.y) * 0.1);
      } else {
        let { center: u, innerRadius: p, outerCenter: m, outerRadius: v } = o;
        b = e.createRadialGradient(u.x * f + a, u.y * l + s, p * f, m.x * f + a, m.y * l + s, v * f);
      }
      if (_ && c && t) {
        let u = t.lineHeight / l;
        for (let p = 0; p < t.lines.length; p++) {
          let m = (p * t.lineHeight + r / 2) / l;
          o.colorStops.forEach((v) => {
            let w = m + v.offset * u;
            w = Math.max(0, Math.min(1, w));
            b.addColorStop(
              Math.floor(w * gradientStopPrecision) / gradientStopPrecision,
              ___a.shared.setValue(v.color).toHex(),
            );
          });
        }
      } else
        o.colorStops.forEach((u) => {
          b.addColorStop(u.offset, ___a.shared.setValue(u.color).toHex());
        });
      return b;
    }
  } else {
    let o = e.createPattern(i.texture.source.resource, "repeat");
    let d = i.matrix.copyTo(Matrix.shared);
    d.scale(i.texture.source.pixelWidth, i.texture.source.pixelHeight);
    o.setTransform(d);
    return o;
  }
  warn("FillStyle not recognised", i);
  return "red";
}
var gradientStopPrecision;
var initGetCanvasFillStyle = __esm(() => {
  "use strict";

  initColor();
  initMatrix();
  initCanvasUtils();
  initTexture();
  initWarn();
  initFillGradient();
  initFillPattern();
  gradientStopPrecision = 1e5;
  __name(getCanvasFillStyle, "getCanvasFillStyle");
});
