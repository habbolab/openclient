var Game2StopCounterMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "Game2StopCounterMessageEvent");
  }
  constructor(callback) {
    super(callback, Game2StopCounterMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
