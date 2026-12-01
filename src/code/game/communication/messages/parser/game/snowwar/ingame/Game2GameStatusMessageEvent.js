var Game2GameStatusMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "Game2GameStatusMessageEvent");
  }
  constructor(e) {
    super(e, Game2GameStatusMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
