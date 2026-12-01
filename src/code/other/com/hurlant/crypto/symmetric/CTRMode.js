var CTRMode = class extends IVMode {
  static {
    __name(this, "CTRMode");
  }
  constructor(e, t = null) {
    super(e, t);
  }
  encrypt(e) {
    this.padding?.pad(e);
    this.core(e, byteArrayToNumbers(this.getIV4e()));
  }
  decrypt(e) {
    this.core(e, byteArrayToNumbers(this.getIV4d()));
    this.padding?.unpad(e);
  }
  toString() {
    return `${this.key?.toString() ?? ""}-ctr`;
  }
  core(e, t) {
    let r = byteArrayToNumbers(e);
    let a = t.slice();
    for (let s = 0; s < r.length; s += this.blockSize) {
      let o = toByteArray(a);
      this.key?.encrypt(o);
      let d = byteArrayToNumbers(o);
      for (let c = 0; c < this.blockSize && s + c < r.length; c++) r[s + c] = (r[s + c] ?? 0) ^ (d[c] ?? 0);
      incrementCounterBlock(a);
    }
    replaceBytes(e, r);
    e.position = 0;
  }
};
