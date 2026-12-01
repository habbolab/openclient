var UserBannedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "UserBannedMessageEvent");
  }
  constructor(e) {
    super(e, UserBannedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
