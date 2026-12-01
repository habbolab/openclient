var RemoveItemFromTradeComposer = class {
  static {
    __name(this, "RemoveItemFromTradeComposer");
  }
  constructor(e) {
    this._tradeItemId = e;
  }
  getMessageArray() {
    return [this._tradeItemId];
  }
  dispose() {}
};
