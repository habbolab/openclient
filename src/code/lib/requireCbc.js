var requireCbc = __commonJS((Tct) => {
  "use strict";

  var Pgt = requireMinimalisticAssert();
  var Lgt = requireInherits();
  var Ace = {};
  function Dgt(i) {
    Pgt.equal(i.length, 8, "Invalid IV length");
    this.iv = new Array(8);
    for (var e = 0; e < this.iv.length; e++) this.iv[e] = i[e];
  }
  __name(Dgt, "CBCState");
  function Ngt(i) {
    function e(s) {
      i.call(this, s);
      this._cbcInit();
    }
    __name(e, "CBC");
    Lgt(e, i);
    for (var t = Object.keys(Ace), r = 0; r < t.length; r++) {
      var a = t[r];
      e.prototype[a] = Ace[a];
    }
    e.create = __name(function (o) {
      return new e(o);
    }, "create");
    return e;
  }
  __name(Ngt, "instantiate");
  Tct.instantiate = Ngt;
  Ace._cbcInit = __name(function () {
    var e = new Dgt(this.options.iv);
    this._cbcState = e;
  }, "_cbcInit");
  Ace._update = __name(function (e, t, r, a) {
    var s = this._cbcState;
    var o = this.constructor.super_.prototype;
    var d = s.iv;
    if (this.type === "encrypt") {
      for (var c = 0; c < this.blockSize; c++) d[c] ^= e[t + c];
      o._update.call(this, d, 0, r, a);
      for (var c = 0; c < this.blockSize; c++) d[c] = r[a + c];
    } else {
      o._update.call(this, e, t, r, a);
      for (var c = 0; c < this.blockSize; c++) r[a + c] ^= d[c];
      for (var c = 0; c < this.blockSize; c++) d[c] = e[t + c];
    }
  }, "_update");
});
