var RemoveNftFromTradeComposer = class {
  static {
    __name(this, "RemoveNftFromTradeComposer");
  }
  constructor(e) {
    this._tradeNftId = e;
  }
  getMessageArray() {
    return [this._tradeNftId];
  }
  dispose() {}
};
