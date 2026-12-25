var requireMinimalisticAssert = __commonJS((unused, hbt) => {
  "use strict";

  hbt.exports = assert;
  function assert(condition, message) {
    if (!condition) throw new Error(message || "Assertion failed");
  }
  __name(assert, "assert");
  assert.equal = __name(function (actual, expected, message) {
    if (actual != expected) throw new Error(message || "Assertion failed: " + actual + " != " + expected);
  }, "assertEqual");
});
