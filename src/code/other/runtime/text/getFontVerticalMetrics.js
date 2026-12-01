function getFontVerticalMetrics(i, e, t) {
  let r = getParsedFont(i, e, t);
  if (r == null) return null;
  let a = createFontKey(i, e, t);
  let s = fontMetricsByKey.get(a);
  if (s != null) return s;
  let o = readFontVerticalMetrics(r);
  fontMetricsByKey.set(a, o);
  return o;
}
__name(getFontVerticalMetrics, "getFontVerticalMetrics");
