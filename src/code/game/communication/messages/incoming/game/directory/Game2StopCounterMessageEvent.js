var Game2StopCounterMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "Game2StopCounterMessageEvent");
  }
  constructor(e) {
    super(e, Game2StopCounterMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
