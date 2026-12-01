var BotAddedToInventoryEvent = class extends CoreMessageEvent {
  static {
    __name(this, "BotAddedToInventoryEvent");
  }
  constructor(e) {
    super(e, BotAddedToInventoryParser);
  }
  getParser() {
    return this._parser;
  }
};
