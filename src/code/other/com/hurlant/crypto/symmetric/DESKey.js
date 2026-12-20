var DESKey = class DESKey {
  static {
    __name(this, "DESKey");
  }
  keyBytes;
  _desEncryptor;
  _desDecryptor;
  constructor(key) {
    this.keyBytes = DESKey.fitKeyBytes(key, 8);
    this._desEncryptor = desModule.default.DES.create({ type: "encrypt", key: this.keyBytes, padding: false });
    this._desDecryptor = desModule.default.DES.create({ type: "decrypt", key: this.keyBytes, padding: false });
  }
  decrypt(data, offset = 0) {
    this.transform(this._desDecryptor, data, offset);
  }
  dispose() {
    if (this.keyBytes != null) {
      this.keyBytes.fill(0);
    }
    this.keyBytes = null;
    this._desEncryptor = null;
    this._desDecryptor = null;
    Memory.gc();
  }
  encrypt(data, offset = 0) {
    this.transform(this._desEncryptor, data, offset);
  }
  getBlockSize() {
    return 8;
  }
  toString() {
    return "des";
  }
  static fitKeyBytes(key, length) {
    let uint8Array = new Uint8Array(length);
    uint8Array.set(key.toUint8Array().slice(0, length));
    return uint8Array;
  }
  transform(cipher, data, offset) {
    if (cipher == null) throw new Error("DESKey has been disposed.");
    let numbers = byteArrayToNumbers(data);
    let block = numbers.slice(offset, offset + this.getBlockSize());
    let output = new Array(this.getBlockSize()).fill(0);
    cipher._update(block, 0, output, 0);
    numbers.splice(offset, output.length, ...output.map((value) => value & 255));
    replaceBytes(data, numbers);
  }
};
