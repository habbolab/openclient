var RemoveFromCustomFilterMessageComposer = class {
  static {
    __name(this, "RemoveFromCustomFilterMessageComposer");
  }
  _array = [];
  constructor(word) {
    this._array.push(word);
  }
  getMessageArray() {
    return this._array;
  }
  dispose() {
    this._array = [];
  }
};
