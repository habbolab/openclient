var ARC4 = class {
  static {
    __name(this, "ARC4");
  }
  _i_ = 0;
  _j_ = 0;
  _stateBox = new Array(256).fill(0);
  _poolSize = 256;
  constructor(key = null) {
    if (key != null) this.init(key);
    else for (let i = 0; i < this._poolSize; i++) this._stateBox[i] = i;
  }
  getPoolSize() {
    return this._poolSize;
  }
  init(key) {
    let keyBytes = key.toUint8Array();
    for (let i = 0; i < this._poolSize; i++) this._stateBox[i] = i;
    let swapIndex = 0;
    for (let i = 0; i < this._poolSize; i++) {
      swapIndex = (swapIndex + (this._stateBox[i] ?? 0) + (keyBytes[i % keyBytes.length] ?? 0)) & 255;
      this.swap(i, swapIndex);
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
  encrypt(bytes) {
    let data = Array.from(bytes.toUint8Array(), (byte) => byte & 255);
    for (let i = 0; i < data.length; i++) data[i] = (data[i] ?? 0) ^ this.next();
    bytes.clear();
    bytes.writeBytes(ByteArray.fromBytesCopy(Uint8Array.from(data)));
    bytes.position = 0;
  }
  decrypt(bytes) {
    this.encrypt(bytes);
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
  swap(indexA, indexB) {
    let temp = this._stateBox[indexA] ?? 0;
    this._stateBox[indexA] = this._stateBox[indexB] ?? 0;
    this._stateBox[indexB] = temp;
  }
};
