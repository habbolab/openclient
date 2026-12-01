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
  parse(e) {
    this._recyclerStatus = e.readInteger();
    this._recyclerTimeoutSeconds = e.readInteger();
    return true;
  }
};
