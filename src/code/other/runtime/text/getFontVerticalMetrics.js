function getFontVerticalMetrics(i, e, t) {
  let parsedFont = getParsedFont(i, e, t);
  if (parsedFont == null) return null;
  let fontKey = createFontKey(i, e, t);
  let s = fontMetricsByKey.get(fontKey);
  if (s != null) return s;
  let o = readFontVerticalMetrics(parsedFont);
  fontMetricsByKey.set(fontKey, o);
  return o;
}
__name(getFontVerticalMetrics, "getFontVerticalMetrics");
