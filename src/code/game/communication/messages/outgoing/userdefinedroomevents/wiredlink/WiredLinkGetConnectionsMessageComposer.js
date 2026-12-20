var WiredLinkGetConnectionsMessageComposer = class {
  static {
    __name(this, "WiredLinkGetConnectionsMessageComposer");
  }
  _array;
  constructor(furniId, networkId) {
    this._array = [furniId | 0, networkId];
  }
  getMessageArray() {
    return this._array;
  }
  dispose() {
    this._array = null;
  }
};
