var BotInventoryEvent = class extends CoreMessageEvent {
  static {
    __name(this, "BotInventoryEvent");
  }
  constructor(e) {
    super(e, BotInventoryMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
