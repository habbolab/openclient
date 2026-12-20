function extractSvgUrlId(value) {
  let match = value.match(/url\s*\(\s*['"]?\s*#([^'"\s)]+)\s*['"]?\s*\)/i);
  return match ? match[1] : "";
}
var initExtractSvgUrlId = __esm(() => {
  "use strict";

  __name(extractSvgUrlId, "extractSvgUrlId");
});
