var BotErrorEvent = class extends CoreMessageEvent {
  static {
    __name(this, "BotErrorEvent");
  }
  constructor(callback) {
    super(callback, BotErrorParser);
  }
  getParser() {
    return this._parser;
  }
};
