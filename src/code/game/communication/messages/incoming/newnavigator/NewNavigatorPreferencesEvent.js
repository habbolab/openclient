var NewNavigatorPreferencesEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NewNavigatorPreferencesEvent");
  }
  constructor(e) {
    super(e, NewNavigatorPreferencesParser);
  }
  getParser() {
    return this._parser;
  }
};
