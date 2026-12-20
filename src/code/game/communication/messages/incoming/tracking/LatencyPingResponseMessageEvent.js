var LatencyPingResponseMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "LatencyPingResponseMessageEvent");
  }
  constructor(callback) {
    super(callback, LatencyPingResponseMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
