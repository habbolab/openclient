var NftCollectiblesClaimRewardItemMessageComposer = class {
  static {
    __name(this, "NftCollectiblesClaimRewardItemMessageComposer");
  }
  _data = [];
  constructor(collectionId, walletAddress) {
    this._data.push(collectionId);
    this._data.push(walletAddress);
  }
  getMessageArray() {
    return this._data;
  }
  dispose() {
    this._data = [];
  }
};
