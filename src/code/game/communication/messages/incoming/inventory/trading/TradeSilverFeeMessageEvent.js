var TradeSilverFeeMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "TradeSilverFeeMessageEvent");
  }
  constructor(callback) {
    super(callback, TradeSilverFeeParser);
  }
  getParser() {
    return this._parser;
  }
};
