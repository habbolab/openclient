function stripVersion(source, shouldStrip) {
  return shouldStrip ? source.replace("#version 300 es", "") : source;
}
var initStripVersion = __esm(() => {
  "use strict";

  __name(stripVersion, "stripVersion");
});
