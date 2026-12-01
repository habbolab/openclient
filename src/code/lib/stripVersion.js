function stripVersion(i, e) {
  return e ? i.replace("#version 300 es", "") : i;
}
var initStripVersion = __esm(() => {
  "use strict";

  __name(stripVersion, "stripVersion");
});
