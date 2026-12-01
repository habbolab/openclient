var BotErrorEvent = class extends CoreMessageEvent {
  static {
    __name(this, "BotErrorEvent");
  }
  constructor(e) {
    super(e, BotErrorParser);
  }
  getParser() {
    return this._parser;
  }
};
