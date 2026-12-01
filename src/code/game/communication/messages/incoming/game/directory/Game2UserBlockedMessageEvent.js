var Game2UserBlockedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "Game2UserBlockedMessageEvent");
  }
  constructor(e) {
    super(e, Game2UserBlockedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
