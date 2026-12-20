var ECBMode = class {
  static {
    __name(this, "ECBMode");
  }
  _key;
  _padding;
  constructor(key, padding = null) {
    this._key = key;
    if (padding == null) {
      padding = new PKCS5(key.getBlockSize());
    } else {
      padding.setBlockSize(key.getBlockSize());
    }
    this._padding = padding;
  }
  getBlockSize() {
    return this._key?.getBlockSize() ?? 0;
  }
  encrypt(e) {
    this._padding?.pad(e);
    e.position = 0;
    let blockSize = this._key?.getBlockSize() ?? 0;
    let byteArray = new ByteArray();
    for (let i = 0; i < e.length; i += blockSize) {
      let s = sliceByteArray(e, i, blockSize);
      this._key?.encrypt(s);
      byteArray.writeBytes(s);
    }
    e.clear();
    e.writeBytes(byteArray);
    e.position = 0;
  }
  decrypt(e) {
    e.position = 0;
    let blockSize = this._key?.getBlockSize() ?? 0;
    if (blockSize <= 0 || e.length % blockSize !== 0)
      throw new Error(`ECB mode cipher length must be a multiple of blocksize ${blockSize}`);
    let byteArray = new ByteArray();
    for (let i = 0; i < e.length; i += blockSize) {
      let s = sliceByteArray(e, i, blockSize);
      this._key?.decrypt(s);
      byteArray.writeBytes(s);
    }
    this._padding?.unpad(byteArray);
    e.clear();
    e.writeBytes(byteArray);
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
