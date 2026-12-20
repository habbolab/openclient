var AESKey = class {
  static {
    __name(this, "AESKey");
  }
  _rawKeyBytes;
  _keyByteLength;
  _ecbCipher;
  constructor(key) {
    this._rawKeyBytes = key.toUint8Array().slice();
    this._keyByteLength = key.length;
    this._ecbCipher = new aesJs.default.ModeOfOperation.ecb(this._rawKeyBytes);
  }
  decrypt(data, offset = 0) {
    this.transform(data, offset, "decrypt");
  }
  dispose() {
    if (this._rawKeyBytes != null) {
      this._rawKeyBytes.fill(0);
    }
    this._rawKeyBytes = null;
    this._ecbCipher = null;
    Memory.gc();
  }
  encrypt(data, offset = 0) {
    this.transform(data, offset, "encrypt");
  }
  getBlockSize() {
    return 16;
  }
  toString() {
    return `aes${8 * this._keyByteLength}`;
  }
  transform(data, offset, mode) {
    if (this._ecbCipher == null) throw new Error("AESKey has been disposed.");
    let numbers = byteArrayToNumbers(data);
    let block = Uint8Array.from(numbers.slice(offset, offset + this.getBlockSize()));
    let result = mode === "encrypt" ? this._ecbCipher.encrypt(block) : this._ecbCipher.decrypt(block);
    numbers.splice(offset, result.length, ...Array.from(result));
    replaceBytes(data, numbers);
  }
};
