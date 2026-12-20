var UserHabbiconsEvent = class extends CoreMessageEvent {
  static {
    __name(this, "UserHabbiconsEvent");
  }
  constructor(callback) {
    super(callback, UserHabbiconsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
