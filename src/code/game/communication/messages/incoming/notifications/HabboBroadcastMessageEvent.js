var HabboBroadcastMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "HabboBroadcastMessageEvent");
  }
  get messageText() {
    return this._parser.messageText;
  }
  constructor(e) {
    super(e, HabboBroadcastMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
