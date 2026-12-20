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
    let payload = new ByteArray();
    payload.writeBytes(bytes, this.getBlockSize());
    payload.position = 0;
    this.cipher?.decrypt(payload);
    bytes.clear();
    bytes.writeBytes(payload);
    bytes.position = 0;
  }
  toString() {
    return `simple-${this.cipher?.toString() ?? ""}`;
  }
};
