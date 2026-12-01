var Game2GameCreatedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "Game2GameCreatedMessageEvent");
  }
  constructor(e) {
    super(e, Game2GameCreatedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
