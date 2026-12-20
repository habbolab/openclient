var SimpleIVMode = class {
  static {
    __name(this, "SimpleIVMode");
  }
  mode;
  cipher;
  constructor(e) {
    this.mode = e;
    this.cipher = e;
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
  encrypt(e) {
    this.cipher?.encrypt(e);
    let byteArray = new ByteArray();
    byteArray.writeBytes(this.mode?.IV ?? new ByteArray());
    byteArray.writeBytes(e);
    e.clear();
    e.writeBytes(byteArray);
    e.position = 0;
  }
  decrypt(e) {
    let byteArray = new ByteArray();
    byteArray.writeBytes(e, 0, this.getBlockSize());
    byteArray.position = 0;
    if (this.mode != null) {
      this.mode.IV = byteArray;
    }
    let byteArray2 = new ByteArray();
    byteArray2.writeBytes(e, this.getBlockSize());
    byteArray2.position = 0;
    this.cipher?.decrypt(byteArray2);
    e.clear();
    e.writeBytes(byteArray2);
    e.position = 0;
  }
  toString() {
    return `simple-${this.cipher?.toString() ?? ""}`;
  }
};
