var NavigatorMetaDataEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NavigatorMetaDataEvent");
  }
  constructor(callback) {
    super(callback, NavigatorMetaDataParser);
  }
  getParser() {
    return this._parser;
  }
};
