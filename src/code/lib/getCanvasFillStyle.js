function getCanvasFillStyle(style, context, metrics, padding = 0, offsetX = 0, offsetY = 0) {
  if (style.texture === Texture.WHITE && !style.fill)
    return ColorClass.shared
      .setValue(style.color)
      .setAlpha(style.alpha ?? 1)
      .toHexa();
  if (style.fill) {
    if (style.fill instanceof FillPattern) {
      let fill = style.fill;
      let pattern = context.createPattern(fill.texture.source.resource, "repeat");
      canvasUtils.applyPatternTransform(pattern, fill.transform, false);
      return pattern;
    } else if (style.fill instanceof PixiFillGradient) {
      let fill = style.fill;
      let isLinear = fill.type === "linear";
      let isLocalSpace = fill.textureSpace === "local";
      let scaleX = 1;
      let scaleY = 1;
      if (isLocalSpace && metrics) {
        scaleX = metrics.width + padding;
        scaleY = metrics.height + padding;
      }
      let gradient;
      let isVertical = false;
      if (isLinear) {
        let { start, end } = fill;
        gradient = context.createLinearGradient(
          start.x * scaleX + offsetX,
          start.y * scaleY + offsetY,
          end.x * scaleX + offsetX,
          end.y * scaleY + offsetY,
        );
        isVertical = Math.abs(end.x - start.x) < Math.abs((end.y - start.y) * 0.1);
      } else {
        let { center, innerRadius, outerCenter, outerRadius } = fill;
        gradient = context.createRadialGradient(
          center.x * scaleX + offsetX,
          center.y * scaleY + offsetY,
          innerRadius * scaleX,
          outerCenter.x * scaleX + offsetX,
          outerCenter.y * scaleY + offsetY,
          outerRadius * scaleX,
        );
      }
      if (isVertical && isLocalSpace && metrics) {
        let lineHeightRatio = metrics.lineHeight / scaleY;
        for (let i = 0; i < metrics.lines.length; i++) {
          let lineStart = (i * metrics.lineHeight + padding / 2) / scaleY;
          fill.colorStops.forEach((colorStop) => {
            let stopOffset = lineStart + colorStop.offset * lineHeightRatio;
            stopOffset = Math.max(0, Math.min(1, stopOffset));
            gradient.addColorStop(
              Math.floor(stopOffset * gradientStopPrecision) / gradientStopPrecision,
              ColorClass.shared.setValue(colorStop.color).toHex(),
            );
          });
        }
      } else
        fill.colorStops.forEach((colorStop) => {
          gradient.addColorStop(colorStop.offset, ColorClass.shared.setValue(colorStop.color).toHex());
        });
      return gradient;
    }
  } else {
    let pattern = context.createPattern(style.texture.source.resource, "repeat");
    let patternMatrix = style.matrix.copyTo(Matrix.shared);
    patternMatrix.scale(style.texture.source.pixelWidth, style.texture.source.pixelHeight);
    pattern.setTransform(patternMatrix);
    return pattern;
  }
  warn("FillStyle not recognised", style);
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
