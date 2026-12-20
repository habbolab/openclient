var CoreSet = class {
  static {
    __name(this, "Set");
  }
  _setValues = new globalThis.Set();
  get length() {
    return this._setValues.size;
  }
  get disposed() {
    return this._setValues == null;
  }
  dispose() {
    this._setValues.clear();
    this._setValues = null;
  }
  reset() {
    this._setValues.clear();
  }
  isEmpty() {
    return this._setValues.size === 0;
  }
  add(value) {
    return this._setValues.has(value) ? false : (this._setValues.add(value), true);
  }
  remove(value) {
    return this._setValues.delete(value);
  }
  contains(value) {
    return this._setValues.has(value);
  }
  toArray() {
    return [...this._setValues];
  }
};
