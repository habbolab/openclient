var UserChatlogEvent = class extends CoreMessageEvent {
  static {
    __name(this, "UserChatlogEvent");
  }
  constructor(callback) {
    super(callback, UserChatlogMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
