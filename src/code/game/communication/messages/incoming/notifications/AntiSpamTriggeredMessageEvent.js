var AntiSpamTriggeredMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "AntiSpamTriggeredMessageEvent");
  }
  constructor(e) {
    super(e, AntiSpamTriggeredMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
