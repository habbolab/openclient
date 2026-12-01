var UserHabbiconStatusChangedEvent = class extends CoreMessageEvent {
  static {
    __name(this, "UserHabbiconStatusChangedEvent");
  }
  constructor(e) {
    super(e, UserHabbiconStatusChangedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
