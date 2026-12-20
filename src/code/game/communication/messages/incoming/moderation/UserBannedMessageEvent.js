var UserBannedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "UserBannedMessageEvent");
  }
  constructor(callback) {
    super(callback, UserBannedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
