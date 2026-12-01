var Game2UserLeftGameMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "Game2UserLeftGameMessageEvent");
  }
  constructor(e) {
    super(e, Game2UserLeftGameMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
