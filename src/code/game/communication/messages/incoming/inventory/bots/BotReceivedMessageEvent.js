var BotReceivedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "BotReceivedMessageEvent");
  }
  constructor(e) {
    super(e, BotReceivedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
