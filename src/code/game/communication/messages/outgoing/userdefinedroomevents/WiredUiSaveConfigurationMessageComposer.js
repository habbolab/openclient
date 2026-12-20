var WiredUiSaveConfigurationMessageComposer = class {
  static {
    __name(this, "WiredUiSaveConfigurationMessageComposer");
  }
  _array;
  constructor(configuration) {
    this._array = configuration.getMessageArray();
  }
  getMessageArray() {
    return this._array;
  }
  dispose() {
    this._array = null;
  }
};
