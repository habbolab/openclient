var MintItemMessageComposer = class {
  static {
    __name(this, "MintItemMessageComposer");
  }
  _data = [];
  constructor(itemId, walletAddress) {
    this._data.push(itemId);
    this._data.push(walletAddress);
  }
  getMessageArray() {
    return this._data;
  }
  dispose() {
    this._data = [];
  }
};
