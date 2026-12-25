var requireDesCipher = __commonJS((unused, vbt) => {
  "use strict";

  var mbt = requireMinimalisticAssert();
  var Tyt = requireInherits();
  var desUtils = requireDesUtils();
  var gbt = requireCipher();
  function DESState() {
    this.tmp = new Array(2);
    this.keys = null;
  }
  __name(DESState, "DESState");
  function DES(options) {
    gbt.call(this, options);
    var ryt = new DESState();
    this._desState = ryt;
    this.deriveKeys(ryt, options.key);
  }
  __name(DES, "DES");
  Tyt(DES, gbt);
  vbt.exports = DES;
  DES.create = __name(function (options) {
    return new DES(options);
  }, "create");
  var kyt = [1, 1, 2, 2, 2, 2, 2, 2, 1, 2, 2, 2, 2, 2, 2, 1];
  DES.prototype.deriveKeys = __name(function (state, key) {
    state.keys = new Array(32);
    mbt.equal(key.length, this.blockSize, "Invalid key length");
    var left = desUtils.readUInt32BE(key, 0);
    var right = desUtils.readUInt32BE(key, 4);
    desUtils.pc1(left, right, state.tmp, 0);
    left = state.tmp[0];
    right = state.tmp[1];
    for (var i = 0; i < state.keys.length; i += 2) {
      var shift = kyt[i >>> 1];
      left = desUtils.r28shl(left, shift);
      right = desUtils.r28shl(right, shift);
      desUtils.pc2(left, right, state.keys, i);
    }
  }, "deriveKeys");
  DES.prototype._update = __name(function (input, inputOffset, output, outputOffset) {
    var desState = this._desState;
    var left = desUtils.readUInt32BE(input, inputOffset);
    var right = desUtils.readUInt32BE(input, inputOffset + 4);
    desUtils.ip(left, right, desState.tmp, 0);
    left = desState.tmp[0];
    right = desState.tmp[1];
    if (this.type === "encrypt") {
      this._encrypt(desState, left, right, desState.tmp, 0);
    } else {
      this._decrypt(desState, left, right, desState.tmp, 0);
    }
    left = desState.tmp[0];
    right = desState.tmp[1];
    desUtils.writeUInt32BE(output, left, outputOffset);
    desUtils.writeUInt32BE(output, right, outputOffset + 4);
  }, "_update");
  DES.prototype._pad = __name(function (buffer, offset) {
    if (this.padding === false) return false;
    for (var padLength = buffer.length - offset, i = offset; i < buffer.length; i++) buffer[i] = padLength;
    return true;
  }, "_pad");
  DES.prototype._unpad = __name(function (buffer) {
    if (this.padding === false) return buffer;
    for (var padLength = buffer[buffer.length - 1], i = buffer.length - padLength; i < buffer.length; i++)
      mbt.equal(buffer[i], padLength);
    return buffer.slice(0, buffer.length - padLength);
  }, "_unpad");
  DES.prototype._encrypt = __name(function (state, left, right, output, outputOffset) {
    for (var leftHalf = left, rightHalf = right, i = 0; i < state.keys.length; i += 2) {
      var keyA = state.keys[i];
      var keyB = state.keys[i + 1];
      desUtils.expand(rightHalf, state.tmp, 0);
      keyA ^= state.tmp[0];
      keyB ^= state.tmp[1];
      var substituted = desUtils.substitute(keyA, keyB);
      var permuted = desUtils.permute(substituted);
      var previousHalf = rightHalf;
      rightHalf = (leftHalf ^ permuted) >>> 0;
      leftHalf = previousHalf;
    }
    desUtils.rip(rightHalf, leftHalf, output, outputOffset);
  }, "_encrypt");
  DES.prototype._decrypt = __name(function (state, left, right, output, outputOffset) {
    for (var rightHalf = right, leftHalf = left, i = state.keys.length - 2; i >= 0; i -= 2) {
      var keyA = state.keys[i];
      var keyB = state.keys[i + 1];
      desUtils.expand(rightHalf, state.tmp, 0);
      keyA ^= state.tmp[0];
      keyB ^= state.tmp[1];
      var substituted = desUtils.substitute(keyA, keyB);
      var permuted = desUtils.permute(substituted);
      var previousHalf = rightHalf;
      rightHalf = (leftHalf ^ permuted) >>> 0;
      leftHalf = previousHalf;
    }
    desUtils.rip(rightHalf, leftHalf, output, outputOffset);
  }, "_decrypt");
});
