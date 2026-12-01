var TLSPad = class {
  static {
    __name(this, "TLSPad");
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
      throw new TLSError("TLSPad::unpad: ByteArray.length isn't a multiple of the blockSize", TLSError.bad_record_mac);
    let r = byteArrayToNumbers(e);
    t = r[r.length - 1] ?? 0;
    for (let a = t; a > 0; a--) {
      let s = r.pop() ?? 0;
      if (t !== s)
        throw new TLSError(
          `TLSPad:unpad: Invalid padding value. expected [${t}], found [${s}]`,
          TLSError.bad_record_mac,
        );
    }
    r.pop();
    replaceBytes(e, r);
  }
  setBlockSize(e) {
    this._padBlockSize = e >>> 0;
  }
};
