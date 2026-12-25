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
    let paddingLength = bytes.length % this._padBlockSize;
    if (paddingLength !== 0) throw new Error("PKCS#5::unpad: ByteArray.length isn't a multiple of the blockSize");
    let data = byteArrayToNumbers(bytes);
    paddingLength = data[data.length - 1] ?? 0;
    for (let i = paddingLength; i > 0; i--) {
      let found = data.pop() ?? 0;
      if (paddingLength !== found)
        throw new Error(`PKCS#5:unpad: Invalid padding value. expected [${paddingLength}], found [${found}]`);
    }
    replaceBytes(bytes, data);
  }
  setBlockSize(blockSize) {
    this._padBlockSize = blockSize >>> 0;
  }
};
