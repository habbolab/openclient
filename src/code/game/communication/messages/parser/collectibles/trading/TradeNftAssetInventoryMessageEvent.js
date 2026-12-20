var TradeNftAssetInventoryMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "TradeNftAssetInventoryMessageEvent");
  }
  constructor(callback) {
    super(callback, TradeNftAssetInventoryMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
