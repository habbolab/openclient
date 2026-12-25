var requireEde = __commonJS((unused, xbt) => {
  "use strict";

  var Nyt = requireMinimalisticAssert();
  var Oyt = requireInherits();
  var Ibt = requireCipher();
  var DesCipher = requireDesCipher();
  function EDEState(type, key) {
    Nyt.equal(key.length, 24, "Invalid key length");
    var firstKey = key.slice(0, 8);
    var secondKey = key.slice(8, 16);
    var thirdKey = key.slice(16, 24);
    if (type === "encrypt") {
      this.ciphers = [
        DesCipher.create({ type: "encrypt", key: firstKey }),
        DesCipher.create({ type: "decrypt", key: secondKey }),
        DesCipher.create({ type: "encrypt", key: thirdKey }),
      ];
    } else {
      this.ciphers = [
        DesCipher.create({ type: "decrypt", key: thirdKey }),
        DesCipher.create({ type: "encrypt", key: secondKey }),
        DesCipher.create({ type: "decrypt", key: firstKey }),
      ];
    }
  }
  __name(EDEState, "EDEState");
  function Ede(options) {
    Ibt.call(this, options);
    var fyt = new EDEState(this.type, this.options.key);
    this._edeState = fyt;
  }
  __name(Ede, "EDE");
  Oyt(Ede, Ibt);
  xbt.exports = Ede;
  Ede.create = __name(function (options) {
    return new Ede(options);
  }, "create");
  Ede.prototype._update = __name(function (input, inputOffset, output, outputOffset) {
    var edeState = this._edeState;
    edeState.ciphers[0]._update(input, inputOffset, output, outputOffset);
    edeState.ciphers[1]._update(output, outputOffset, output, outputOffset);
    edeState.ciphers[2]._update(output, outputOffset, output, outputOffset);
  }, "_update");
  Ede.prototype._pad = DesCipher.prototype._pad;
  Ede.prototype._unpad = DesCipher.prototype._unpad;
});
