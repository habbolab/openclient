var FavoriteMembershipUpdateMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FavoriteMembershipUpdateMessageEvent");
  }
  constructor(callback) {
    super(callback, FavouriteMembershipUpdateMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
