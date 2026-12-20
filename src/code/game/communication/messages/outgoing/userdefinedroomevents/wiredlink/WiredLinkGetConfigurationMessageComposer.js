var WiredLinkGetConfigurationMessageComposer = class {
  static {
    __name(this, "WiredLinkGetConfigurationMessageComposer");
  }
  _array;
  constructor(furniId) {
    this._array = [furniId | 0];
  }
  getMessageArray() {
    return this._array;
  }
  dispose() {
    this._array = null;
  }
};
