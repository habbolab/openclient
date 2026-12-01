var Game2GameChatFromPlayerMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "Game2GameChatFromPlayerMessageEvent");
  }
  constructor(e) {
    super(e, Game2GameChatFromPlayerMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
