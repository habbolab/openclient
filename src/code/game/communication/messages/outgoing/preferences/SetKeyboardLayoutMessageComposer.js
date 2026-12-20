var SetKeyboardLayoutMessageComposer = class {
  static {
    __name(this, "SetKeyboardLayoutMessageComposer");
  }
  _array;
  constructor(keyboardLayout) {
    this._array = [keyboardLayout | 0];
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
