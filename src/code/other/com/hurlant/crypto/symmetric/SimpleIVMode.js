var SimpleIVMode = class {
  static {
    __name(this, "SimpleIVMode");
  }
  mode;
  cipher;
  constructor(mode) {
    this.mode = mode;
    this.cipher = mode;
  }
  getBlockSize() {
    return this.mode?.getBlockSize() ?? 0;
  }
  dispose() {
    this.mode?.dispose();
    this.mode = null;
    this.cipher = null;
    Memory.gc();
  }
  encrypt(bytes) {
    this.cipher?.encrypt(bytes);
    let byteArray = new ByteArray();
    byteArray.writeBytes(this.mode?.IV ?? new ByteArray());
    byteArray.writeBytes(bytes);
    bytes.clear();
    bytes.writeBytes(byteArray);
    bytes.position = 0;
  }
  decrypt(bytes) {
    let byteArray = new ByteArray();
    byteArray.writeBytes(bytes, 0, this.getBlockSize());
    byteArray.position = 0;
    if (this.mode != null) {
      this.mode.IV = byteArray;
    }
    let byteArray2 = new ByteArray();
    byteArray2.writeBytes(bytes, this.getBlockSize());
    byteArray2.position = 0;
    this.cipher?.decrypt(byteArray2);
    bytes.clear();
    bytes.writeBytes(byteArray2);
    bytes.position = 0;
  }
  toString() {
    return `simple-${this.cipher?.toString() ?? ""}`;
  }
};
