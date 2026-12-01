var UserPurchasableChatStyleChangedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "UserPurchasableChatStyleChangedMessageEvent");
  }
  constructor(e) {
    super(e, UserPurchasableChatStyleChangedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
