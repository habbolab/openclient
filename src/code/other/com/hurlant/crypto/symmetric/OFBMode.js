var OFBMode = class extends IVMode {
  static {
    __name(this, "OFBMode");
  }
  constructor(e, t = null) {
    super(e, null);
  }
  encrypt(e) {
    this.core(e, byteArrayToNumbers(this.getIV4e()));
  }
  decrypt(e) {
    this.core(e, byteArrayToNumbers(this.getIV4d()));
  }
  toString() {
    return `${this.key?.toString() ?? ""}-ofb`;
  }
  core(e, t) {
    let r = byteArrayToNumbers(e);
    let length = r.length;
    let s = t.slice();
    for (let i = 0; i < r.length; i += this.blockSize) {
      let d = toByteArray(s);
      this.key?.encrypt(d);
      let c = byteArrayToNumbers(d);
      let f = i + this.blockSize < length ? this.blockSize : length - i;
      for (let j = 0; j < f; j++) r[i + j] = (r[i + j] ?? 0) ^ (c[j] ?? 0);
      s.splice(0, s.length, ...c);
    }
    replaceBytes(e, r);
    e.position = 0;
  }
};
