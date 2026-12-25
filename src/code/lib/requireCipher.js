var requireCipher = __commonJS((unused, pbt) => {
  "use strict";

  var Ayt = requireMinimalisticAssert();
  function Cipher(options) {
    this.options = options;
    this.type = this.options.type;
    this.blockSize = 8;
    this._init();
    this.buffer = new Array(this.blockSize);
    this.bufferOff = 0;
    this.padding = options.padding !== false;
  }
  __name(Cipher, "Cipher");
  pbt.exports = Cipher;
  Cipher.prototype._init = __name(function () {}, "_init");
  Cipher.prototype.update = __name(function (data) {
    return data.length === 0 ? [] : this.type === "decrypt" ? this._updateDecrypt(data) : this._updateEncrypt(data);
  }, "update");
  Cipher.prototype._buffer = __name(function (data, offset) {
    for (var count = Math.min(this.buffer.length - this.bufferOff, data.length - offset), i = 0; i < count; i++)
      this.buffer[this.bufferOff + i] = data[offset + i];
    this.bufferOff += count;
    return count;
  }, "_buffer");
  Cipher.prototype._flushBuffer = __name(function (out, outOffset) {
    this._update(this.buffer, 0, out, outOffset);
    this.bufferOff = 0;
    return this.blockSize;
  }, "_flushBuffer");
  Cipher.prototype._updateEncrypt = __name(function (data) {
    var inputOffset = 0;
    var outputOffset = 0;
    var blockCount = ((this.bufferOff + data.length) / this.blockSize) | 0;
    var out = new Array(blockCount * this.blockSize);
    if (this.bufferOff !== 0) {
      inputOffset += this._buffer(data, inputOffset);
      if (this.bufferOff === this.buffer.length) {
        outputOffset += this._flushBuffer(out, outputOffset);
      }
    }
    for (
      var end = data.length - ((data.length - inputOffset) % this.blockSize);
      inputOffset < end;
      inputOffset += this.blockSize
    ) {
      this._update(data, inputOffset, out, outputOffset);
      outputOffset += this.blockSize;
    }
    for (; inputOffset < data.length; inputOffset++, this.bufferOff++) this.buffer[this.bufferOff] = data[inputOffset];
    return out;
  }, "_updateEncrypt");
  Cipher.prototype._updateDecrypt = __name(function (data) {
    for (
      var inputOffset = 0,
        outputOffset = 0,
        i = Math.ceil((this.bufferOff + data.length) / this.blockSize) - 1,
        out = new Array(i * this.blockSize);
      i > 0;
      i--
    ) {
      inputOffset += this._buffer(data, inputOffset);
      outputOffset += this._flushBuffer(out, outputOffset);
    }
    inputOffset += this._buffer(data, inputOffset);
    return out;
  }, "_updateDecrypt");
  Cipher.prototype.final = __name(function (data) {
    var head;
    if (data) {
      head = this.update(data);
    }
    var tail;
    if (this.type === "encrypt") {
      tail = this._finalEncrypt();
    } else {
      tail = this._finalDecrypt();
    }
    return head ? head.concat(tail) : tail;
  }, "final");
  Cipher.prototype._pad = __name(function (buffer, offset) {
    if (offset === 0) return false;
    for (; offset < buffer.length;) buffer[offset++] = 0;
    return true;
  }, "_pad");
  Cipher.prototype._finalEncrypt = __name(function () {
    if (!this._pad(this.buffer, this.bufferOff)) return [];
    var out = new Array(this.blockSize);
    this._update(this.buffer, 0, out, 0);
    return out;
  }, "_finalEncrypt");
  Cipher.prototype._unpad = __name(function (buffer) {
    return buffer;
  }, "_unpad");
  Cipher.prototype._finalDecrypt = __name(function () {
    Ayt.equal(this.bufferOff, this.blockSize, "Not enough data to decrypt");
    var out = new Array(this.blockSize);
    this._flushBuffer(out, 0);
    return this._unpad(out);
  }, "_finalDecrypt");
});
