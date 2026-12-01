var SnowWarGameTokensMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "SnowWarGameTokensMessageEvent");
  }
  constructor(e) {
    super(e, SnowWarGameTokensMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
