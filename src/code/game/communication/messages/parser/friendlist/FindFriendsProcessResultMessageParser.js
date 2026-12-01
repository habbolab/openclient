var FindFriendsProcessResultMessageParser = class {
  static {
    __name(this, "FindFriendsProcessResultMessageParser");
  }
  _success = false;
  get success() {
    return this._success;
  }
  flush() {
    return true;
  }
  parse(e) {
    this._success = e.readBoolean();
    return true;
  }
};
