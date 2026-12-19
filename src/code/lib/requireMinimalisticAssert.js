var requireMinimalisticAssert = __commonJS((aVi, hbt) => {
  "use strict";

  hbt.exports = ubt;
  function ubt(i, e) {
    if (!i) throw new Error(e || "Assertion failed");
  }
  __name(ubt, "assert");
  ubt.equal = __name(function (e, t, r) {
    if (e != t) throw new Error(r || "Assertion failed: " + e + " != " + t);
  }, "assertEqual");
});
