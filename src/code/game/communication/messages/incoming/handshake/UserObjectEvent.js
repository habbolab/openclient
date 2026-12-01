var UserObjectEvent = class extends CoreMessageEvent {
  static {
    __name(this, "UserObjectEvent");
  }
  constructor(e) {
    super(e, UserObjectMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
