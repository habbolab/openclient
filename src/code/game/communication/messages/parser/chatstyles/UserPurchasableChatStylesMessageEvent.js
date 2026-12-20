var UserPurchasableChatStylesMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "UserPurchasableChatStylesMessageEvent");
  }
  constructor(callback) {
    super(callback, UserPurchasableChatStylesMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
