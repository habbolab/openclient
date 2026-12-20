var UserObjectEvent = class extends CoreMessageEvent {
  static {
    __name(this, "UserObjectEvent");
  }
  constructor(callback) {
    super(callback, UserObjectMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
