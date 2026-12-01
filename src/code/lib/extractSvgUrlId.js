function extractSvgUrlId(i) {
  let e = i.match(/url\s*\(\s*['"]?\s*#([^'"\s)]+)\s*['"]?\s*\)/i);
  return e ? e[1] : "";
}
var initExtractSvgUrlId = __esm(() => {
  "use strict";

  __name(extractSvgUrlId, "extractSvgUrlId");
});
