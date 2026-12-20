var SeasonalQuestsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "SeasonalQuestsMessageEvent");
  }
  constructor(callback) {
    super(callback, SeasonalQuestsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
