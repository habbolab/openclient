var UserEventCatsEvent = class extends CoreMessageEvent {
  static {
    __name(this, "UserEventCatsEvent");
  }
  constructor(callback) {
    super(callback, UserEventCatsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
