var FindFriendsProcessResultEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FindFriendsProcessResultEvent");
  }
  get success() {
    return this._parser.success;
  }
  constructor(callback) {
    super(callback, FindFriendsProcessResultMessageParser);
  }
};
