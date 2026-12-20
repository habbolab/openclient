var BotAddedToInventoryEvent = class extends CoreMessageEvent {
  static {
    __name(this, "BotAddedToInventoryEvent");
  }
  constructor(callback) {
    super(callback, BotAddedToInventoryParser);
  }
  getParser() {
    return this._parser;
  }
};
