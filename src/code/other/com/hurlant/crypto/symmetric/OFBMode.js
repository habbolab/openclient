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
    let a = r.length;
    let s = t.slice();
    for (let o = 0; o < r.length; o += this.blockSize) {
      let d = toByteArray(s);
      this.key?.encrypt(d);
      let c = byteArrayToNumbers(d);
      let f = o + this.blockSize < a ? this.blockSize : a - o;
      for (let l = 0; l < f; l++) r[o + l] = (r[o + l] ?? 0) ^ (c[l] ?? 0);
      s.splice(0, s.length, ...c);
    }
    replaceBytes(e, r);
    e.position = 0;
  }
};
