var RemoveItemFromTradeComposer = class {
  static {
    __name(this, "RemoveItemFromTradeComposer");
  }
  constructor(tradeItemId) {
    this._tradeItemId = tradeItemId;
  }
  getMessageArray() {
    return [this._tradeItemId];
  }
  dispose() {}
};
