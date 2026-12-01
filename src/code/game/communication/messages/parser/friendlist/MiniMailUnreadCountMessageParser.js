var MiniMailUnreadCountMessageParser = class {
  static {
    __name(this, "MiniMailUnreadCountMessageParser");
  }
  _unreadMessageCount = 0;
  get unreadMessageCount() {
    return this._unreadMessageCount;
  }
  flush() {
    return true;
  }
  parse(e) {
    this._unreadMessageCount = e.readInteger();
    return true;
  }
};
