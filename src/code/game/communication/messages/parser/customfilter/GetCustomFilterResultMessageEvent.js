var GetCustomFilterResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GetCustomFilterResultMessageEvent");
  }
  constructor(callback) {
    super(callback, GetCustomFilterResultMessageEventParser);
  }
  getParser() {
    return this._parser;
  }
};
