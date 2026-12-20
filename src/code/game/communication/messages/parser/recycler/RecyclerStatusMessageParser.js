var RecyclerStatusMessageParser = class {
  static {
    __name(this, "RecyclerStatusMessageParser");
  }
  _recyclerStatus = -1;
  _recyclerTimeoutSeconds = 0;
  get recyclerStatus() {
    return this._recyclerStatus;
  }
  get recyclerTimeoutSeconds() {
    return this._recyclerTimeoutSeconds;
  }
  flush() {
    this._recyclerStatus = -1;
    this._recyclerTimeoutSeconds = 0;
    return true;
  }
  parse(wrapper) {
    this._recyclerStatus = wrapper.readInteger();
    this._recyclerTimeoutSeconds = wrapper.readInteger();
    return true;
  }
};
