var UserTypingMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "UserTypingMessageEvent");
  }
  constructor(callback) {
    super(callback, UserTypingMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
