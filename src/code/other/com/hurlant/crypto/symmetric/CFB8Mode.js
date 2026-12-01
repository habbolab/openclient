var CFB8Mode = class extends IVMode {
  static {
    __name(this, "CFB8Mode");
  }
  constructor(e, t = null) {
    super(e, null);
  }
  encrypt(e) {
    let t = byteArrayToNumbers(e);
    let r = byteArrayToNumbers(this.getIV4e());
    for (let a = 0; a < t.length; a++) {
      let s = r.slice();
      let o = toByteArray(r);
      this.key?.encrypt(o);
      t[a] = (t[a] ?? 0) ^ (byteArrayToNumbers(o)[0] ?? 0);
      for (let d = 0; d < this.blockSize - 1; d++) r[d] = s[d + 1] ?? 0;
      r[this.blockSize - 1] = t[a] ?? 0;
    }
    replaceBytes(e, t);
    e.position = 0;
  }
  decrypt(e) {
    let t = byteArrayToNumbers(e);
    let r = byteArrayToNumbers(this.getIV4d());
    for (let a = 0; a < t.length; a++) {
      let s = t[a] ?? 0;
      let o = r.slice();
      let d = toByteArray(r);
      this.key?.encrypt(d);
      t[a] = s ^ (byteArrayToNumbers(d)[0] ?? 0);
      for (let c = 0; c < this.blockSize - 1; c++) r[c] = o[c + 1] ?? 0;
      r[this.blockSize - 1] = s;
    }
    replaceBytes(e, t);
    e.position = 0;
  }
  toString() {
    return `${this.key?.toString() ?? ""}-cfb8`;
  }
};
