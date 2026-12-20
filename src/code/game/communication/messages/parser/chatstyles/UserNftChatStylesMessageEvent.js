var UserNftChatStylesMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "UserNftChatStylesMessageEvent");
  }
  constructor(callback) {
    super(callback, UserNftChatStylesMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
