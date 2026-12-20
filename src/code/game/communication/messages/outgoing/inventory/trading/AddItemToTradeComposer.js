var AddItemToTradeComposer = class {
  static {
    __name(this, "AddItemToTradeComposer");
  }
  constructor(tradeItemId) {
    this._tradeItemId = tradeItemId;
  }
  getMessageArray() {
    return [this._tradeItemId];
  }
  dispose() {}
};
