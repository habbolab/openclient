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
  add(e) {
    return this._setValues.has(e) ? false : (this._setValues.add(e), true);
  }
  remove(e) {
    return this._setValues.delete(e);
  }
  contains(e) {
    return this._setValues.has(e);
  }
  toArray() {
    return [...this._setValues];
  }
};
