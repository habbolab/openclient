var SSLPad = class {
  static {
    __name(this, "SSLPad");
  }
  _padBlockSize;
  constructor(e = 0) {
    this._padBlockSize = e >>> 0;
  }
  pad(e) {
    let t = this._padBlockSize - ((e.length + 1) % this._padBlockSize);
    for (let r = 0; r <= t; r++) e.writeByte(t);
  }
  unpad(e) {
    let t = e.length % this._padBlockSize;
    if (t !== 0)
      throw new TLSError("SSLPad::unpad: ByteArray.length isn't a multiple of the blockSize", TLSError.bad_record_mac);
    let r = byteArrayToNumbers(e);
    t = r[r.length - 1] ?? 0;
    for (let a = t; a > 0; a--) r.pop();
    r.pop();
    replaceBytes(e, r);
  }
  setBlockSize(e) {
    this._padBlockSize = e >>> 0;
  }
};
