function scaleFontMetrics(i, e, t = 0) {
  let r = e / Math.max(1, i.unitsPerEm);
  let a = i.ascender * r;
  let s = Math.abs(i.descender) * r;
  let o = i.lineGap * r;
  let d = a + s + o + t;
  return { ascent: a, descent: s, lineGap: o, lineHeight: d, baseline: a };
}
__name(scaleFontMetrics, "scaleFontMetrics");
