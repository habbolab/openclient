var UserClassificationMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "UserClassificationMessageEvent");
  }
  constructor(e) {
    super(e, UserClassificationMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
