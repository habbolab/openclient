var FriendListFragmentMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FriendListFragmentMessageEvent");
  }
  constructor(callback) {
    super(callback, FriendsListFragmentMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
