var NftCollectiblesClaimBonusItemMessageComposer = class {
  static {
    __name(this, "NftCollectiblesClaimBonusItemMessageComposer");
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
