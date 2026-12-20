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
  constructor(key, padding = null) {
    this.key = key;
    this.blockSize = key.getBlockSize();
    if (padding == null) {
      padding = new PKCS5(this.blockSize);
    } else {
      padding.setBlockSize(this.blockSize);
    }
    this.padding = padding;
    this.prng = new Random();
    this.iv = null;
    this.lastIV = new ByteArray();
  }
  get IV() {
    return copyByteArray(this.lastIV);
  }
  set IV(value) {
    this.iv = copyByteArray(value);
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
    let byteArray = new ByteArray();
    if (this.iv != null) {
      byteArray.writeBytes(this.iv);
    } else {
      this.prng?.nextBytes(byteArray, this.blockSize);
    }
    byteArray.position = 0;
    this.lastIV.clear();
    this.lastIV.writeBytes(byteArray);
    this.lastIV.position = 0;
    return byteArray;
  }
  getIV4d() {
    if (this.iv != null) return copyByteArray(this.iv);
    throw new Error("an IV must be set before calling decrypt()");
  }
};
