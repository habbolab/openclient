var NumberBank = class {
  static {
    __name(this, "NumberBank");
  }
  _size = 0;
  _reservedNumbers = [];
  _freeNumbers = [];
  constructor(e) {
    if (e < 0) {
      e = 0;
    }
    this._size = e;
    for (let t = 0; t < e; t++) this._freeNumbers.push(t);
  }
  dispose() {
    this._reservedNumbers = null;
    this._freeNumbers = null;
    this._size = 0;
  }
  reserveNumber() {
    if ((this._freeNumbers?.length ?? 0) > 0) {
      let e = this._freeNumbers.pop();
      this._reservedNumbers.push(e);
      return e;
    }
    return -1;
  }
  freeNumber(e) {
    let t = this._reservedNumbers?.indexOf(e) ?? -1;
    if (t >= 0) {
      this._reservedNumbers.splice(t, 1);
      this._freeNumbers.push(e);
    }
  }
};
