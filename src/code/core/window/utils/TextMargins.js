var TextMargins = class TextMargins {
  static {
    __name(this, "TextMargins");
  }
  _left;
  _right;
  _top;
  _bottom;
  _callback;
  _disposed = false;
  constructor(left, top, right, bottom, callback) {
    this._left = left;
    this._top = top;
    this._right = right;
    this._bottom = bottom;
    this._callback = callback ?? this.nullCallback;
  }
  get left() {
    return this._left;
  }
  set left(left) {
    this._left = left;
    this._callback(this);
  }
  get right() {
    return this._right;
  }
  set right(right) {
    this._right = right;
    this._callback(this);
  }
  get top() {
    return this._top;
  }
  set top(top) {
    this._top = top;
    this._callback(this);
  }
  get bottom() {
    return this._bottom;
  }
  set bottom(bottom) {
    this._bottom = bottom;
    this._callback(this);
  }
  get disposed() {
    return this._disposed;
  }
  get isZeroes() {
    return this._left === 0 && this._right === 0 && this._top === 0 && this._bottom === 0;
  }
  assign(left, top, right, bottom, callback) {
    this._left = left;
    this._top = top;
    this._right = right;
    this._bottom = bottom;
    this._callback = callback ?? this.nullCallback;
  }
  clone(callback) {
    return new TextMargins(this._left, this._top, this._right, this._bottom, callback);
  }
  dispose() {
    this._callback = this.nullCallback;
    this._disposed = true;
  }
  nullCallback(margins) {}
};
