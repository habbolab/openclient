var NavigatorMetaDataEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NavigatorMetaDataEvent");
  }
  constructor(e) {
    super(e, NavigatorMetaDataParser);
  }
  getParser() {
    return this._parser;
  }
};
