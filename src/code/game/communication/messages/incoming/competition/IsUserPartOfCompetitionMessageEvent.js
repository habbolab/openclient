var IsUserPartOfCompetitionMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "IsUserPartOfCompetitionMessageEvent");
  }
  constructor(e) {
    super(e, IsUserPartOfCompetitionMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
