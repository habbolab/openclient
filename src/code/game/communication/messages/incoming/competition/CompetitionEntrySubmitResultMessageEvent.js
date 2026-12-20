var CompetitionEntrySubmitResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CompetitionEntrySubmitResultMessageEvent");
  }
  constructor(callback) {
    super(callback, CompetitionEntrySubmitResultMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
