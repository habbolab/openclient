function getCanvasFillStyle(i, e, t, r = 0, a = 0, s = 0) {
  if (i.texture === Texture.WHITE && !i.fill)
    return ___a.shared
      .setValue(i.color)
      .setAlpha(i.alpha ?? 1)
      .toHexa();
  if (i.fill) {
    if (i.fill instanceof FillPattern) {
      let fill = i.fill;
      let pattern = e.createPattern(fill.texture.source.resource, "repeat");
      canvasUtils.applyPatternTransform(pattern, fill.transform, false);
      return pattern;
    } else if (i.fill instanceof PixiFillGradient) {
      let fill = i.fill;
      let d = fill.type === "linear";
      let c = fill.textureSpace === "local";
      let f = 1;
      let l = 1;
      if (c && t) {
        f = t.width + r;
        l = t.height + r;
      }
      let b;
      let _ = false;
      if (d) {
        let { start: u, end: p } = fill;
        b = e.createLinearGradient(u.x * f + a, u.y * l + s, p.x * f + a, p.y * l + s);
        _ = Math.abs(p.x - u.x) < Math.abs((p.y - u.y) * 0.1);
      } else {
        let { center: u, innerRadius: p, outerCenter: m, outerRadius: v } = fill;
        b = e.createRadialGradient(u.x * f + a, u.y * l + s, p * f, m.x * f + a, m.y * l + s, v * f);
      }
      if (_ && c && t) {
        let u = t.lineHeight / l;
        for (let i = 0; i < t.lines.length; i++) {
          let m = (i * t.lineHeight + r / 2) / l;
          fill.colorStops.forEach((v) => {
            let w = m + v.offset * u;
            w = Math.max(0, Math.min(1, w));
            b.addColorStop(
              Math.floor(w * gradientStopPrecision) / gradientStopPrecision,
              ___a.shared.setValue(v.color).toHex(),
            );
          });
        }
      } else
        fill.colorStops.forEach((u) => {
          b.addColorStop(u.offset, ___a.shared.setValue(u.color).toHex());
        });
      return b;
    }
  } else {
    let pattern = e.createPattern(i.texture.source.resource, "repeat");
    let d = i.matrix.copyTo(Matrix.shared);
    d.scale(i.texture.source.pixelWidth, i.texture.source.pixelHeight);
    pattern.setTransform(d);
    return pattern;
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
