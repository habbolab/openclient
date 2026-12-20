var PKCS5 = class {
  static {
    __name(this, "PKCS5");
  }
  _padBlockSize;
  constructor(blockSize = 0) {
    this._padBlockSize = blockSize >>> 0;
  }
  pad(bytes) {
    let padLength = this._padBlockSize - (bytes.length % this._padBlockSize);
    for (let i = 0; i < padLength; i++) bytes.writeByte(padLength);
  }
  unpad(bytes) {
    let t = bytes.length % this._padBlockSize;
    if (t !== 0) throw new Error("PKCS#5::unpad: ByteArray.length isn't a multiple of the blockSize");
    let data = byteArrayToNumbers(bytes);
    t = data[data.length - 1] ?? 0;
    for (let i = t; i > 0; i--) {
      let found = data.pop() ?? 0;
      if (t !== found) throw new Error(`PKCS#5:unpad: Invalid padding value. expected [${t}], found [${found}]`);
    }
    replaceBytes(bytes, data);
  }
  setBlockSize(blockSize) {
    this._padBlockSize = blockSize >>> 0;
  }
};
