var requireInherits = __commonJS((unused, _Xe) => {
  "use strict";

  if (typeof Object.create == "function") {
    _Xe.exports = __name(function (ctor, superCtor) {
      if (superCtor) {
        ctor.super_ = superCtor;
        ctor.prototype = Object.create(superCtor.prototype, {
          constructor: { value: ctor, enumerable: false, writable: true, configurable: true },
        });
      }
    }, "inherits");
  } else {
    _Xe.exports = __name(function (ctor, superCtor) {
      if (superCtor) {
        ctor.super_ = superCtor;
        var TempCtor = __name(function () {}, "TempCtor");
        TempCtor.prototype = superCtor.prototype;
        ctor.prototype = new TempCtor();
        ctor.prototype.constructor = ctor;
      }
    }, "inherits");
  }
});
