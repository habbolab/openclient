var OpenTradingComposer = class {
  static {
    __name(this, "OpenTradingComposer");
  }
  constructor(tradeUserIndex) {
    this._tradeUserIndex = tradeUserIndex;
  }
  getMessageArray() {
    return [this._tradeUserIndex];
  }
  dispose() {}
};
