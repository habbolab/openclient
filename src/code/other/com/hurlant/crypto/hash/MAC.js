var MAC = class {
  static {
    __name(this, "MAC");
  }
  _macHash;
  _macBits;
  _innerPad = null;
  _outerPad = null;
  _innerHashInput = new ByteArray();
  _outerHashInput = new ByteArray();
  constructor(macHash, macBits = 0) {
    this._macHash = macHash;
    this._macBits = macBits;
    this.initMacPads();
  }
  setPadSize(size) {}
  getHashSize() {
    return this._macBits !== 0 ? this._macBits / 8 : (this._macHash?.getHashSize() ?? 0);
  }
  compute(key, message) {
    if (this._macHash == null) throw new Error("MAC has been disposed.");
    this.initMacPads();
    this._innerHashInput.length = 0;
    this._outerHashInput.length = 0;
    this._innerHashInput.position = 0;
    this._outerHashInput.position = 0;
    this._innerHashInput.writeBytes(key);
    this._innerHashInput.writeBytes(this._innerPad ?? new ByteArray());
    this._innerHashInput.writeBytes(message);
    let innerHash = this._macHash.hash(this._innerHashInput);
    this._outerHashInput.writeBytes(key);
    this._outerHashInput.writeBytes(this._outerPad ?? new ByteArray());
    this._outerHashInput.writeBytes(innerHash);
    let result = this._macHash.hash(this._outerHashInput);
    if (this._macBits > 0 && this._macBits < 8 * result.length) {
      result.length = this._macBits / 8;
    }
    result.position = 0;
    return result;
  }
  dispose() {
    this._macHash = null;
    this._macBits = 0;
    this._innerPad = null;
    this._outerPad = null;
  }
  toString() {
    return `mac-${this._macBits > 0 ? `${this._macBits}-` : ""}${this._macHash?.toString() ?? ""}`;
  }
  initMacPads() {
    if (this._macHash == null || this._innerPad != null || this._outerPad != null) return;
    let padSize = this._macHash.getPadSize();
    this._innerPad = new ByteArray();
    this._outerPad = new ByteArray();
    for (let i = 0; i < padSize; i++) {
      this._innerPad.writeByte(54);
      this._outerPad.writeByte(92);
    }
  }
};
