var Game2JoiningGameFailedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "Game2JoiningGameFailedMessageEvent");
  }
  constructor(e) {
    super(e, Game2JoiningGameFailedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
