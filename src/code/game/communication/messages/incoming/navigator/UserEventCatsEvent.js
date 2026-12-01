var UserEventCatsEvent = class extends CoreMessageEvent {
  static {
    __name(this, "UserEventCatsEvent");
  }
  constructor(e) {
    super(e, UserEventCatsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
