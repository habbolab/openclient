var ARC4 = class {
  static {
    __name(this, "ARC4");
  }
  _i_ = 0;
  _j_ = 0;
  _stateBox = new Array(256).fill(0);
  _poolSize = 256;
  constructor(e = null) {
    if (e != null) this.init(e);
    else for (let t = 0; t < this._poolSize; t++) this._stateBox[t] = t;
  }
  getPoolSize() {
    return this._poolSize;
  }
  init(e) {
    let t = e.toUint8Array();
    for (let a = 0; a < this._poolSize; a++) this._stateBox[a] = a;
    let r = 0;
    for (let a = 0; a < this._poolSize; a++) {
      r = (r + (this._stateBox[a] ?? 0) + (t[a % t.length] ?? 0)) & 255;
      this.swap(a, r);
    }
    this._i_ = 0;
    this._j_ = 0;
  }
  next() {
    this._i_ = (this._i_ + 1) & 255;
    this._j_ = (this._j_ + (this._stateBox[this._i_] ?? 0)) & 255;
    this.swap(this._i_, this._j_);
    return (this._stateBox[(this._stateBox[this._i_] + this._stateBox[this._j_]) & 255] ?? 0) & 255;
  }
  getBlockSize() {
    return 1;
  }
  encrypt(e) {
    let t = Array.from(e.toUint8Array(), (r) => r & 255);
    for (let r = 0; r < t.length; r++) t[r] = (t[r] ?? 0) ^ this.next();
    e.clear();
    e.writeBytes(ByteArray.fromBytesCopy(Uint8Array.from(t)));
    e.position = 0;
  }
  decrypt(e) {
    this.encrypt(e);
  }
  dispose() {
    for (let e = 0; e < this._stateBox.length; e++) this._stateBox[e] = Math.floor(Math.random() * 256);
    this._stateBox.length = 0;
    this._i_ = 0;
    this._j_ = 0;
    Memory.gc();
  }
  toString() {
    return "rc4";
  }
  swap(e, t) {
    let r = this._stateBox[e] ?? 0;
    this._stateBox[e] = this._stateBox[t] ?? 0;
    this._stateBox[t] = r;
  }
};
