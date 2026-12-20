var FixedSizeStack = class {
  static {
    __name(this, "FixedSizeStack");
  }
  _data = [];
  _maxSize = 0;
  _index = 0;
  constructor(maxSize) {
    this._maxSize = maxSize;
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
    for (let i = 0; i < this._maxSize; i++)
      if ((this._data[i] ?? Number.MIN_SAFE_INTEGER) > e) {
        e = this._data[i] ?? e;
      }
    return e;
  }
  getMin() {
    let e = Number.MAX_SAFE_INTEGER;
    for (let i = 0; i < this._maxSize; i++)
      if ((this._data[i] ?? Number.MAX_SAFE_INTEGER) < e) {
        e = this._data[i] ?? e;
      }
    return e;
  }
};
