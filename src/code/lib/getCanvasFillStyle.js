function getCanvasFillStyle(i, context, metrics, padding = 0, offsetX = 0, offsetY = 0) {
  if (i.texture === Texture.WHITE && !i.fill)
    return ___a.shared
      .setValue(i.color)
      .setAlpha(i.alpha ?? 1)
      .toHexa();
  if (i.fill) {
    if (i.fill instanceof FillPattern) {
      let fill = i.fill;
      let pattern = context.createPattern(fill.texture.source.resource, "repeat");
      canvasUtils.applyPatternTransform(pattern, fill.transform, false);
      return pattern;
    } else if (i.fill instanceof PixiFillGradient) {
      let fill = i.fill;
      let d = fill.type === "linear";
      let isLocalSpace = fill.textureSpace === "local";
      let scaleX = 1;
      let scaleY = 1;
      if (isLocalSpace && metrics) {
        scaleX = metrics.width + padding;
        scaleY = metrics.height + padding;
      }
      let gradient;
      let isVertical = false;
      if (d) {
        let { start: u, end: p } = fill;
        gradient = context.createLinearGradient(
          u.x * scaleX + offsetX,
          u.y * scaleY + offsetY,
          p.x * scaleX + offsetX,
          p.y * scaleY + offsetY,
        );
        isVertical = Math.abs(p.x - u.x) < Math.abs((p.y - u.y) * 0.1);
      } else {
        let { center: u, innerRadius: p, outerCenter: m, outerRadius } = fill;
        gradient = context.createRadialGradient(
          u.x * scaleX + offsetX,
          u.y * scaleY + offsetY,
          p * scaleX,
          m.x * scaleX + offsetX,
          m.y * scaleY + offsetY,
          outerRadius * scaleX,
        );
      }
      if (isVertical && isLocalSpace && metrics) {
        let u = metrics.lineHeight / scaleY;
        for (let i = 0; i < metrics.lines.length; i++) {
          let m = (i * metrics.lineHeight + padding / 2) / scaleY;
          fill.colorStops.forEach((colorStop) => {
            let stopOffset = m + colorStop.offset * u;
            stopOffset = Math.max(0, Math.min(1, stopOffset));
            gradient.addColorStop(
              Math.floor(stopOffset * gradientStopPrecision) / gradientStopPrecision,
              ___a.shared.setValue(colorStop.color).toHex(),
            );
          });
        }
      } else
        fill.colorStops.forEach((colorStop) => {
          gradient.addColorStop(colorStop.offset, ___a.shared.setValue(colorStop.color).toHex());
        });
      return gradient;
    }
  } else {
    let pattern = context.createPattern(i.texture.source.resource, "repeat");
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
