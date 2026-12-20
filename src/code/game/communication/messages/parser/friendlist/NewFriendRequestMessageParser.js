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
  parse(wrapper) {
    this._req = new FriendRequestData(wrapper);
    return true;
  }
};
