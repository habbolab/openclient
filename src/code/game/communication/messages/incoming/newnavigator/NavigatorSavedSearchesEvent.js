var NavigatorSavedSearchesEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NavigatorSavedSearchesEvent");
  }
  constructor(e) {
    super(e, NavigatorSavedSearchesParser);
  }
  getParser() {
    return this._parser;
  }
};
