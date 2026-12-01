var UnreadForumsCountMessageParser = class {
  static {
    __name(this, "UnreadForumsCountMessageParser");
  }
  _unreadForumsCount = 0;
  get unreadForumsCount() {
    return this._unreadForumsCount;
  }
  flush() {
    return true;
  }
  parse(e) {
    this._unreadForumsCount = e.readInteger();
    return true;
  }
};
