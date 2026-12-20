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
    else for (let i = 0; i < this._poolSize; i++) this._stateBox[i] = i;
  }
  getPoolSize() {
    return this._poolSize;
  }
  init(e) {
    let t = e.toUint8Array();
    for (let i = 0; i < this._poolSize; i++) this._stateBox[i] = i;
    let r = 0;
    for (let i = 0; i < this._poolSize; i++) {
      r = (r + (this._stateBox[i] ?? 0) + (t[i % t.length] ?? 0)) & 255;
      this.swap(i, r);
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
    for (let i = 0; i < t.length; i++) t[i] = (t[i] ?? 0) ^ this.next();
    e.clear();
    e.writeBytes(ByteArray.fromBytesCopy(Uint8Array.from(t)));
    e.position = 0;
  }
  decrypt(e) {
    this.encrypt(e);
  }
  dispose() {
    for (let i = 0; i < this._stateBox.length; i++) this._stateBox[i] = Math.floor(Math.random() * 256);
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
