var DESKey = class DESKey {
  static {
    __name(this, "DESKey");
  }
  keyBytes;
  _desEncryptor;
  _desDecryptor;
  constructor(e) {
    this.keyBytes = DESKey.fitKeyBytes(e, 8);
    this._desEncryptor = desModule.default.DES.create({ type: "encrypt", key: this.keyBytes, padding: false });
    this._desDecryptor = desModule.default.DES.create({ type: "decrypt", key: this.keyBytes, padding: false });
  }
  decrypt(e, t = 0) {
    this.transform(this._desDecryptor, e, t);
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
  encrypt(e, t = 0) {
    this.transform(this._desEncryptor, e, t);
  }
  getBlockSize() {
    return 8;
  }
  toString() {
    return "des";
  }
  static fitKeyBytes(e, t) {
    let uint8Array = new Uint8Array(t);
    uint8Array.set(e.toUint8Array().slice(0, t));
    return uint8Array;
  }
  transform(e, t, r) {
    if (e == null) throw new Error("DESKey has been disposed.");
    let a = byteArrayToNumbers(t);
    let s = a.slice(r, r + this.getBlockSize());
    let o = new Array(this.getBlockSize()).fill(0);
    e._update(s, 0, o, 0);
    a.splice(r, o.length, ...o.map((d) => d & 255));
    replaceBytes(t, a);
  }
};
