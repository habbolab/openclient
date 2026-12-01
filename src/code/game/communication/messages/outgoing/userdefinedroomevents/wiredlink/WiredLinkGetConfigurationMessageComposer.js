var WiredLinkGetConfigurationMessageComposer = class {
  static {
    __name(this, "WiredLinkGetConfigurationMessageComposer");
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
};
