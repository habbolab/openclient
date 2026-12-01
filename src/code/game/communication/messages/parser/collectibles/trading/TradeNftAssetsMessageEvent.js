var TradeNftAssetsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "TradeNftAssetsMessageEvent");
  }
  constructor(e) {
    super(e, TradeNftAssetsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
