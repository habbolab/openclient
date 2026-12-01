var OpenTradingComposer = class {
  static {
    __name(this, "OpenTradingComposer");
  }
  constructor(e) {
    this._tradeUserIndex = e;
  }
  getMessageArray() {
    return [this._tradeUserIndex];
  }
  dispose() {}
};
