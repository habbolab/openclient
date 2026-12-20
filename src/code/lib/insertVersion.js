function insertVersion(source, isWebGL2) {
  return isWebGL2
    ? `#version 300 es
${source}`
    : source;
}
var initInsertVersion = __esm(() => {
  "use strict";

  __name(insertVersion, "insertVersion");
});
