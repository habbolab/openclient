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
    for (let i = 0; i < t.length; i++) {
      let s = r.slice();
      let o = toByteArray(r);
      this.key?.encrypt(o);
      t[i] = (t[i] ?? 0) ^ (byteArrayToNumbers(o)[0] ?? 0);
      for (let j = 0; j < this.blockSize - 1; j++) r[j] = s[j + 1] ?? 0;
      r[this.blockSize - 1] = t[i] ?? 0;
    }
    replaceBytes(e, t);
    e.position = 0;
  }
  decrypt(e) {
    let t = byteArrayToNumbers(e);
    let r = byteArrayToNumbers(this.getIV4d());
    for (let i = 0; i < t.length; i++) {
      let s = t[i] ?? 0;
      let o = r.slice();
      let d = toByteArray(r);
      this.key?.encrypt(d);
      t[i] = s ^ (byteArrayToNumbers(d)[0] ?? 0);
      for (let j = 0; j < this.blockSize - 1; j++) r[j] = o[j + 1] ?? 0;
      r[this.blockSize - 1] = s;
    }
    replaceBytes(e, t);
    e.position = 0;
  }
  toString() {
    return `${this.key?.toString() ?? ""}-cfb8`;
  }
};
