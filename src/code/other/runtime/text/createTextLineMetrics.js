function createTextLineMetrics(i, e, t = 0) {
  return new TextLineMetrics(
    0,
    i,
    Math.max(1, Math.round(e.lineHeight)),
    Math.round(e.ascent),
    Math.round(e.descent),
    Math.round(e.lineGap + t),
  );
}
__name(createTextLineMetrics, "createTextLineMetrics");
