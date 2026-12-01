var BotForceOpenContextMenuEvent = class extends CoreMessageEvent {
  static {
    __name(this, "BotForceOpenContextMenuEvent");
  }
  constructor(e) {
    super(e, BotForceOpenContextMenuParser);
  }
  getParser() {
    return this._parser;
  }
};
