function scaleFontMetrics(metrics, fontSize, extraLeading = 0) {
  let scale = fontSize / Math.max(1, metrics.unitsPerEm);
  let ascent = metrics.ascender * scale;
  let descent = Math.abs(metrics.descender) * scale;
  let lineGap = metrics.lineGap * scale;
  let lineHeight = ascent + descent + lineGap + extraLeading;
  return { ascent, descent, lineGap, lineHeight, baseline: ascent };
}
__name(scaleFontMetrics, "scaleFontMetrics");
