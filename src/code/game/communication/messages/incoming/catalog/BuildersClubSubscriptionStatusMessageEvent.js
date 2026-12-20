var BuildersClubSubscriptionStatusMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "BuildersClubSubscriptionStatusMessageEvent");
  }
  constructor(callback) {
    super(callback, BuildersClubSubscriptionStatusMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
