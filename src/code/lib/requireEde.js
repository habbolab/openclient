var requireEde = __commonJS((uVi, xbt) => {
  "use strict";

  var Nyt = requireMinimalisticAssert();
  var Oyt = requireInherits();
  var Ibt = requireCipher();
  var T7 = requireDesCipher();
  function Fyt(i, e) {
    Nyt.equal(e.length, 24, "Invalid key length");
    var t = e.slice(0, 8);
    var r = e.slice(8, 16);
    var a = e.slice(16, 24);
    if (i === "encrypt") {
      this.ciphers = [
        T7.create({ type: "encrypt", key: t }),
        T7.create({ type: "decrypt", key: r }),
        T7.create({ type: "encrypt", key: a }),
      ];
    } else {
      this.ciphers = [
        T7.create({ type: "decrypt", key: a }),
        T7.create({ type: "encrypt", key: r }),
        T7.create({ type: "decrypt", key: t }),
      ];
    }
  }
  __name(Fyt, "EDEState");
  function EI(i) {
    Ibt.call(this, i);
    var fyt = new Fyt(this.type, this.options.key);
    this._edeState = fyt;
  }
  __name(EI, "EDE");
  Oyt(EI, Ibt);
  xbt.exports = EI;
  EI.create = __name(function (e) {
    return new EI(e);
  }, "create");
  EI.prototype._update = __name(function (e, t, r, a) {
    var edeState = this._edeState;
    edeState.ciphers[0]._update(e, t, r, a);
    edeState.ciphers[1]._update(r, a, r, a);
    edeState.ciphers[2]._update(r, a, r, a);
  }, "_update");
  EI.prototype._pad = T7.prototype._pad;
  EI.prototype._unpad = T7.prototype._unpad;
});
