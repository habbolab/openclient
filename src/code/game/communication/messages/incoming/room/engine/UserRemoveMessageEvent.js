var UserRemoveMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "UserRemoveMessageEvent");
  }
  constructor(e) {
    super(e, UserRemoveMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
