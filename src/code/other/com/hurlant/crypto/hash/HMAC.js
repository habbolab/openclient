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
  compute(e, t) {
    if (this._macHash == null) throw new Error("HMAC has been disposed.");
    let inputSize = this._macHash.getInputSize();
    let a = e.length > inputSize ? this._macHash.hash(e) : ByteArray.fromBytesCopy(e.toUint8Array());
    for (; a.length < inputSize;) a.writeByte(0);
    let s = a.toUint8Array();
    let byteArray = new ByteArray();
    let byteArray2 = new ByteArray();
    for (let l of s) {
      byteArray.writeByte(l ^ 54);
      byteArray2.writeByte(l ^ 92);
    }
    byteArray.position = s.length;
    byteArray.writeBytes(t);
    let c = this._macHash.hash(byteArray);
    byteArray2.position = s.length;
    byteArray2.writeBytes(c);
    let f = this._macHash.hash(byteArray2);
    if (this._macBits > 0 && this._macBits < 8 * f.length) {
      f.length = this._macBits / 8;
    }
    f.position = 0;
    return f;
  }
  dispose() {
    this._macHash = null;
    this._macBits = 0;
  }
  toString() {
    return `hmac-${this._macBits > 0 ? `${this._macBits}-` : ""}${this._macHash?.toString() ?? ""}`;
  }
};
