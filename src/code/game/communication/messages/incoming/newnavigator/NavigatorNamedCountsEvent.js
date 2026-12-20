var NavigatorNamedCountsEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NavigatorNamedCountsEvent");
  }
  constructor(callback) {
    super(callback, NavigatorNamedCountsParser);
  }
  getParser() {
    return this._parser;
  }
};
