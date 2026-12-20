var CurrentTimingCodeMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CurrentTimingCodeMessageEvent");
  }
  constructor(callback) {
    super(callback, CurrentTimingCodeMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
