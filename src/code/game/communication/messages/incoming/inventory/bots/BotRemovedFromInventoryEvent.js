var BotRemovedFromInventoryEvent = class extends CoreMessageEvent {
  static {
    __name(this, "BotRemovedFromInventoryEvent");
  }
  constructor(e) {
    super(e, BotRemovedFromInventoryParser);
  }
  getParser() {
    return this._parser;
  }
};
