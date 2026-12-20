function getFontVerticalMetrics(family, weight, style) {
  let parsedFont = getParsedFont(family, weight, style);
  if (parsedFont == null) return null;
  let fontKey = createFontKey(family, weight, style);
  let cachedMetrics = fontMetricsByKey.get(fontKey);
  if (cachedMetrics != null) return cachedMetrics;
  let metrics = readFontVerticalMetrics(parsedFont);
  fontMetricsByKey.set(fontKey, metrics);
  return metrics;
}
__name(getFontVerticalMetrics, "getFontVerticalMetrics");
