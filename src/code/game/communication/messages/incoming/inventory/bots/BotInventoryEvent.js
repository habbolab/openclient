var BotInventoryEvent = class extends CoreMessageEvent {
  static {
    __name(this, "BotInventoryEvent");
  }
  constructor(callback) {
    super(callback, BotInventoryMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
