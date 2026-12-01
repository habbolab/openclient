var HasClaimedProductMessageComposer = class {
  static {
    __name(this, "HasClaimedProductMessageComposer");
  }
  _array;
  constructor(e) {
    this._array = [];
    this._array.push(e);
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
