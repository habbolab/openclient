var SecondsUntilMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "SecondsUntilMessageEvent");
  }
  constructor(callback) {
    super(callback, SecondsUntilMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
