var MarketplaceClearOwnHistoryResultEvent = class extends CoreMessageEvent {
  static {
    __name(this, "MarketplaceClearOwnHistoryResultEvent");
  }
  constructor(e) {
    super(e, MarketplaceClearOwnHistoryResultParser);
  }
  getParser() {
    return this._parser;
  }
};
