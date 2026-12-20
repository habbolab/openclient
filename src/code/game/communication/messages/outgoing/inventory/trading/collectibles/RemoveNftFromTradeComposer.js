var RemoveNftFromTradeComposer = class {
  static {
    __name(this, "RemoveNftFromTradeComposer");
  }
  constructor(tradeNftId) {
    this._tradeNftId = tradeNftId;
  }
  getMessageArray() {
    return [this._tradeNftId];
  }
  dispose() {}
};
