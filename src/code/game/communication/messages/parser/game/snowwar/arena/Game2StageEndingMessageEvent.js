var Game2StageEndingMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "Game2StageEndingMessageEvent");
  }
  constructor(callback) {
    super(callback, Game2StageEndingMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
