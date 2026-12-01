var ClaimProductMessageComposer = class {
  static {
    __name(this, "ClaimProductMessageComposer");
  }
  _array;
  constructor(e, t = -1) {
    t |= 0;
    this._array = [];
    this._array.push(e);
    if (t !== -1) {
      this._array.push(t);
    }
  }
  getMessageArray() {
    return this._array ?? [];
  }
  dispose() {
    this._array = null;
  }
  get disposed() {
    return false;
  }
};
