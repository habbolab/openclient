var WiredUiInputMessageComposer = class {
  static {
    __name(this, "WiredUiInputMessageComposer");
  }
  _array;
  constructor(e, t, r, a) {
    this._array = [e | 0, t | 0, r, a];
  }
  getMessageArray() {
    return this._array;
  }
  dispose() {
    this._array = null;
  }
};
