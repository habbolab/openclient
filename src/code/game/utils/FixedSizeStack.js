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
  addValue(value) {
    if (this._data.length < this._maxSize) {
      this._data.push(value);
    } else {
      this._data[this._index] = value;
    }
    this._index = (this._index + 1) % this._maxSize;
  }
  getMax() {
    let max = Number.MIN_SAFE_INTEGER;
    for (let i = 0; i < this._maxSize; i++)
      if ((this._data[i] ?? Number.MIN_SAFE_INTEGER) > max) {
        max = this._data[i] ?? max;
      }
    return max;
  }
  getMin() {
    let min = Number.MAX_SAFE_INTEGER;
    for (let i = 0; i < this._maxSize; i++)
      if ((this._data[i] ?? Number.MAX_SAFE_INTEGER) < min) {
        min = this._data[i] ?? min;
      }
    return min;
  }
};
