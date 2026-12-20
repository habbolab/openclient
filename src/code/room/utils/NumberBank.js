var NumberBank = class {
  static {
    __name(this, "NumberBank");
  }
  _size = 0;
  _reservedNumbers = [];
  _freeNumbers = [];
  constructor(size) {
    if (size < 0) {
      size = 0;
    }
    this._size = size;
    for (let i = 0; i < size; i++) this._freeNumbers.push(i);
  }
  dispose() {
    this._reservedNumbers = null;
    this._freeNumbers = null;
    this._size = 0;
  }
  reserveNumber() {
    if ((this._freeNumbers?.length ?? 0) > 0) {
      let number = this._freeNumbers.pop();
      this._reservedNumbers.push(number);
      return number;
    }
    return -1;
  }
  freeNumber(number) {
    let index = this._reservedNumbers?.indexOf(number) ?? -1;
    if (index >= 0) {
      this._reservedNumbers.splice(index, 1);
      this._freeNumbers.push(number);
    }
  }
};
