var HabboSearchMessageComposer = class {
  static {
    __name(this, "HabboSearchMessageComposer");
  }
  _array;
  constructor(searchString) {
    this._array = [searchString];
  }
  get disposed() {
    return false;
  }
  dispose() {
    this._array = [];
  }
  getMessageArray() {
    return this._array;
  }
};
