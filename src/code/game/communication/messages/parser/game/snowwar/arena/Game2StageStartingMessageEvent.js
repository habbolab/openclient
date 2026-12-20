var Game2StageStartingMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "Game2StageStartingMessageEvent");
  }
  constructor(callback) {
    super(callback, Game2StageStartingMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
