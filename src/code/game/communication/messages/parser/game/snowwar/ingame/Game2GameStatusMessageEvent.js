var Game2GameStatusMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "Game2GameStatusMessageEvent");
  }
  constructor(callback) {
    super(callback, Game2GameStatusMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
