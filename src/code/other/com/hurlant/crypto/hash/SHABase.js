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
    for (let c = 0; c < t.length; c += 4)
      a.push((((t[c] ?? 0) << 24) | ((t[c + 1] ?? 0) << 16) | ((t[c + 2] ?? 0) << 8) | (t[c + 3] ?? 0)) >>> 0);
    let s = this.core(a, r >>> 0);
    let o = new ByteArray();
    let d = this.getHashSize() / 4;
    for (let c = 0; c < d; c++) o.writeUnsignedInt(s[c] ?? 0);
    o.position = 0;
    return o;
  }
  core(e, t) {
    return [];
  }
  toString() {
    return "sha";
  }
};
