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
    let t = new ByteArray();
    t.writeBytes(this.mode?.IV ?? new ByteArray());
    t.writeBytes(e);
    e.clear();
    e.writeBytes(t);
    e.position = 0;
  }
  decrypt(e) {
    let t = new ByteArray();
    t.writeBytes(e, 0, this.getBlockSize());
    t.position = 0;
    if (this.mode != null) {
      this.mode.IV = t;
    }
    let r = new ByteArray();
    r.writeBytes(e, this.getBlockSize());
    r.position = 0;
    this.cipher?.decrypt(r);
    e.clear();
    e.writeBytes(r);
    e.position = 0;
  }
  toString() {
    return `simple-${this.cipher?.toString() ?? ""}`;
  }
};
