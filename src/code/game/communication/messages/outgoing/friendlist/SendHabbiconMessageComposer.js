var SendHabbiconMessageComposer = class {
  static {
    __name(this, "SendHabbiconMessageComposer");
  }
  _array = [];
  constructor(e, t, r) {
    this._array.push(e);
    this._array.push(t);
    this._array.push(r);
  }
  getMessageArray() {
    return this._array;
  }
  dispose() {
    this._array = null;
  }
  get disposed() {
    return false;
  }
};
