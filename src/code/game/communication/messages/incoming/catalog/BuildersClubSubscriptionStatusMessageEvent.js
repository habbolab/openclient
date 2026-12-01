var BuildersClubSubscriptionStatusMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "BuildersClubSubscriptionStatusMessageEvent");
  }
  constructor(e) {
    super(e, BuildersClubSubscriptionStatusMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
