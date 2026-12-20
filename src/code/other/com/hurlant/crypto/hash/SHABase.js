var SHABase = class {
  static {
    __name(this, "SHABase");
  }
  pad_size = 40;
  getInputSize() {
    return 64;
  }
  getHashSize() {
    return 0;
  }
  getPadSize() {
    return this.pad_size;
  }
  hash(e) {
    let t = Array.from(e.toUint8Array());
    let r = t.length * 8;
    for (; t.length % 4 !== 0;) t.push(0);
    let a = [];
    for (let i = 0; i < t.length; i += 4)
      a.push((((t[i] ?? 0) << 24) | ((t[i + 1] ?? 0) << 16) | ((t[i + 2] ?? 0) << 8) | (t[i + 3] ?? 0)) >>> 0);
    let s = this.core(a, r >>> 0);
    let byteArray = new ByteArray();
    let d = this.getHashSize() / 4;
    for (let i = 0; i < d; i++) byteArray.writeUnsignedInt(s[i] ?? 0);
    byteArray.position = 0;
    return byteArray;
  }
  core(e, t) {
    return [];
  }
  toString() {
    return "sha";
  }
};
