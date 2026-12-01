var Game2StartingGameFailedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "Game2StartingGameFailedMessageEvent");
  }
  constructor(e) {
    super(e, Game2StartingGameFailedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
