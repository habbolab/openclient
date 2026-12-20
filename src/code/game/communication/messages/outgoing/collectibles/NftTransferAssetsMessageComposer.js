var NftTransferAssetsMessageComposer = class {
  static {
    __name(this, "NftTransferAssetsMessageComposer");
  }
  _data = [];
  constructor(walletAddress) {
    this._data.push(walletAddress);
  }
  getMessageArray() {
    return this._data;
  }
  dispose() {
    this._data = [];
  }
};
