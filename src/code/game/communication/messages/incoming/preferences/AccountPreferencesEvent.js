var AccountPreferencesEvent = class extends CoreMessageEvent {
  static {
    __name(this, "AccountPreferencesEvent");
  }
  constructor(e) {
    super(e, AccountPreferencesParser);
  }
  getParser() {
    return this._parser;
  }
};
