var Game2EnterArenaFailedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "Game2EnterArenaFailedMessageEvent");
  }
  constructor(callback) {
    super(callback, Game2EnterArenaFailedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
