var ArcFour = class {
  static {
    __name(this, "ArcFour");
  }
  _i_ = 0;
  _j_ = 0;
  sbox = [];
  _markedI = 0;
  _markedJ = 0;
  _markedSbox = [];
  init(key) {
    let keyBytes = key.toUint8Array();
    let length = key.length;
    for (this._i_ = 0; this._i_ < 256; this._i_++) this.sbox[this._i_] = this._i_;
    for (this._j_ = 0, this._i_ = 0; this._i_ < 256; this._i_++) {
      this._j_ = (this._j_ + this.sbox[this._i_] + keyBytes[this._i_ % length]) % 256;
      let swapped = this.sbox[this._i_];
      this.sbox[this._i_] = this.sbox[this._j_];
      this.sbox[this._j_] = swapped;
    }
    this._i_ = 0;
    this._j_ = 0;
  }
  encipher(bytes) {
    let data = bytes.toUint8Array();
    let index = 0;
    for (; index < data.length;) {
      data[index] ^= this.next();
      index += 1;
    }
    bytes.clear();
    bytes.writeBytes(ByteArray.fromBytesCopy(data));
  }
  decipher(bytes) {
    this.encipher(bytes);
  }
  mark() {
    this._markedI = this._i_;
    this._markedJ = this._j_;
    this._markedSbox = this.sbox.slice();
  }
  reset() {
    this._i_ = this._markedI;
    this._j_ = this._markedJ;
    this.sbox = this._markedSbox.slice();
  }
  next() {
    this._i_ = (this._i_ + 1) & 255;
    this._j_ = (this._j_ + this.sbox[this._i_]) & 255;
    let swapped = this.sbox[this._i_];
    this.sbox[this._i_] = this.sbox[this._j_];
    this.sbox[this._j_] = swapped;
    return this.sbox[(swapped + this.sbox[this._i_]) & 255];
  }
};
