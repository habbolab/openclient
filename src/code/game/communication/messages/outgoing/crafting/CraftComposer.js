var CraftComposer = class {
  static {
    __name(this, "CraftComposer");
  }
  _array = [];
  constructor(e, t) {
    this._array.push(e);
    this._array.push(t);
  }
  get disposed() {
    return false;
  }
  getMessageArray() {
    return this._array;
  }
  dispose() {
    this._array = [];
  }
};
