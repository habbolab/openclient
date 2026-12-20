var CfhChatlogEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CfhChatlogEvent");
  }
  constructor(callback) {
    super(callback, CfhChatlogMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
