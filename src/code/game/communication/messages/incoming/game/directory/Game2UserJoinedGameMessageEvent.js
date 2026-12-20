var Game2UserJoinedGameMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "Game2UserJoinedGameMessageEvent");
  }
  constructor(callback) {
    super(callback, Game2UserJoinedGameMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
