var HMAC = class {
  static {
    __name(this, "HMAC");
  }
  _macHash;
  _macBits;
  constructor(e, t = 0) {
    this._macHash = e;
    this._macBits = t;
  }
  getHashSize() {
    return this._macBits !== 0 ? this._macBits / 8 : (this._macHash?.getHashSize() ?? 0);
  }
  compute(e, t) {
    if (this._macHash == null) throw new Error("HMAC has been disposed.");
    let r = this._macHash.getInputSize();
    let a = e.length > r ? this._macHash.hash(e) : ByteArray.fromBytesCopy(e.toUint8Array());
    for (; a.length < r;) a.writeByte(0);
    let s = a.toUint8Array();
    let o = new ByteArray();
    let d = new ByteArray();
    for (let l of s) {
      o.writeByte(l ^ 54);
      d.writeByte(l ^ 92);
    }
    o.position = s.length;
    o.writeBytes(t);
    let c = this._macHash.hash(o);
    d.position = s.length;
    d.writeBytes(c);
    let f = this._macHash.hash(d);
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
