var Game2GameStartedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "Game2GameStartedMessageEvent");
  }
  constructor(callback) {
    super(callback, Game2GameStartedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
