var UserChatlogEvent = class extends CoreMessageEvent {
  static {
    __name(this, "UserChatlogEvent");
  }
  constructor(e) {
    super(e, UserChatlogMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
