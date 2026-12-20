var FlatInfoEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FlatInfoEvent");
  }
  constructor(callback) {
    super(callback, FlatInfoMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
