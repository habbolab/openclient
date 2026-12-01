var Game2EnterArenaMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "Game2EnterArenaMessageEvent");
  }
  constructor(e) {
    super(e, Game2EnterArenaMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
