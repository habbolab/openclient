var GetForumsListMessageComposer = class {
  static {
    __name(this, "GetForumsListMessageComposer");
  }
  _array = [];
  constructor(listCode, startIndex, amount) {
    this._array = [listCode, startIndex, amount];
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
