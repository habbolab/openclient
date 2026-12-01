var UserHabbiconsEvent = class extends CoreMessageEvent {
  static {
    __name(this, "UserHabbiconsEvent");
  }
  constructor(e) {
    super(e, UserHabbiconsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
