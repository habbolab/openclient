var TripleDESKey = class TripleDESKey extends DESKey {
  static {
    __name(this, "TripleDESKey");
  }
  constructor(key) {
    super(ByteArray.fromBytesCopy(TripleDESKey.expandTripleKeyBytes(key)));
    this.keyBytes = TripleDESKey.expandTripleKeyBytes(key);
    this._desEncryptor = desJs.default.EDE.create({ type: "encrypt", key: this.keyBytes, padding: false });
    this._desDecryptor = desJs.default.EDE.create({ type: "decrypt", key: this.keyBytes, padding: false });
  }
  dispose() {
    super.dispose();
    Memory.gc();
  }
  toString() {
    return "3des";
  }
  static expandTripleKeyBytes(key) {
    let keyBytes = key.toUint8Array();
    if (keyBytes.length >= 24) return keyBytes.slice(0, 24);
    if (keyBytes.length >= 16) {
      let uint8Array = new Uint8Array(24);
      uint8Array.set(keyBytes.slice(0, 16), 0);
      uint8Array.set(keyBytes.slice(0, 8), 16);
      return uint8Array;
    }
    return DESKey.fitKeyBytes(key, 24);
  }
};
