var CompetitionEntrySubmitResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CompetitionEntrySubmitResultMessageEvent");
  }
  constructor(e) {
    super(e, CompetitionEntrySubmitResultMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
