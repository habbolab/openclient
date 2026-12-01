var PKCS5 = class {
  static {
    __name(this, "PKCS5");
  }
  _padBlockSize;
  constructor(e = 0) {
    this._padBlockSize = e >>> 0;
  }
  pad(e) {
    let t = this._padBlockSize - (e.length % this._padBlockSize);
    for (let r = 0; r < t; r++) e.writeByte(t);
  }
  unpad(e) {
    let t = e.length % this._padBlockSize;
    if (t !== 0) throw new Error("PKCS#5::unpad: ByteArray.length isn't a multiple of the blockSize");
    let r = byteArrayToNumbers(e);
    t = r[r.length - 1] ?? 0;
    for (let a = t; a > 0; a--) {
      let s = r.pop() ?? 0;
      if (t !== s) throw new Error(`PKCS#5:unpad: Invalid padding value. expected [${t}], found [${s}]`);
    }
    replaceBytes(e, r);
  }
  setBlockSize(e) {
    this._padBlockSize = e >>> 0;
  }
};
