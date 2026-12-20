var IsUserPartOfCompetitionMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "IsUserPartOfCompetitionMessageEvent");
  }
  constructor(callback) {
    super(callback, IsUserPartOfCompetitionMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
