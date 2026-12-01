var SecondsUntilMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "SecondsUntilMessageEvent");
  }
  constructor(e) {
    super(e, SecondsUntilMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
