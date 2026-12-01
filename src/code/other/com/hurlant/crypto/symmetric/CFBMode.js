var CFBMode = class extends IVMode {
  static {
    __name(this, "CFBMode");
  }
  constructor(e, t = null) {
    super(e, null);
  }
  encrypt(e) {
    let t = byteArrayToNumbers(e);
    let r = t.length;
    let a = byteArrayToNumbers(this.getIV4e());
    for (let s = 0; s < t.length; s += this.blockSize) {
      let o = toByteArray(a);
      this.key?.encrypt(o);
      let d = byteArrayToNumbers(o);
      let c = s + this.blockSize < r ? this.blockSize : r - s;
      for (let f = 0; f < c; f++) t[s + f] = (t[s + f] ?? 0) ^ (d[f] ?? 0);
      a.splice(0, a.length, ...t.slice(s, s + c));
    }
    replaceBytes(e, t);
    e.position = 0;
  }
  decrypt(e) {
    let t = byteArrayToNumbers(e);
    let r = t.length;
    let a = byteArrayToNumbers(this.getIV4d());
    for (let s = 0; s < t.length; s += this.blockSize) {
      let o = toByteArray(a);
      this.key?.encrypt(o);
      let d = byteArrayToNumbers(o);
      let c = s + this.blockSize < r ? this.blockSize : r - s;
      let f = t.slice(s, s + c);
      for (let l = 0; l < c; l++) t[s + l] = (t[s + l] ?? 0) ^ (d[l] ?? 0);
      a.splice(0, a.length, ...f);
    }
    replaceBytes(e, t);
    e.position = 0;
  }
  toString() {
    return `${this.key?.toString() ?? ""}-cfb`;
  }
};
