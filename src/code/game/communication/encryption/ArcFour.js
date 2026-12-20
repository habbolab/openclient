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
  init(e) {
    let t = e.toUint8Array();
    let length = e.length;
    for (this._i_ = 0; this._i_ < 256; this._i_++) this.sbox[this._i_] = this._i_;
    for (this._j_ = 0, this._i_ = 0; this._i_ < 256; this._i_++) {
      this._j_ = (this._j_ + this.sbox[this._i_] + t[this._i_ % length]) % 256;
      let a = this.sbox[this._i_];
      this.sbox[this._i_] = this.sbox[this._j_];
      this.sbox[this._j_] = a;
    }
    this._i_ = 0;
    this._j_ = 0;
  }
  encipher(e) {
    let t = e.toUint8Array();
    let r = 0;
    for (; r < t.length;) {
      t[r] ^= this.next();
      r += 1;
    }
    e.clear();
    e.writeBytes(ByteArray.fromBytesCopy(t));
  }
  decipher(e) {
    this.encipher(e);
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
    let e = this.sbox[this._i_];
    this.sbox[this._i_] = this.sbox[this._j_];
    this.sbox[this._j_] = e;
    return this.sbox[(e + this.sbox[this._i_]) & 255];
  }
};
