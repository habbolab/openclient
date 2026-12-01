var NewFriendRequestMessageParser = class {
  static {
    __name(this, "NewFriendRequestMessageParser");
  }
  _req = null;
  get req() {
    return this._req;
  }
  flush() {
    return true;
  }
  parse(e) {
    this._req = new FriendRequestData(e);
    return true;
  }
};
