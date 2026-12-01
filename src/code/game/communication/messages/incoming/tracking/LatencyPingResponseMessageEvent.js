var LatencyPingResponseMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "LatencyPingResponseMessageEvent");
  }
  constructor(e) {
    super(e, LatencyPingResponseMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
