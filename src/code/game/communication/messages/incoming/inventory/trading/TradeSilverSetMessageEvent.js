var TradeSilverSetMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "TradeSilverSetMessageEvent");
  }
  constructor(callback) {
    super(callback, TradeSilverSetParser);
  }
  getParser() {
    return this._parser;
  }
};
