function combineLineMetrics(lineMetrics, leading = 0) {
  if (lineMetrics.length === 0)
    return { ascent: 0, descent: 0, lineGap: 0, lineHeight: Math.max(1, leading), baseline: 0 };
  let maxAscent = 0;
  let maxDescent = 0;
  let maxLineGap = 0;
  for (let metrics of lineMetrics) {
    maxAscent = Math.max(maxAscent, metrics.ascent);
    maxDescent = Math.max(maxDescent, metrics.descent);
    maxLineGap = Math.max(maxLineGap, metrics.lineGap);
  }
  return {
    ascent: maxAscent,
    descent: maxDescent,
    lineGap: maxLineGap,
    lineHeight: maxAscent + maxDescent + maxLineGap + leading,
    baseline: maxAscent,
  };
}
__name(combineLineMetrics, "combineLineMetrics");
