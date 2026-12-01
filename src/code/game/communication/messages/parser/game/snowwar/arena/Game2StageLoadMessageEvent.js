var Game2StageLoadMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "Game2StageLoadMessageEvent");
  }
  constructor(e) {
    super(e, Game2StageLoadMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
