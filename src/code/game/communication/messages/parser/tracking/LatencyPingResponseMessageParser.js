var LatencyPingResponseMessageParser = class {
  static {
    __name(this, "LatencyPingResponseMessageParser");
  }
  _requestId = -1;
  get requestId() {
    return this._requestId;
  }
  flush() {
    this._requestId = -1;
    return true;
  }
  parse(e) {
    this._requestId = e.readInteger();
    return true;
  }
};
