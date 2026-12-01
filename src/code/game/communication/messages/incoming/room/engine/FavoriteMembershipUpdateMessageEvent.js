var FavoriteMembershipUpdateMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FavoriteMembershipUpdateMessageEvent");
  }
  constructor(e) {
    super(e, FavouriteMembershipUpdateMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
