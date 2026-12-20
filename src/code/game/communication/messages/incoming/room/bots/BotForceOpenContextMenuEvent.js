var BotForceOpenContextMenuEvent = class extends CoreMessageEvent {
  static {
    __name(this, "BotForceOpenContextMenuEvent");
  }
  constructor(callback) {
    super(callback, BotForceOpenContextMenuParser);
  }
  getParser() {
    return this._parser;
  }
};
