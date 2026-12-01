var requireMinimalisticAssert = __commonJS((SDi, Ect) => {
  "use strict";

  Ect.exports = Cct;
  function Cct(i, e) {
    if (!i) throw new Error(e || "Assertion failed");
  }
  __name(Cct, "assert");
  Cct.equal = __name(function (e, t, r) {
    if (e != t) throw new Error(r || "Assertion failed: " + e + " != " + t);
  }, "assertEqual");
});
