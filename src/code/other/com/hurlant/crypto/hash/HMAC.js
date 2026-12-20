var HMAC = class {
  static {
    __name(this, "HMAC");
  }
  _macHash;
  _macBits;
  constructor(macHash, macBits = 0) {
    this._macHash = macHash;
    this._macBits = macBits;
  }
  getHashSize() {
    return this._macBits !== 0 ? this._macBits / 8 : (this._macHash?.getHashSize() ?? 0);
  }
  compute(key, message) {
    if (this._macHash == null) throw new Error("HMAC has been disposed.");
    let inputSize = this._macHash.getInputSize();
    let paddedKey = key.length > inputSize ? this._macHash.hash(key) : ByteArray.fromBytesCopy(key.toUint8Array());
    for (; paddedKey.length < inputSize;) paddedKey.writeByte(0);
    let keyBytes = paddedKey.toUint8Array();
    let byteArray = new ByteArray();
    let byteArray2 = new ByteArray();
    for (let keyByte of keyBytes) {
      byteArray.writeByte(keyByte ^ 54);
      byteArray2.writeByte(keyByte ^ 92);
    }
    byteArray.position = keyBytes.length;
    byteArray.writeBytes(message);
    let innerHash = this._macHash.hash(byteArray);
    byteArray2.position = keyBytes.length;
    byteArray2.writeBytes(innerHash);
    let result = this._macHash.hash(byteArray2);
    if (this._macBits > 0 && this._macBits < 8 * result.length) {
      result.length = this._macBits / 8;
    }
    result.position = 0;
    return result;
  }
  dispose() {
    this._macHash = null;
    this._macBits = 0;
  }
  toString() {
    return `hmac-${this._macBits > 0 ? `${this._macBits}-` : ""}${this._macHash?.toString() ?? ""}`;
  }
};
