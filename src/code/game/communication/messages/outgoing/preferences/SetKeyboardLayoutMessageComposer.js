var SetKeyboardLayoutMessageComposer = class {
  static {
    __name(this, "SetKeyboardLayoutMessageComposer");
  }
  _array;
  constructor(e) {
    this._array = [e | 0];
  }
  getMessageArray() {
    return this._array;
  }
  dispose() {
    this._array = null;
  }
  get disposed() {
    return this._array === null;
  }
};
