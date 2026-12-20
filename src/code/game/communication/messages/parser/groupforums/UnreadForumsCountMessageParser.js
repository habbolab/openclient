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
  parse(wrapper) {
    this._unreadForumsCount = wrapper.readInteger();
    return true;
  }
};
