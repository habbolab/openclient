var requireCbc = __commonJS((wbt) => {
  "use strict";

  var Syt = requireMinimalisticAssert();
  var Pyt = requireInherits();
  var ale = {};
  function Lyt(i) {
    Syt.equal(i.length, 8, "Invalid IV length");
    this.iv = new Array(8);
    for (var e = 0; e < this.iv.length; e++) this.iv[e] = i[e];
  }
  __name(Lyt, "CBCState");
  function Dyt(i) {
    function e(s) {
      i.call(this, s);
      this._cbcInit();
    }
    __name(e, "CBC");
    Pyt(e, i);
    for (var t = Object.keys(ale), r = 0; r < t.length; r++) {
      var a = t[r];
      e.prototype[a] = ale[a];
    }
    e.create = __name(function (o) {
      return new e(o);
    }, "create");
    return e;
  }
  __name(Dyt, "instantiate");
  wbt.instantiate = Dyt;
  ale._cbcInit = __name(function () {
    var lyt = new Lyt(this.options.iv);
    this._cbcState = lyt;
  }, "_cbcInit");
  ale._update = __name(function (e, t, r, a) {
    var cbcState = this._cbcState;
    var prototype = this.constructor.super_.prototype;
    var d = cbcState.iv;
    if (this.type === "encrypt") {
      for (var c = 0; c < this.blockSize; c++) d[c] ^= e[t + c];
      prototype._update.call(this, d, 0, r, a);
      for (var c = 0; c < this.blockSize; c++) d[c] = r[a + c];
    } else {
      prototype._update.call(this, e, t, r, a);
      for (var c = 0; c < this.blockSize; c++) r[a + c] ^= d[c];
      for (var c = 0; c < this.blockSize; c++) d[c] = e[t + c];
    }
  }, "_update");
});
