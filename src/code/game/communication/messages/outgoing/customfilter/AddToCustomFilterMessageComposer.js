var AddToCustomFilterMessageComposer = class {
  static {
    __name(this, "AddToCustomFilterMessageComposer");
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
