var BotRemovedFromInventoryEvent = class extends CoreMessageEvent {
  static {
    __name(this, "BotRemovedFromInventoryEvent");
  }
  constructor(callback) {
    super(callback, BotRemovedFromInventoryParser);
  }
  getParser() {
    return this._parser;
  }
};
