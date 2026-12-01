var Game2EnterArenaFailedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "Game2EnterArenaFailedMessageEvent");
  }
  constructor(e) {
    super(e, Game2EnterArenaFailedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
