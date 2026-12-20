function createTextLineMetrics(width, metrics, extraLeading = 0) {
  return new TextLineMetrics(
    0,
    width,
    Math.max(1, Math.round(metrics.lineHeight)),
    Math.round(metrics.ascent),
    Math.round(metrics.descent),
    Math.round(metrics.lineGap + extraLeading),
  );
}
__name(createTextLineMetrics, "createTextLineMetrics");
