var CompetitionStatusMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CompetitionStatusMessageEvent");
  }
  constructor(e) {
    super(e, CompetitionStatusMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
