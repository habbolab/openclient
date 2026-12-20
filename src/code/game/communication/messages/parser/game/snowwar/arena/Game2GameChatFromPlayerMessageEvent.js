var Game2GameChatFromPlayerMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "Game2GameChatFromPlayerMessageEvent");
  }
  constructor(callback) {
    super(callback, Game2GameChatFromPlayerMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
