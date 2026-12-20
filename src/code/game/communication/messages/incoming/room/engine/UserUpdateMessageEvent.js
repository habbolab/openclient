var UserUpdateMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "UserUpdateMessageEvent");
  }
  constructor(callback) {
    super(callback, UserUpdateMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
