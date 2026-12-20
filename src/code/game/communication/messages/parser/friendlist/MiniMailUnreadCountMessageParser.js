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
  parse(wrapper) {
    this._unreadMessageCount = wrapper.readInteger();
    return true;
  }
};
