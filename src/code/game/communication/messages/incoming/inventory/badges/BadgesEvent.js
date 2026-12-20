var BadgesEvent = class extends CoreMessageEvent {
  static {
    __name(this, "BadgesEvent");
  }
  constructor(callback) {
    super(callback, BadgesParser);
  }
  getParser() {
    return this._parser;
  }
};
