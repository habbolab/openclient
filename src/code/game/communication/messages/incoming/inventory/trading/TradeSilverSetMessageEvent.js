var TradeSilverSetMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "TradeSilverSetMessageEvent");
  }
  constructor(e) {
    super(e, TradeSilverSetParser);
  }
  getParser() {
    return this._parser;
  }
};
