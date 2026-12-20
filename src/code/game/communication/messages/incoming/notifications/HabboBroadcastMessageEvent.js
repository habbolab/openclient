var HabboBroadcastMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "HabboBroadcastMessageEvent");
  }
  get messageText() {
    return this._parser.messageText;
  }
  constructor(callback) {
    super(callback, HabboBroadcastMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
