var AESKey = class {
  static {
    __name(this, "AESKey");
  }
  _rawKeyBytes;
  _keyByteLength;
  _ecbCipher;
  constructor(e) {
    this._rawKeyBytes = e.toUint8Array().slice();
    this._keyByteLength = e.length;
    this._ecbCipher = new aesJs.default.ModeOfOperation.ecb(this._rawKeyBytes);
  }
  decrypt(e, t = 0) {
    this.transform(e, t, "decrypt");
  }
  dispose() {
    if (this._rawKeyBytes != null) {
      this._rawKeyBytes.fill(0);
    }
    this._rawKeyBytes = null;
    this._ecbCipher = null;
    Memory.gc();
  }
  encrypt(e, t = 0) {
    this.transform(e, t, "encrypt");
  }
  getBlockSize() {
    return 16;
  }
  toString() {
    return `aes${8 * this._keyByteLength}`;
  }
  transform(e, t, r) {
    if (this._ecbCipher == null) throw new Error("AESKey has been disposed.");
    let a = byteArrayToNumbers(e);
    let s = Uint8Array.from(a.slice(t, t + this.getBlockSize()));
    let o = r === "encrypt" ? this._ecbCipher.encrypt(s) : this._ecbCipher.decrypt(s);
    a.splice(t, o.length, ...Array.from(o));
    replaceBytes(e, a);
  }
};
