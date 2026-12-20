var SnowWarGameTokensMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "SnowWarGameTokensMessageEvent");
  }
  constructor(callback) {
    super(callback, SnowWarGameTokensMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
