var Game2StageStartingMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "Game2StageStartingMessageEvent");
  }
  constructor(e) {
    super(e, Game2StageStartingMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
