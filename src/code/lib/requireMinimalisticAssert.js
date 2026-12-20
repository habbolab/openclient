var requireMinimalisticAssert = __commonJS((aVi, hbt) => {
  "use strict";

  hbt.exports = ubt;
  function ubt(condition, message) {
    if (!condition) throw new Error(message || "Assertion failed");
  }
  __name(ubt, "assert");
  ubt.equal = __name(function (actual, expected, message) {
    if (actual != expected) throw new Error(message || "Assertion failed: " + actual + " != " + expected);
  }, "assertEqual");
});
