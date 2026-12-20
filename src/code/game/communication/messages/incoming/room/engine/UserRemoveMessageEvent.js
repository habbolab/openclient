var UserRemoveMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "UserRemoveMessageEvent");
  }
  constructor(callback) {
    super(callback, UserRemoveMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
