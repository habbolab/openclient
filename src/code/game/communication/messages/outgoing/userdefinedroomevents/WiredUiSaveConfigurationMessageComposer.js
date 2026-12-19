var WiredUiSaveConfigurationMessageComposer = class {
  static {
    __name(this, "WiredUiSaveConfigurationMessageComposer");
  }
  _array;
  constructor(e) {
    this._array = e.getMessageArray();
  }
  getMessageArray() {
    return this._array;
  }
  dispose() {
    this._array = null;
  }
};
