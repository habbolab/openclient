var Game2StageRunningMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "Game2StageRunningMessageEvent");
  }
  constructor(callback) {
    super(callback, Game2StageRunningMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
