var requireCipher = __commonJS((LDi, Mct) => {
  "use strict";

  var Tgt = requireMinimalisticAssert();
  function ku(i) {
    this.options = i;
    this.type = this.options.type;
    this.blockSize = 8;
    this._init();
    this.buffer = new Array(this.blockSize);
    this.bufferOff = 0;
    this.padding = i.padding !== false;
  }
  __name(ku, "Cipher");
  Mct.exports = ku;
  ku.prototype._init = __name(function () {}, "_init");
  ku.prototype.update = __name(function (e) {
    return e.length === 0 ? [] : this.type === "decrypt" ? this._updateDecrypt(e) : this._updateEncrypt(e);
  }, "update");
  ku.prototype._buffer = __name(function (e, t) {
    for (var r = Math.min(this.buffer.length - this.bufferOff, e.length - t), a = 0; a < r; a++)
      this.buffer[this.bufferOff + a] = e[t + a];
    this.bufferOff += r;
    return r;
  }, "_buffer");
  ku.prototype._flushBuffer = __name(function (e, t) {
    this._update(this.buffer, 0, e, t);
    this.bufferOff = 0;
    return this.blockSize;
  }, "_flushBuffer");
  ku.prototype._updateEncrypt = __name(function (e) {
    var t = 0;
    var r = 0;
    var a = ((this.bufferOff + e.length) / this.blockSize) | 0;
    var s = new Array(a * this.blockSize);
    if (this.bufferOff !== 0) {
      t += this._buffer(e, t);
      if (this.bufferOff === this.buffer.length) {
        r += this._flushBuffer(s, r);
      }
    }
    for (var o = e.length - ((e.length - t) % this.blockSize); t < o; t += this.blockSize) {
      this._update(e, t, s, r);
      r += this.blockSize;
    }
    for (; t < e.length; t++, this.bufferOff++) this.buffer[this.bufferOff] = e[t];
    return s;
  }, "_updateEncrypt");
  ku.prototype._updateDecrypt = __name(function (e) {
    for (
      var t = 0,
        r = 0,
        a = Math.ceil((this.bufferOff + e.length) / this.blockSize) - 1,
        s = new Array(a * this.blockSize);
      a > 0;
      a--
    ) {
      t += this._buffer(e, t);
      r += this._flushBuffer(s, r);
    }
    t += this._buffer(e, t);
    return s;
  }, "_updateDecrypt");
  ku.prototype.final = __name(function (e) {
    var t;
    if (e) {
      t = this.update(e);
    }
    var r;
    if (this.type === "encrypt") {
      r = this._finalEncrypt();
    } else {
      r = this._finalDecrypt();
    }
    return t ? t.concat(r) : r;
  }, "final");
  ku.prototype._pad = __name(function (e, t) {
    if (t === 0) return false;
    for (; t < e.length;) e[t++] = 0;
    return true;
  }, "_pad");
  ku.prototype._finalEncrypt = __name(function () {
    if (!this._pad(this.buffer, this.bufferOff)) return [];
    var e = new Array(this.blockSize);
    this._update(this.buffer, 0, e, 0);
    return e;
  }, "_finalEncrypt");
  ku.prototype._unpad = __name(function (e) {
    return e;
  }, "_unpad");
  ku.prototype._finalDecrypt = __name(function () {
    Tgt.equal(this.bufferOff, this.blockSize, "Not enough data to decrypt");
    var e = new Array(this.blockSize);
    this._flushBuffer(e, 0);
    return this._unpad(e);
  }, "_finalDecrypt");
});
