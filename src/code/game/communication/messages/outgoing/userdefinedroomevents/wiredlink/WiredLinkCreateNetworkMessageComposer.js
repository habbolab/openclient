var WiredLinkCreateNetworkMessageComposer = class {
  static {
    __name(this, "WiredLinkCreateNetworkMessageComposer");
  }
  _array;
  constructor(furniId, networkName) {
    this._array = [furniId | 0, networkName];
  }
  getMessageArray() {
    return this._array;
  }
  dispose() {
    this._array = null;
  }
};
