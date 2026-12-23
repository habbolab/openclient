var requireCbc = __commonJS((wbt) => {
  "use strict";

  var Syt = requireMinimalisticAssert();
  var Pyt = requireInherits();
  var nle = {};
  function Lyt(initialVector) {
    Syt.equal(initialVector.length, 8, "Invalid IV length");
    this.iv = new Array(8);
    for (var index = 0; index < this.iv.length; index++) this.iv[index] = initialVector[index];
  }
  __name(Lyt, "CBCState");
  function Dyt(Base) {
    function CBC(options) {
      Base.call(this, options);
      this._cbcInit();
    }
    __name(CBC, "CBC");
    Pyt(CBC, Base);
    for (var keys = Object.keys(nle), index = 0; index < keys.length; index++) {
      var key = keys[index];
      CBC.prototype[key] = nle[key];
    }
    CBC.create = __name(function (options) {
      return new CBC(options);
    }, "create");
    return CBC;
  }
  __name(Dyt, "instantiate");
  wbt.instantiate = Dyt;
  nle._cbcInit = __name(function () {
    var lyt = new Lyt(this.options.iv);
    this._cbcState = lyt;
  }, "_cbcInit");
  nle._update = __name(function (input, inputOffset, output, outputOffset) {
    var cbcState = this._cbcState;
    var prototype = this.constructor.super_.prototype;
    var chainVector = cbcState.iv;
    if (this.type === "encrypt") {
      for (var index = 0; index < this.blockSize; index++) chainVector[index] ^= input[inputOffset + index];
      prototype._update.call(this, chainVector, 0, output, outputOffset);
      for (var index = 0; index < this.blockSize; index++) chainVector[index] = output[outputOffset + index];
    } else {
      prototype._update.call(this, input, inputOffset, output, outputOffset);
      for (var index = 0; index < this.blockSize; index++) output[outputOffset + index] ^= chainVector[index];
      for (var index = 0; index < this.blockSize; index++) chainVector[index] = input[inputOffset + index];
    }
  }, "_update");
});
