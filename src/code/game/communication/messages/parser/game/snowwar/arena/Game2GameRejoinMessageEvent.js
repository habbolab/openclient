var Game2GameRejoinMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "Game2GameRejoinMessageEvent");
  }
  constructor(callback) {
    super(callback, Game2GameRejoinMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
