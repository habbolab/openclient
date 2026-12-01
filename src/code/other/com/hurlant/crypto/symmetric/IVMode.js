var IVMode = class {
  static {
    __name(this, "IVMode");
  }
  key;
  padding;
  prng;
  iv;
  lastIV;
  blockSize;
  constructor(e, t = null) {
    this.key = e;
    this.blockSize = e.getBlockSize();
    if (t == null) {
      t = new PKCS5(this.blockSize);
    } else {
      t.setBlockSize(this.blockSize);
    }
    this.padding = t;
    this.prng = new Random();
    this.iv = null;
    this.lastIV = new ByteArray();
  }
  get IV() {
    return copyByteArray(this.lastIV);
  }
  set IV(e) {
    this.iv = copyByteArray(e);
    this.lastIV.clear();
    this.lastIV.writeBytes(this.iv);
    this.lastIV.position = 0;
  }
  getBlockSize() {
    return this.key?.getBlockSize() ?? this.blockSize;
  }
  dispose() {
    if (this.iv != null) {
      replaceBytes(
        this.iv,
        Array.from({ length: this.iv.length }, () => this.prng?.nextByte() ?? 0),
      );
      this.iv.clear();
      this.iv = null;
    }
    replaceBytes(
      this.lastIV,
      Array.from({ length: this.lastIV.length }, () => this.prng?.nextByte() ?? 0),
    );
    this.lastIV.clear();
    this.key?.dispose();
    this.key = null;
    this.padding = null;
    this.prng?.dispose();
    this.prng = null;
    Memory.gc();
  }
  getIV4e() {
    let e = new ByteArray();
    if (this.iv != null) {
      e.writeBytes(this.iv);
    } else {
      this.prng?.nextBytes(e, this.blockSize);
    }
    e.position = 0;
    this.lastIV.clear();
    this.lastIV.writeBytes(e);
    this.lastIV.position = 0;
    return e;
  }
  getIV4d() {
    if (this.iv != null) return copyByteArray(this.iv);
    throw new Error("an IV must be set before calling decrypt()");
  }
};
