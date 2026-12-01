var UserPurchasableChatStylesMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "UserPurchasableChatStylesMessageEvent");
  }
  constructor(e) {
    super(e, UserPurchasableChatStylesMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
