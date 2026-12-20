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
  parse(wrapper) {
    this._success = wrapper.readBoolean();
    return true;
  }
};
