var requireInherits = __commonJS((NDi, Cje) => {
  "use strict";

  if (typeof Object.create == "function") {
    Cje.exports = __name(function (e, t) {
      if (t) {
        e.super_ = t;
        e.prototype = Object.create(t.prototype, {
          constructor: { value: e, enumerable: false, writable: true, configurable: true },
        });
      }
    }, "inherits");
  } else {
    Cje.exports = __name(function (e, t) {
      if (t) {
        e.super_ = t;
        var r = __name(function () {}, "TempCtor");
        r.prototype = t.prototype;
        e.prototype = new r();
        e.prototype.constructor = e;
      }
    }, "inherits");
  }
});
