var Game2StageRunningMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "Game2StageRunningMessageEvent");
  }
  constructor(e) {
    super(e, Game2StageRunningMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
