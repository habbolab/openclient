var UserPurchasableChatStyleChangedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "UserPurchasableChatStyleChangedMessageEvent");
  }
  constructor(callback) {
    super(callback, UserPurchasableChatStyleChangedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
