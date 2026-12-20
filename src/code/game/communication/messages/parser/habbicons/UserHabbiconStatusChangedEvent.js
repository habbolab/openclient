var UserHabbiconStatusChangedEvent = class extends CoreMessageEvent {
  static {
    __name(this, "UserHabbiconStatusChangedEvent");
  }
  constructor(callback) {
    super(callback, UserHabbiconStatusChangedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
