var CFBMode = class extends IVMode {
  static {
    __name(this, "CFBMode");
  }
  constructor(e, t = null) {
    super(e, null);
  }
  encrypt(e) {
    let t = byteArrayToNumbers(e);
    let length = t.length;
    let a = byteArrayToNumbers(this.getIV4e());
    for (let i = 0; i < t.length; i += this.blockSize) {
      let o = toByteArray(a);
      this.key?.encrypt(o);
      let d = byteArrayToNumbers(o);
      let c = i + this.blockSize < length ? this.blockSize : length - i;
      for (let j = 0; j < c; j++) t[i + j] = (t[i + j] ?? 0) ^ (d[j] ?? 0);
      a.splice(0, a.length, ...t.slice(i, i + c));
    }
    replaceBytes(e, t);
    e.position = 0;
  }
  decrypt(e) {
    let t = byteArrayToNumbers(e);
    let length = t.length;
    let a = byteArrayToNumbers(this.getIV4d());
    for (let i = 0; i < t.length; i += this.blockSize) {
      let o = toByteArray(a);
      this.key?.encrypt(o);
      let d = byteArrayToNumbers(o);
      let c = i + this.blockSize < length ? this.blockSize : length - i;
      let f = t.slice(i, i + c);
      for (let j = 0; j < c; j++) t[i + j] = (t[i + j] ?? 0) ^ (d[j] ?? 0);
      a.splice(0, a.length, ...f);
    }
    replaceBytes(e, t);
    e.position = 0;
  }
  toString() {
    return `${this.key?.toString() ?? ""}-cfb`;
  }
};
