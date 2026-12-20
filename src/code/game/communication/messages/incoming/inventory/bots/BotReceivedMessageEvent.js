var BotReceivedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "BotReceivedMessageEvent");
  }
  constructor(callback) {
    super(callback, BotReceivedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
