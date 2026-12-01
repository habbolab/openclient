var FlatInfoEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FlatInfoEvent");
  }
  constructor(e) {
    super(e, FlatInfoMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
