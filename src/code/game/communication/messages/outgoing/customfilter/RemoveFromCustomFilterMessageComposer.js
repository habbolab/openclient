var RemoveFromCustomFilterMessageComposer = class {
  static {
    __name(this, "RemoveFromCustomFilterMessageComposer");
  }
  _array = [];
  constructor(e) {
    this._array.push(e);
  }
  getMessageArray() {
    return this._array;
  }
  dispose() {
    this._array = [];
  }
};
