var requireInherits = __commonJS((dVi, _Xe) => {
  "use strict";

  if (typeof Object.create == "function") {
    _Xe.exports = __name(function (e, t) {
      if (t) {
        e.super_ = t;
        e.prototype = Object.create(t.prototype, {
          constructor: { value: e, enumerable: false, writable: true, configurable: true },
        });
      }
    }, "inherits");
  } else {
    _Xe.exports = __name(function (e, t) {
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
