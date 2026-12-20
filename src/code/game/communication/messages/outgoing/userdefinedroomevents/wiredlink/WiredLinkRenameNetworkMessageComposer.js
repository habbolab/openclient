var WiredLinkRenameNetworkMessageComposer = class {
  static {
    __name(this, "WiredLinkRenameNetworkMessageComposer");
  }
  _array;
  constructor(furniId, networkId, networkName) {
    this._array = [furniId | 0, networkId, networkName];
  }
  getMessageArray() {
    return this._array;
  }
  dispose() {
    this._array = null;
  }
};
