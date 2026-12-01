var USE_TYPO_METRICS_FLAG = 128;
var fontBytesByKey = new Map();
var fontMetricsByKey = new Map();
var parsedFontsByKey = new Map();
function createFontKey(i, e = "400", t = "normal") {
  return `${i.trim().toLowerCase()}|${String(e).trim().toLowerCase()}|${String(t).trim().toLowerCase()}`;
}
__name(createFontKey, "createFontKey");
