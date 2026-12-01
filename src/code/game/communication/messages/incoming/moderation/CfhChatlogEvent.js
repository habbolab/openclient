var CfhChatlogEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CfhChatlogEvent");
  }
  constructor(e) {
    super(e, CfhChatlogMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
