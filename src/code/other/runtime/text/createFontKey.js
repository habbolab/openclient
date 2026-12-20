var USE_TYPO_METRICS_FLAG = 128;
var fontBytesByKey = new Map();
var fontMetricsByKey = new Map();
var parsedFontsByKey = new Map();
function createFontKey(family, weight = "400", style = "normal") {
  return `${family.trim().toLowerCase()}|${String(weight).trim().toLowerCase()}|${String(style).trim().toLowerCase()}`;
}
__name(createFontKey, "createFontKey");
