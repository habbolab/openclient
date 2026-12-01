var SeasonalQuestsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "SeasonalQuestsMessageEvent");
  }
  constructor(e) {
    super(e, SeasonalQuestsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
