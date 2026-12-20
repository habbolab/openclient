var CantConnectMessageParser = class CantConnectMessageParser {
  static {
    __name(this, "CantConnectMessageParser");
  }
  static REASON_FULL = 1;
  static REASON_CLOSED = 2;
  static REASON_QUEUE_ERROR = 3;
  static REASON_BANNED = 4;
  static REASON_BLOCKED = 5;
  _reason = 0;
  _parameter = "";
  flush() {
    this._reason = 0;
    this._parameter = "";
    return true;
  }
  parse(wrapper) {
    this._reason = wrapper.readInteger();
    if (this._reason === CantConnectMessageParser.REASON_QUEUE_ERROR) {
      this._parameter = wrapper.readString();
    } else {
      this._parameter = "";
    }
    return true;
  }
  get reason() {
    return this._reason;
  }
  get parameter() {
    return this._parameter;
  }
};
