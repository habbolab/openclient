var CompetitionStatusMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CompetitionStatusMessageEvent");
  }
  constructor(callback) {
    super(callback, CompetitionStatusMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
