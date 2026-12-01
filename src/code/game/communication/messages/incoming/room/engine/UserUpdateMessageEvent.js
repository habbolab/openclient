var UserUpdateMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "UserUpdateMessageEvent");
  }
  constructor(e) {
    super(e, UserUpdateMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
