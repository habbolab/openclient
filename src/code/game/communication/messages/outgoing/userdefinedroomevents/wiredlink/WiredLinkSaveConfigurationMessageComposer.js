var WiredLinkSaveConfigurationMessageComposer = class {
  static {
    __name(this, "WiredLinkSaveConfigurationMessageComposer");
  }
  _array;
  constructor(furniId, savedNetworkId, receiveLocal) {
    this._array = [furniId | 0, savedNetworkId, receiveLocal];
  }
  getMessageArray() {
    return this._array;
  }
  dispose() {
    this._array = null;
  }
};
