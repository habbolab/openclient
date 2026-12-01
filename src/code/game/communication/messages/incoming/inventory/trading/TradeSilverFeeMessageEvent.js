var TradeSilverFeeMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "TradeSilverFeeMessageEvent");
  }
  constructor(e) {
    super(e, TradeSilverFeeParser);
  }
  getParser() {
    return this._parser;
  }
};
