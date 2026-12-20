var MarketplaceClearOwnHistoryResultEvent = class extends CoreMessageEvent {
  static {
    __name(this, "MarketplaceClearOwnHistoryResultEvent");
  }
  constructor(callback) {
    super(callback, MarketplaceClearOwnHistoryResultParser);
  }
  getParser() {
    return this._parser;
  }
};
