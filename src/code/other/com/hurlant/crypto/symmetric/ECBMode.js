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
  encrypt(data) {
    this._padding?.pad(data);
    data.position = 0;
    let blockSize = this._key?.getBlockSize() ?? 0;
    let byteArray = new ByteArray();
    for (let i = 0; i < data.length; i += blockSize) {
      let block = sliceByteArray(data, i, blockSize);
      this._key?.encrypt(block);
      byteArray.writeBytes(block);
    }
    data.clear();
    data.writeBytes(byteArray);
    data.position = 0;
  }
  decrypt(data) {
    data.position = 0;
    let blockSize = this._key?.getBlockSize() ?? 0;
    if (blockSize <= 0 || data.length % blockSize !== 0)
      throw new Error(`ECB mode cipher length must be a multiple of blocksize ${blockSize}`);
    let byteArray = new ByteArray();
    for (let i = 0; i < data.length; i += blockSize) {
      let block = sliceByteArray(data, i, blockSize);
      this._key?.decrypt(block);
      byteArray.writeBytes(block);
    }
    this._padding?.unpad(byteArray);
    data.clear();
    data.writeBytes(byteArray);
    data.position = 0;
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
