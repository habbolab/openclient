var BadgesEvent = class extends CoreMessageEvent {
  static {
    __name(this, "BadgesEvent");
  }
  constructor(e) {
    super(e, BadgesParser);
  }
  getParser() {
    return this._parser;
  }
};
