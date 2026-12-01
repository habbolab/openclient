var AddToCustomFilterMessageComposer = class {
  static {
    __name(this, "AddToCustomFilterMessageComposer");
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
