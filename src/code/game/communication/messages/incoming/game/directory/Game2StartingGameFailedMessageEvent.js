var Game2StartingGameFailedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "Game2StartingGameFailedMessageEvent");
  }
  constructor(callback) {
    super(callback, Game2StartingGameFailedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
