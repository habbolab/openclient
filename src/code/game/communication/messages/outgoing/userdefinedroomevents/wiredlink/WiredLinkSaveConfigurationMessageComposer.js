var WiredLinkSaveConfigurationMessageComposer = class {
  static {
    __name(this, "WiredLinkSaveConfigurationMessageComposer");
  }
  _array;
  constructor(e, t, r) {
    this._array = [e | 0, t, r];
  }
  getMessageArray() {
    return this._array;
  }
  dispose() {
    this._array = null;
  }
};
