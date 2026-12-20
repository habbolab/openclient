var AntiSpamTriggeredMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "AntiSpamTriggeredMessageEvent");
  }
  constructor(callback) {
    super(callback, AntiSpamTriggeredMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
