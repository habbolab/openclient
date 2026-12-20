var UserClassificationMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "UserClassificationMessageEvent");
  }
  constructor(callback) {
    super(callback, UserClassificationMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
