var UserNameChangedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "UserNameChangedMessageEvent");
  }
  constructor(callback) {
    super(callback, UserNameChangedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
