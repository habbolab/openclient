var UserNftChatStylesMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "UserNftChatStylesMessageEvent");
  }
  constructor(e) {
    super(e, UserNftChatStylesMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
