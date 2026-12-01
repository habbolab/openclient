var ECBMode = class {
  static {
    __name(this, "ECBMode");
  }
  _key;
  _padding;
  constructor(e, t = null) {
    this._key = e;
    if (t == null) {
      t = new PKCS5(e.getBlockSize());
    } else {
      t.setBlockSize(e.getBlockSize());
    }
    this._padding = t;
  }
  getBlockSize() {
    return this._key?.getBlockSize() ?? 0;
  }
  encrypt(e) {
    this._padding?.pad(e);
    e.position = 0;
    let t = this._key?.getBlockSize() ?? 0;
    let r = new ByteArray();
    for (let a = 0; a < e.length; a += t) {
      let s = sliceByteArray(e, a, t);
      this._key?.encrypt(s);
      r.writeBytes(s);
    }
    e.clear();
    e.writeBytes(r);
    e.position = 0;
  }
  decrypt(e) {
    e.position = 0;
    let t = this._key?.getBlockSize() ?? 0;
    if (t <= 0 || e.length % t !== 0) throw new Error(`ECB mode cipher length must be a multiple of blocksize ${t}`);
    let r = new ByteArray();
    for (let a = 0; a < e.length; a += t) {
      let s = sliceByteArray(e, a, t);
      this._key?.decrypt(s);
      r.writeBytes(s);
    }
    this._padding?.unpad(r);
    e.clear();
    e.writeBytes(r);
    e.position = 0;
  }
  dispose() {
    this._key?.dispose();
    this._key = null;
    this._padding = null;
    Memory.gc();
  }
  toString() {
    return `${this._key?.toString() ?? ""}-ecb`;
  }
};
