var NavigatorSavedSearchesEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NavigatorSavedSearchesEvent");
  }
  constructor(callback) {
    super(callback, NavigatorSavedSearchesParser);
  }
  getParser() {
    return this._parser;
  }
};
