var Game2GameEndingMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "Game2GameEndingMessageEvent");
  }
  constructor(e) {
    super(e, Game2GameEndingMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
