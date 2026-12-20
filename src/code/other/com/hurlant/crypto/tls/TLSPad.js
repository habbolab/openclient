var TLSPad = class {
  static {
    __name(this, "TLSPad");
  }
  _padBlockSize;
  constructor(blockSize = 0) {
    this._padBlockSize = blockSize >>> 0;
  }
  pad(bytes) {
    let padLength = this._padBlockSize - ((bytes.length + 1) % this._padBlockSize);
    for (let i = 0; i <= padLength; i++) bytes.writeByte(padLength);
  }
  unpad(bytes) {
    let padLength = bytes.length % this._padBlockSize;
    if (padLength !== 0)
      throw new TLSError("TLSPad::unpad: ByteArray.length isn't a multiple of the blockSize", TLSError.bad_record_mac);
    let values = byteArrayToNumbers(bytes);
    padLength = values[values.length - 1] ?? 0;
    for (let i = padLength; i > 0; i--) {
      let popped = values.pop() ?? 0;
      if (padLength !== popped)
        throw new TLSError(
          `TLSPad:unpad: Invalid padding value. expected [${padLength}], found [${popped}]`,
          TLSError.bad_record_mac,
        );
    }
    values.pop();
    replaceBytes(bytes, values);
  }
  setBlockSize(blockSize) {
    this._padBlockSize = blockSize >>> 0;
  }
};
