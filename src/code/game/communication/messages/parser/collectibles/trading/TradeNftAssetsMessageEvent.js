var TradeNftAssetsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "TradeNftAssetsMessageEvent");
  }
  constructor(callback) {
    super(callback, TradeNftAssetsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
