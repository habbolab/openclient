var AddNftToTradeComposer = class {
  static {
    __name(this, "AddNftToTradeComposer");
  }
  _data = [];
  constructor(nftIds) {
    this._data.push(nftIds.length);
    for (let nftId of nftIds) this._data.push(nftId);
  }
  getMessageArray() {
    return this._data;
  }
  dispose() {}
};
