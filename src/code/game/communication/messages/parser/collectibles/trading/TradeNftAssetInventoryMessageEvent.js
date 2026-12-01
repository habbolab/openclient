var TradeNftAssetInventoryMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "TradeNftAssetInventoryMessageEvent");
  }
  constructor(e) {
    super(e, TradeNftAssetInventoryMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
