var BadgeInfoEvent = class extends CoreMessageEvent {
  static {
    __name(this, "BadgeInfoEvent");
  }
  constructor(e) {
    super(e, BadgeInfoParser);
  }
  getParser() {
    return this._parser;
  }
};
