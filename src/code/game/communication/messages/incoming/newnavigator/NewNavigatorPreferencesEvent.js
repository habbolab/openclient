var NewNavigatorPreferencesEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NewNavigatorPreferencesEvent");
  }
  constructor(callback) {
    super(callback, NewNavigatorPreferencesParser);
  }
  getParser() {
    return this._parser;
  }
};
