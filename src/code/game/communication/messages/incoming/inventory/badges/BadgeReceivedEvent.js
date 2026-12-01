var BadgeReceivedEvent = class extends CoreMessageEvent {
  static {
    __name(this, "BadgeReceivedEvent");
  }
  constructor(e) {
    super(e, BadgeReceivedParser);
  }
  getParser() {
    return this._parser;
  }
};
