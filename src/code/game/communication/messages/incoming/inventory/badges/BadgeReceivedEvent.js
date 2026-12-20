var BadgeReceivedEvent = class extends CoreMessageEvent {
  static {
    __name(this, "BadgeReceivedEvent");
  }
  constructor(callback) {
    super(callback, BadgeReceivedParser);
  }
  getParser() {
    return this._parser;
  }
};
