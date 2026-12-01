var FixedSizeStack = class {
  static {
    __name(this, "FixedSizeStack");
  }
  _data = [];
  _maxSize = 0;
  _index = 0;
  constructor(e) {
    this._maxSize = e;
  }
  reset() {
    this._data = [];
    this._index = 0;
  }
  addValue(e) {
    if (this._data.length < this._maxSize) {
      this._data.push(e);
    } else {
      this._data[this._index] = e;
    }
    this._index = (this._index + 1) % this._maxSize;
  }
  getMax() {
    let e = Number.MIN_SAFE_INTEGER;
    for (let t = 0; t < this._maxSize; t++)
      if ((this._data[t] ?? Number.MIN_SAFE_INTEGER) > e) {
        e = this._data[t] ?? e;
      }
    return e;
  }
  getMin() {
    let e = Number.MAX_SAFE_INTEGER;
    for (let t = 0; t < this._maxSize; t++)
      if ((this._data[t] ?? Number.MAX_SAFE_INTEGER) < e) {
        e = this._data[t] ?? e;
      }
    return e;
  }
};
