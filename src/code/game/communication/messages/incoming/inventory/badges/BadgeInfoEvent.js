var BadgeInfoEvent = class extends CoreMessageEvent {
  static {
    __name(this, "BadgeInfoEvent");
  }
  constructor(callback) {
    super(callback, BadgeInfoParser);
  }
  getParser() {
    return this._parser;
  }
};
