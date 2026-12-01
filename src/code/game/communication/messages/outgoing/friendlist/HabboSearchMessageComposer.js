var HabboSearchMessageComposer = class {
  static {
    __name(this, "HabboSearchMessageComposer");
  }
  _array;
  constructor(e) {
    this._array = [e];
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
