var Game2UserLeftGameMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "Game2UserLeftGameMessageEvent");
  }
  constructor(callback) {
    super(callback, Game2UserLeftGameMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
