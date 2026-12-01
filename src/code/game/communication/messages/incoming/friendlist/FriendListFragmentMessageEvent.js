var FriendListFragmentMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FriendListFragmentMessageEvent");
  }
  constructor(e) {
    super(e, FriendsListFragmentMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
