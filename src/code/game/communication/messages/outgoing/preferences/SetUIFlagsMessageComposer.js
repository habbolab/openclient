var SetUIFlagsMessageComposer = class {
  static {
    __name(this, "SetUIFlagsMessageComposer");
  }
  _array = [];
  constructor(uiFlags) {
    this._array.push(uiFlags);
  }
  getMessageArray() {
    return this._array ?? [];
  }
  dispose() {
    this._array = null;
  }
  get disposed() {
    return this._array == null;
  }
};
