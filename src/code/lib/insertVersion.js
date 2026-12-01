function insertVersion(i, e) {
  return e
    ? `#version 300 es
${i}`
    : i;
}
var initInsertVersion = __esm(() => {
  "use strict";

  __name(insertVersion, "insertVersion");
});
