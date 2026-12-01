var GetCustomFilterResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GetCustomFilterResultMessageEvent");
  }
  constructor(e) {
    super(e, GetCustomFilterResultMessageEventParser);
  }
  getParser() {
    return this._parser;
  }
};
