var AccountPreferencesEvent = class extends CoreMessageEvent {
  static {
    __name(this, "AccountPreferencesEvent");
  }
  constructor(callback) {
    super(callback, AccountPreferencesParser);
  }
  getParser() {
    return this._parser;
  }
};
