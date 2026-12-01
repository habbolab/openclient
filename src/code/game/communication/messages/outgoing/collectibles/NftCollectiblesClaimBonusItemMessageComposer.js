var NftCollectiblesClaimBonusItemMessageComposer = class {
  static {
    __name(this, "NftCollectiblesClaimBonusItemMessageComposer");
  }
  _data = [];
  constructor(e, t) {
    this._data.push(e);
    this._data.push(t);
  }
  getMessageArray() {
    return this._data;
  }
  dispose() {
    this._data = [];
  }
};
