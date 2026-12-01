function combineLineMetrics(i, e = 0) {
  if (i.length === 0) return { ascent: 0, descent: 0, lineGap: 0, lineHeight: Math.max(1, e), baseline: 0 };
  let t = 0;
  let r = 0;
  let a = 0;
  for (let s of i) {
    t = Math.max(t, s.ascent);
    r = Math.max(r, s.descent);
    a = Math.max(a, s.lineGap);
  }
  return { ascent: t, descent: r, lineGap: a, lineHeight: t + r + a + e, baseline: t };
}
__name(combineLineMetrics, "combineLineMetrics");
