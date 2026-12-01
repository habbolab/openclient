var requireEde = __commonJS((GDi, Sct) => {
  "use strict";

  var Ogt = requireMinimalisticAssert();
  var Fgt = requireInherits();
  var kct = requireCipher();
  var $7 = requireDesCipher();
  function Hgt(i, e) {
    Ogt.equal(e.length, 24, "Invalid key length");
    var t = e.slice(0, 8);
    var r = e.slice(8, 16);
    var a = e.slice(16, 24);
    if (i === "encrypt") {
      this.ciphers = [
        $7.create({ type: "encrypt", key: t }),
        $7.create({ type: "decrypt", key: r }),
        $7.create({ type: "encrypt", key: a }),
      ];
    } else {
      this.ciphers = [
        $7.create({ type: "decrypt", key: a }),
        $7.create({ type: "encrypt", key: r }),
        $7.create({ type: "decrypt", key: t }),
      ];
    }
  }
  __name(Hgt, "EDEState");
  function Hy(i) {
    kct.call(this, i);
    var e = new Hgt(this.type, this.options.key);
    this._edeState = e;
  }
  __name(Hy, "EDE");
  Fgt(Hy, kct);
  Sct.exports = Hy;
  Hy.create = __name(function (e) {
    return new Hy(e);
  }, "create");
  Hy.prototype._update = __name(function (e, t, r, a) {
    var s = this._edeState;
    s.ciphers[0]._update(e, t, r, a);
    s.ciphers[1]._update(r, a, r, a);
    s.ciphers[2]._update(r, a, r, a);
  }, "_update");
  Hy.prototype._pad = $7.prototype._pad;
  Hy.prototype._unpad = $7.prototype._unpad;
});
