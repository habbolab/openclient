var CBCMode = class extends IVMode {
  static {
    __name(this, "CBCMode");
  }
  constructor(e, t = null) {
    super(e, t);
  }
  encrypt(e) {
    this.padding?.pad(e);
    let t = byteArrayToNumbers(e);
    let r = byteArrayToNumbers(this.getIV4e());
    for (let i = 0; i < t.length; i += this.blockSize) {
      xorBlockInPlace(t, i, r, this.blockSize);
      let s = toByteArray(t.slice(i, i + this.blockSize));
      this.key?.encrypt(s);
      let o = byteArrayToNumbers(s);
      t.splice(i, o.length, ...o);
      r.splice(0, r.length, ...o);
    }
    replaceBytes(e, t);
    e.position = 0;
  }
  decrypt(e) {
    let t = byteArrayToNumbers(e);
    let r = byteArrayToNumbers(this.getIV4d());
    for (let i = 0; i < t.length; i += this.blockSize) {
      let s = sliceByteArray(e, i, this.blockSize);
      let o = toByteArray(t.slice(i, i + this.blockSize));
      this.key?.decrypt(o);
      let d = byteArrayToNumbers(o);
      xorBlockInPlace(d, 0, r, this.blockSize);
      t.splice(i, d.length, ...d);
      r.splice(0, r.length, ...byteArrayToNumbers(s));
    }
    replaceBytes(e, t);
    this.padding?.unpad(e);
    e.position = 0;
  }
  toString() {
    return `${this.key?.toString() ?? ""}-cbc`;
  }
};
