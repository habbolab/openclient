var UserNameChangedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "UserNameChangedMessageEvent");
  }
  constructor(e) {
    super(e, UserNameChangedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
