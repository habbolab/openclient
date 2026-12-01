var AddItemToTradeComposer = class {
  static {
    __name(this, "AddItemToTradeComposer");
  }
  constructor(e) {
    this._tradeItemId = e;
  }
  getMessageArray() {
    return [this._tradeItemId];
  }
  dispose() {}
};
