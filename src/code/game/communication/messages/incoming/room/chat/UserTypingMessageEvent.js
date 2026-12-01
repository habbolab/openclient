var UserTypingMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "UserTypingMessageEvent");
  }
  constructor(e) {
    super(e, UserTypingMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
