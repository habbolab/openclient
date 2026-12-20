var RedeemNftLootBoxMessageComposer = class {
  static {
    __name(this, "RedeemNftLootBoxMessageComposer");
  }
  _data = [];
  constructor(objectId) {
    this._data.push(objectId);
  }
  getMessageArray() {
    return this._data;
  }
  dispose() {
    this._data = [];
  }
};
