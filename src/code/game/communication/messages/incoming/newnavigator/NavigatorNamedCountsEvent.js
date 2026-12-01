var NavigatorNamedCountsEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NavigatorNamedCountsEvent");
  }
  constructor(e) {
    super(e, NavigatorNamedCountsParser);
  }
  getParser() {
    return this._parser;
  }
};
