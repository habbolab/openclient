var UpdateThreadMessageParser = class {
  static {
    __name(this, "UpdateThreadMessageParser");
  }
  _groupId = -1;
  _thread = null;
  get groupId() {
    return this._groupId;
  }
  get thread() {
    return this._thread;
  }
  flush() {
    this._groupId = -1;
    this._thread = null;
    return true;
  }
  parse(wrapper) {
    this._groupId = wrapper.readInteger();
    this._thread = ThreadData.readFromMessage(wrapper);
    return true;
  }
};
