function warn(...args) {
  if (warnCount !== maxWarnings) {
    warnCount++;
    if (warnCount === maxWarnings) {
      console.warn("PixiJS Warning: too many warnings, no more warnings will be reported to the console by PixiJS.");
    } else {
      console.warn("PixiJS Warning: ", ...args);
    }
  }
}
var warnCount;
var maxWarnings;
var initWarn = __esm(() => {
  "use strict";

  warnCount = 0;
  maxWarnings = 500;
  __name(warn, "warn");
});
